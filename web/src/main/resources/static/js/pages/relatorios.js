// Relatórios (só Gerente; os outros recebem 403 do backend e a tela explica).
//   Escolha  GET /api/relatorios/equipamentos -> cartões dos modelos (ativos e inativos)
//   Escolha  cada cartão traz os projetos que usam o modelo (etiqueta colorida)
//   Ficha    GET /api/relatorios/equipamentos/{id} -> modelo, unidades (com projetos e chamados) e pedidos
// Período, CSV e impressão são feitos aqui com os dados do relatório, sem rota nova no backend.
// Cada tabela é descrita uma vez (COLUNAS): a mesma descrição monta a tela e o CSV.
import { api } from '../api.js';
import { icone, pintarIcones } from '../icons.js';
import { el } from '../utils/dom.js';
import { valorOu, normalizar } from '../utils/texto.js';
import { formatarData, formatarDataHora, hojeIso } from '../utils/datas.js';
import { rotulo } from '../utils/rotulos.js';
import { pontoStatus, chipPrioridade, chipTipoManutencao, chipProjeto } from '../componentes/chips.js';
import { estadoVazio, carregando } from '../componentes/estados.js';
import { configurarAbas, atualizarContadores, abaAtiva, configurarBusca } from '../componentes/barra-ferramentas.js';
import { avisar } from '../componentes/avisos.js';

const dom = {
    semAcesso: document.getElementById('sem-acesso'),
    escolha: document.getElementById('escolha'),
    abas: document.getElementById('abas'),
    busca: document.getElementById('busca'),
    filtroTipo: document.getElementById('filtro-tipo'),
    cartoes: document.getElementById('cartoes'),
    relatorio: document.getElementById('relatorio'),
    voltar: document.getElementById('btn-voltar'),
    imprimir: document.getElementById('btn-imprimir'),
    periodo: document.getElementById('periodo'),
    gerado: document.getElementById('rel-gerado'),
    titulo: document.getElementById('rel-titulo'),
    sub: document.getElementById('rel-sub'),
    status: document.getElementById('rel-status'),
    dados: document.getElementById('rel-dados'),
    descricao: document.getElementById('rel-descricao'),
    registro: document.getElementById('rel-registro'),
    tabelas: {
        unidades: document.getElementById('rel-unidades'),
        projetos: document.getElementById('rel-projetos'),
        manutencoes: document.getElementById('rel-manutencoes'),
        pedidos: document.getElementById('rel-pedidos')
    }
};

const estado = { cartoes: [], termo: '', relatorio: null, linhas: { unidades: [], projetos: [], manutencoes: [], pedidos: [] } };

const identificacao = m => [m.nome, m.modelo].filter(Boolean).join(' ');
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function cartao(c) {
    return el('button', { type: 'button', class: 'lb-cartao', onclick: () => abrirRelatorio(c.id), 'aria-label': `Abrir o relatório de ${identificacao(c)}` },
        el('span', { class: 'lb-thumb' }, icone('box')),
        el('span', {},
            el('b', { text: identificacao(c) }),
            el('span', { class: 'sub', text: [c.fabricante, c.tipo].filter(Boolean).join(' · ') || 'Fabricante e tipo não informados' }),
            el('span', { class: 'sub', text: c.nomeFornecedor ? `Fornecedor: ${c.nomeFornecedor}` : 'Sem fornecedor' }),
            el('span', { class: 'lb-chips' }, pontoStatus('statusEquipamento', c.status), el('span', { class: 'lb-tag' }, icone('cpu'), plural(c.totalUnidades, 'unidade', 'unidades'))),
            c.projetos?.length ? el('span', { class: 'lb-chips' }, c.projetos.map(chipProjeto)) : null
        )
    );
}

function renderizarCartoes() {
    const aba = abaAtiva(dom.abas);
    const tipo = dom.filtroTipo.value;
    const visiveis = estado.cartoes
        .filter(c => aba === 'TODOS' || c.status === aba)
        .filter(c => !tipo || c.tipo === tipo)
        .filter(c => !estado.termo || normalizar(`${c.nome} ${c.modelo ?? ''} ${c.fabricante ?? ''} ${(c.projetos ?? []).join(' ')}`).includes(estado.termo));
    const contagens = { TODOS: estado.cartoes.length };
    estado.cartoes.forEach(c => { contagens[c.status] = (contagens[c.status] ?? 0) + 1; });
    atualizarContadores(dom.abas, contagens);
    dom.cartoes.replaceChildren(...(visiveis.length
        ? visiveis.map(cartao)
        : [el('section', { class: 'lb-card' }, estadoVazio({ icone: 'search', titulo: 'Nenhum modelo encontrado', texto: 'Mude a aba, o tipo ou a busca.' }))]));
}

async function carregarCartoes() {
    dom.cartoes.replaceChildren(carregando());
    try {
        estado.cartoes = (await api.get('/api/relatorios/equipamentos')).sort((a, b) => identificacao(a).localeCompare(identificacao(b)));
        const tipos = [...new Set(estado.cartoes.map(c => c.tipo).filter(Boolean))].sort((a, b) => a.localeCompare(b));
        dom.filtroTipo.replaceChildren(el('option', { value: '', text: 'Todos os tipos' }), ...tipos.map(t => el('option', { value: t, text: t })));
        renderizarCartoes();
        return true;
    } catch (erro) {
        mostrarSemAcesso(erro);
        return false;
    }
}

function mostrarSemAcesso(erro) {
    dom.escolha.hidden = true;
    dom.relatorio.hidden = true;
    dom.imprimir.hidden = true;
    dom.semAcesso.querySelector('span').textContent = erro.status === 403
        ? 'Os relatórios são do Gerente. Peça a um Gerente o relatório de que você precisa.'
        : erro.message;
    dom.semAcesso.hidden = false;
}

const projetosDa = unidade => estado.relatorio.unidades.find(u => u.unidade.id === unidade.id)?.projetos ?? [];
// Um projeto por linha, com as unidades deste modelo vinculadas a ele
function projetosDoModelo(unidades) {
    const porProjeto = new Map();
    unidades.forEach(({ unidade, projetos }) => projetos.forEach(p => {
        const linha = porProjeto.get(p.idProjeto) ?? { idProjeto: p.idProjeto, nomeProjeto: p.nomeProjeto, series: [], desde: p.dataVinculacao };
        linha.series.push(unidade.numeroSerie);
        if (p.dataVinculacao < linha.desde) linha.desde = p.dataVinculacao;
        porProjeto.set(p.idProjeto, linha);
    }));
    return [...porProjeto.values()]
        .map(linha => ({ ...linha, series: linha.series.sort((a, b) => a.localeCompare(b)) }))
        .sort((a, b) => a.nomeProjeto.localeCompare(b.nomeProjeto));
}
const MAX_SERIES = 3;

// Até 3 séries; o resto vira "+N" (lista completa no title e no CSV)
function seriesResumidas(series) {
    const resto = series.length - MAX_SERIES;
    return el('span', { class: 'lb-chips lb-chips--tabela' },
        el('span', { class: 'mono', text: series.slice(0, MAX_SERIES).join(', ') }),
        resto > 0 ? el('span', { class: 'lb-etiqueta lb-etiqueta--mais', title: series.slice(MAX_SERIES).join(', '), text: `+${resto}` }) : null);
}
const quantidadeDoModelo = pedido => pedido.itens.filter(i => i.idEquipamento === estado.relatorio.equipamento.id).reduce((soma, i) => soma + i.quantidade, 0);

const COLUNAS = {
    unidades: [
        { titulo: 'Série', classe: 'mono nowrap', texto: u => u.numeroSerie },
        { titulo: 'Localização', texto: u => u.nomeLocalizacao ?? '', celula: u => valorOu(u.nomeLocalizacao, 'Sem localização') },
        { titulo: 'Aquisição', classe: 'nowrap', texto: u => formatarData(u.dataAquisicao) ?? '', celula: u => valorOu(formatarData(u.dataAquisicao), 'Não informada') },
        { titulo: 'Status', texto: u => rotulo('statusUnidade', u.status), celula: u => pontoStatus('statusUnidade', u.status) },
        { titulo: 'Projetos', texto: u => projetosDa(u).map(p => p.nomeProjeto).join(', '), celula: u => projetosDa(u).length ? el('span', { class: 'lb-chips lb-chips--tabela' }, projetosDa(u).map(p => chipProjeto(p.nomeProjeto))) : valorOu(null, 'Nenhum') },
        { titulo: 'Cadastro', classe: 'nowrap', texto: u => `${formatarData(u.dataCriacao) ?? ''} ${u.criadoPor ?? ''}`.trim(), celula: u => el('span', {}, valorOu(formatarData(u.dataCriacao)), el('span', { class: 'sub', text: u.criadoPor ?? '' })) }
    ],
    projetos: [
        { titulo: 'Projeto', texto: p => p.nomeProjeto, celula: p => chipProjeto(p.nomeProjeto) },
        { titulo: 'Unidades vinculadas', texto: p => p.series.join(', '), celula: p => seriesResumidas(p.series) },
        { titulo: 'Vinculado desde', classe: 'nowrap', texto: p => formatarData(p.desde) ?? '', celula: p => valorOu(formatarData(p.desde)) }
    ],
    manutencoes: [
        { titulo: 'Chamado', classe: 'nowrap', texto: m => `#${m.id}`, celula: m => el('a', { href: `/manutencoes?id=${m.id}`, class: 'mono', text: `#${m.id}` }) },
        { titulo: 'Unidade', classe: 'mono nowrap', texto: m => m.numeroSerie },
        { titulo: 'Tipo', texto: m => rotulo('tipoManutencao', m.tipo), celula: m => chipTipoManutencao(m.tipo) },
        { titulo: 'Prioridade', texto: m => rotulo('prioridade', m.prioridade), celula: m => chipPrioridade(m.prioridade) },
        { titulo: 'Status', texto: m => rotulo('statusManutencao', m.status), celula: m => pontoStatus('statusManutencao', m.status) },
        { titulo: 'Responsável', texto: m => m.nomeResponsavel ?? '', celula: m => valorOu(m.nomeResponsavel) },
        { titulo: 'Abertura', classe: 'nowrap', texto: m => formatarDataHora(m.dataInicio) ?? '', celula: m => valorOu(formatarData(m.dataInicio)) },
        { titulo: 'Fim', classe: 'nowrap', texto: m => formatarDataHora(m.dataFim) ?? '', celula: m => valorOu(formatarData(m.dataFim), 'Em aberto') },
        { titulo: 'Notas técnicas', texto: m => m.notasTecnicas ?? '', csvApenas: true }
    ],
    pedidos: [
        { titulo: 'Pedido', classe: 'nowrap', texto: p => `#${p.id}`, celula: p => el('a', { href: `/pedidos?id=${p.id}`, class: 'mono', text: `#${p.id}` }) },
        { titulo: 'Solicitante', texto: p => p.nomeSolicitante ?? '', celula: p => valorOu(p.nomeSolicitante) },
        { titulo: 'Prioridade', texto: p => rotulo('prioridade', p.prioridade), celula: p => chipPrioridade(p.prioridade) },
        { titulo: 'Status', texto: p => rotulo('statusPedido', p.status), celula: p => pontoStatus('statusPedido', p.status) },
        { titulo: 'Data', classe: 'nowrap', texto: p => formatarDataHora(p.dataPedido) ?? '', celula: p => valorOu(formatarData(p.dataPedido)) },
        { titulo: 'Qtd. deste modelo', classe: 'num', texto: p => quantidadeDoModelo(p) },
        { titulo: 'Respondido por', texto: p => p.respondidoPor ?? '', celula: p => valorOu(p.respondidoPor, 'Sem resposta') },
        { titulo: 'Descrição', texto: p => p.descricao ?? '', csvApenas: true }
    ]
};

const VAZIO = {
    unidades: { icone: 'cpu', titulo: 'Nenhuma unidade neste modelo' },
    projetos: { icone: 'folder', titulo: 'Nenhum projeto usa este modelo', texto: 'As unidades vinculadas a projetos (no cadastro ou no disparo) aparecem aqui.' },
    manutencoes: { icone: 'wrench', titulo: 'Nenhuma manutenção no período', texto: 'Os chamados das unidades deste modelo aparecem aqui, do mais recente para o mais antigo.' },
    pedidos: { icone: 'inbox', titulo: 'Nenhum pedido no período', texto: 'Pedidos que citam este modelo aparecem aqui.' }
};

function montarTabela(chave, itens) {
    estado.linhas[chave] = itens;
    const colunas = COLUNAS[chave].filter(c => !c.csvApenas);
    dom.tabelas[chave].replaceChildren(itens.length
        ? el('div', { class: 'lb-tablebox' }, el('div', { class: 'lb-tablescroll' }, el('table', { class: 'lb-table' },
            el('thead', {}, el('tr', {}, colunas.map(c => el('th', { scope: 'col', class: c.classe?.includes('num') ? 'num' : null, text: c.titulo })))),
            el('tbody', {}, itens.map(item => el('tr', {}, colunas.map(c => el('td', { class: c.classe }, c.celula ? c.celula(item) : String(c.texto(item)))))))
        )))
        : estadoVazio(VAZIO[chave]));
}

// CSV com ";" e BOM: abre certo no Excel em português
function baixarCsv(chave) {
    const itens = estado.linhas[chave];
    if (!itens.length) {
        avisar('Não há linhas para exportar nesta tabela.', 'erro');
        return;
    }
    const escapar = valor => {
        const texto = String(valor ?? '');
        return /[;"\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
    };
    const colunas = COLUNAS[chave];
    const linhas = [colunas.map(c => escapar(c.titulo)).join(';'), ...itens.map(item => colunas.map(c => escapar(c.texto(item))).join(';'))];
    const arquivo = new Blob([`﻿${linhas.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
    const nome = normalizar(identificacao(estado.relatorio.equipamento)).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const link = el('a', { href: URL.createObjectURL(arquivo), download: `relatorio-${nome}-${chave}-${hojeIso()}.csv` });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function campo(rotuloCampo, valor) {
    return el('div', {}, el('dt', { text: rotuloCampo }), el('dd', {}, valor));
}

function inicioDoPeriodo() {
    const dias = Number(dom.periodo.value);
    if (!dias) return null;
    const d = new Date();
    d.setDate(d.getDate() - dias);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function renderizarRelatorio() {
    const { equipamento: m, unidades, pedidos, geradoEm } = estado.relatorio;
    const inicio = inicioDoPeriodo();
    const noPeriodo = iso => !inicio || (iso && iso.slice(0, 10) >= inicio);
    const sufixo = inicio ? ' no período' : '';

    const todasManutencoes = unidades.flatMap(u => u.manutencoes);
    const manutencoes = todasManutencoes.filter(x => noPeriodo(x.dataInicio)).sort((a, b) => (b.dataInicio ?? '').localeCompare(a.dataInicio ?? ''));
    const pedidosNoPeriodo = pedidos.filter(p => noPeriodo(p.dataPedido)).sort((a, b) => (b.dataPedido ?? '').localeCompare(a.dataPedido ?? ''));
    const listaUnidades = unidades.map(u => u.unidade).sort((a, b) => a.numeroSerie.localeCompare(b.numeroSerie));

    dom.gerado.textContent = `Gerado em ${formatarDataHora(geradoEm)}`;
    dom.titulo.textContent = identificacao(m);
    dom.sub.textContent = [m.fabricante, m.tipo].filter(Boolean).join(' · ') || 'Fabricante e tipo não informados';
    dom.status.replaceChildren(pontoStatus('statusEquipamento', m.status));
    dom.dados.replaceChildren(
        campo('Modelo', valorOu(m.modelo)),
        campo('Fabricante', valorOu(m.fabricante)),
        campo('Tipo', valorOu(m.tipo)),
        campo('Fornecedor', valorOu(m.nomeFornecedor)),
        campo('Unidades', valorOu(m.totalUnidades))
    );
    dom.descricao.textContent = m.descricao ?? '';
    dom.descricao.hidden = !m.descricao;

    const porStatus = status => listaUnidades.filter(u => u.status === status).length;
    const abertos = manutencoes.filter(x => x.status === 'ABERTA' || x.status === 'EM_ANDAMENTO').length;
    const ultima = todasManutencoes.map(x => x.dataInicio).filter(Boolean).sort().pop();
    document.getElementById('n-unidades').textContent = listaUnidades.length;
    document.getElementById('l-unidades').textContent = `Unidades\n${porStatus('DISPONIVEL')} disponíveis · ${porStatus('EM_MANUTENCAO')} em manutenção`;
    document.getElementById('n-chamados').textContent = manutencoes.length;
    document.getElementById('l-chamados').textContent = `Chamados${sufixo}\n${plural(abertos, 'em aberto', 'em aberto')}`;
    document.getElementById('n-ultima').textContent = formatarData(ultima) ?? 'Nunca';
    document.getElementById('n-pedidos').textContent = pedidosNoPeriodo.length;
    document.getElementById('l-pedidos').textContent = `Pedidos${sufixo}\n${plural(pedidosNoPeriodo.filter(p => p.status === 'PENDENTE').length, 'pendente', 'pendentes')}`;

    montarTabela('unidades', listaUnidades);
    montarTabela('projetos', projetosDoModelo(unidades));
    montarTabela('manutencoes', manutencoes);
    montarTabela('pedidos', pedidosNoPeriodo);

    dom.registro.replaceChildren(
        campo('Cadastrado em', valorOu(formatarDataHora(m.dataCriacao))),
        campo('Cadastrado por', valorOu(m.criadoPor, 'Não registrado')),
        campo('Atualizado em', valorOu(m.dataAtualizacao !== m.dataCriacao ? formatarDataHora(m.dataAtualizacao) : null, 'Nunca')),
        campo('Atualizado por', valorOu(m.dataAtualizacao !== m.dataCriacao ? m.atualizadoPor : null, 'Ninguém'))
    );
}

async function abrirRelatorio(id) {
    dom.escolha.hidden = true;
    dom.relatorio.hidden = false;
    dom.titulo.textContent = 'Carregando…';
    Object.values(dom.tabelas).forEach(t => t.replaceChildren(carregando()));
    try {
        estado.relatorio = await api.get(`/api/relatorios/equipamentos/${id}`);
        history.replaceState(null, '', `/relatorios?id=${id}`);
        dom.imprimir.hidden = false;
        renderizarRelatorio();
    } catch (erro) {
        if (erro.status === 403) {
            mostrarSemAcesso(erro);
            return;
        }
        avisar(erro.message, 'erro');
        voltarParaEscolha();
    }
}

function voltarParaEscolha() {
    estado.relatorio = null;
    dom.relatorio.hidden = true;
    dom.imprimir.hidden = true;
    dom.escolha.hidden = false;
    history.replaceState(null, '', '/relatorios');
}

configurarAbas(dom.abas, renderizarCartoes);
configurarBusca(dom.busca, termo => { estado.termo = termo; renderizarCartoes(); });
dom.filtroTipo.addEventListener('change', renderizarCartoes);
dom.voltar.addEventListener('click', voltarParaEscolha);
dom.periodo.addEventListener('change', renderizarRelatorio);
dom.imprimir.addEventListener('click', () => window.print());
dom.relatorio.addEventListener('click', evento => {
    const botao = evento.target.closest('[data-csv]');
    if (botao) baixarCsv(botao.dataset.csv);
});
pintarIcones(dom.relatorio);

carregarCartoes().then(ok => {
    const id = Number(new URLSearchParams(window.location.search).get('id'));
    if (ok && id) abrirRelatorio(id);
});
