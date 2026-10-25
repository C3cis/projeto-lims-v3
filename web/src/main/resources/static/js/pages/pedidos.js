// Pedidos: lista (Solicitante e Operador veem só os seus, em /meus), painel de detalhe e ações por nível.
//   Dono (Solicitante ou Operador) ou Gerente: editar, só PENDENTE -> modal de pedido-form.js (PUT)
//   Gerente: aprovar/reprovar PENDENTE (PATCH /aprovacao) e responder em qualquer status (POST /resposta)
//   Gerente: concluir APROVADO (PATCH /status com CONCLUIDO)
// O backend confere tudo de novo (403/409); os botões só aparecem quando a ação faz sentido.
// Links aceitos: ?status=PENDENTE (aba), ?id=N (abre o detalhe), ?acao=novo (abre o formulário).
import { api } from '../api.js';
import { icone, pintarIcones } from '../icons.js';
import { sessao } from '../sessao.js';
import { el } from '../utils/dom.js';
import { valorOu, normalizar } from '../utils/texto.js';
import { formatarData, formatarDataHora } from '../utils/datas.js';
import { rotulo } from '../utils/rotulos.js';
import { pontoStatus, chipPrioridade } from '../componentes/chips.js';
import { estadoVazio, linhaUnica, carregando } from '../componentes/estados.js';
import { abrirDialogo, fecharDialogo } from '../componentes/dialogos.js';
import { configurarAbas, atualizarContadores, abaAtiva, configurarBusca } from '../componentes/barra-ferramentas.js';
import { marcarErro, limparErros } from '../componentes/formularios.js';
import { avisar } from '../componentes/avisos.js';
import { criarFormularioPedido } from './pedido-form.js';

const SO_OS_MEUS = ['SOLICITANTE', 'OPERADOR'].includes(sessao.nivel());
const PODE_ABRIR = sessao.temNivel('SOLICITANTE', 'OPERADOR');
const EH_GERENTE = sessao.isGerente();
const PODE_CONCLUIR = sessao.isGerente();
const EM_ABERTO = ['PENDENTE', 'APROVADO'];

const dom = {
    tbody: document.getElementById('tbody'),
    rodape: document.getElementById('rodape-lista'),
    abas: document.getElementById('abas'),
    busca: document.getElementById('busca'),
    filtroTipo: document.getElementById('filtro-tipo'),
    novo: document.getElementById('btn-novo'),
    painel: document.getElementById('painel'),
    painelId: document.getElementById('painel-id'),
    painelTitulo: document.getElementById('painel-titulo'),
    painelChips: document.getElementById('painel-chips'),
    painelCorpo: document.getElementById('painel-corpo'),
    painelAcoes: document.getElementById('painel-acoes'),
    modalAcao: document.getElementById('modal-acao'),
    formAcao: document.getElementById('form-acao'),
    acaoTitulo: document.getElementById('acao-titulo'),
    acaoSub: document.getElementById('acao-sub'),
    acaoErro: document.getElementById('acao-erro'),
    acaoRotulo: document.getElementById('acao-rotulo'),
    acaoObservacao: document.getElementById('acao-observacao'),
    acaoConfirmar: document.getElementById('acao-confirmar')
};

const estado = { pedidos: [], termo: '', aberto: null, acao: null };

const formulario = criarFormularioPedido({
    aoSalvar(detalhe, como) {
        avisar(como === 'criado' ? `Pedido #${detalhe.id} cadastrado.` : `Pedido #${detalhe.id} atualizado.`);
        carregarLista();
        mostrarDetalhe(detalhe);
    }
});

const podeEditar = p => p.status === 'PENDENTE' && (sessao.isGerente() || p.idUsuario === sessao.obter()?.id);
const tituloDoPedido = p => `Pedido de ${rotulo('tipoPedido', p.tipoPedido).toLowerCase()}`;
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function atualizarFaixa() {
    const contar = filtro => estado.pedidos.filter(filtro).length;
    document.getElementById('n-pendentes').textContent = contar(p => p.status === 'PENDENTE');
    document.getElementById('n-aprovados').textContent = contar(p => p.status === 'APROVADO');
    document.getElementById('n-concluidos').textContent = contar(p => p.status === 'CONCLUIDO');
    const fortes = contar(p => EM_ABERTO.includes(p.status) && (p.prioridade === 'URGENTE' || p.prioridade === 'ALTA'));
    document.getElementById('n-fortes').textContent = fortes;
    document.getElementById('n-fortes').classList.toggle('late', fortes > 0);
    document.getElementById('i-fortes').classList.toggle('bad', fortes > 0);

    const contagens = { TODOS: estado.pedidos.length };
    estado.pedidos.forEach(p => { contagens[p.status] = (contagens[p.status] ?? 0) + 1; });
    atualizarContadores(dom.abas, contagens);
}

const MAX_ITENS_NA_LINHA = 1;

// Equipamento = nome + modelo; uso geral = descrição. Os que passam do limite viram "+N" (lista completa no title).
function etiquetasItens(itens = []) {
    if (!itens.length) return valorOu(null, 'Sem itens');
    const nome = item => item.equipamento ?? item.descricaoItem;
    const etiquetas = itens.slice(0, MAX_ITENS_NA_LINHA).map(item =>
        el('span', { class: 'lb-etiqueta', title: nome(item) }, el('span', { text: nome(item) }), item.quantidade > 1 ? el('small', { text: `×${item.quantidade}` }) : null));
    const resto = itens.length - MAX_ITENS_NA_LINHA;
    if (resto > 0) {
        etiquetas.push(el('span', { class: 'lb-etiqueta lb-etiqueta--mais', title: itens.slice(MAX_ITENS_NA_LINHA).map(nome).join(', '), text: `+${resto}` }));
    }
    return el('div', { class: 'lb-etiquetas' }, etiquetas);
}

function linhaPedido(p) {
    const acoes = [el('button', { type: 'button', class: 'lb-iconbtn', 'aria-label': `Ver pedido ${p.id}`, title: 'Ver', onclick: () => abrirDetalhe(p.id) }, icone('eye'))];
    if (podeEditar(p)) {
        acoes.push(el('button', { type: 'button', class: 'lb-iconbtn', 'aria-label': `Editar pedido ${p.id}`, title: 'Editar', onclick: () => editar(p.id) }, icone('edit')));
    }
    return el('tr', {},
        el('td', { class: 'mono nowrap', text: `#${p.id}` }),
        el('td', {}, el('span', { class: 'lb-tag' }, icone(p.tipoPedido === 'EQUIPAMENTO' ? 'box' : 'inbox'), rotulo('tipoPedido', p.tipoPedido))),
        el('td', { class: 'nowrap' }, valorOu(p.nomeSolicitante, 'Solicitante não informado')),
        el('td', {}, chipPrioridade(p.prioridade)),
        el('td', {}, pontoStatus('statusPedido', p.status)),
        el('td', {}, etiquetasItens(p.itens)),
        el('td', { class: 'nowrap muted', text: formatarData(p.dataPedido) }),
        el('td', { class: 'acoes' }, acoes)
    );
}

function renderizarLista() {
    const aba = abaAtiva(dom.abas);
    const tipo = dom.filtroTipo.value;
    const visiveis = estado.pedidos
        .filter(p => aba === 'TODOS' || p.status === aba)
        .filter(p => !tipo || p.tipoPedido === tipo)
        .filter(p => !estado.termo || normalizar(`${p.id} #${p.id} ${p.nomeSolicitante ?? ''} ${(p.itens ?? []).map(i => i.equipamento ?? i.descricaoItem).join(' ')}`).includes(estado.termo));

    if (!estado.pedidos.length) {
        linhaUnica(dom.tbody, estadoVazio({
            icone: 'inbox',
            titulo: SO_OS_MEUS ? 'Você ainda não abriu pedidos' : 'Nenhum pedido cadastrado',
            texto: PODE_ABRIR ? 'Abra um pedido para solicitar equipamentos ou materiais.' : 'Os pedidos abertos pelos solicitantes aparecem aqui.',
            acao: PODE_ABRIR ? { rotulo: 'Novo pedido', aoClicar: () => formulario.abrirNovo() } : undefined
        }));
    } else if (!visiveis.length) {
        linhaUnica(dom.tbody, estadoVazio({ icone: 'search', titulo: 'Nenhum pedido encontrado', texto: 'Mude a aba, o tipo ou a busca.' }));
    } else {
        dom.tbody.replaceChildren(...visiveis.map(linhaPedido));
    }
    dom.rodape.textContent = visiveis.length === estado.pedidos.length
        ? plural(estado.pedidos.length, 'pedido', 'pedidos')
        : `${visiveis.length} de ${plural(estado.pedidos.length, 'pedido', 'pedidos')}`;
}

async function carregarLista() {
    try {
        const lista = await api.get(SO_OS_MEUS ? '/api/pedidos/meus' : '/api/pedidos');
        estado.pedidos = lista.sort((a, b) => (b.dataPedido ?? '').localeCompare(a.dataPedido ?? '') || b.id - a.id);
        atualizarFaixa();
        renderizarLista();
    } catch (erro) {
        linhaUnica(dom.tbody, el('div', { class: 'lb-empty' },
            el('p', { class: 'lb-aviso err', role: 'alert' }, icone('alert'), el('span', { text: erro.message })),
            el('button', { type: 'button', class: 'lb-btn', onclick: carregarLista, text: 'Tentar de novo' })
        ));
        dom.rodape.textContent = '';
    }
}

function campoDetalhe(rotuloCampo, valor) {
    return el('div', {}, el('dt', { text: rotuloCampo }), el('dd', {}, valor));
}

function secao(titulo, ...conteudo) {
    return el('section', { class: 'lb-sec' }, el('h3', { text: titulo }), ...conteudo);
}

// O backend guarda só a última mudança de status (quem e quando) e a data de conclusão
function historico(d) {
    const eventos = [el('li', {}, el('b', { text: `Pedido aberto${d.nomeSolicitante ? ` por ${d.nomeSolicitante}` : ''}` }), el('span', { text: formatarDataHora(d.dataPedido) ?? 'Data não informada' }))];
    const quem = d.respondidoPor ? ` por ${d.respondidoPor}` : '';
    const quando = formatarDataHora(d.dataAtualizacaoStatus) ?? 'Data não informada';
    if (d.status === 'APROVADO') eventos.push(el('li', { class: 'ok' }, el('b', { text: `Aprovado${quem}` }), el('span', { text: quando })));
    if (d.status === 'REPROVADO') eventos.push(el('li', { class: 'neg' }, el('b', { text: `Reprovado${quem}` }), el('span', { text: quando })));
    if (d.status === 'CONCLUIDO') eventos.push(el('li', { class: 'ok' }, el('b', { text: `Concluído${quem}` }), el('span', { text: formatarDataHora(d.dataConclusao ?? d.dataAtualizacaoStatus) ?? 'Data não informada' })));
    if (d.status === 'PENDENTE' && d.respondidoPor) eventos.push(el('li', {}, el('b', { text: `Resposta de ${d.respondidoPor}` }), el('span', { text: quando })));
    return el('ul', { class: 'lb-timeline' }, eventos);
}

function tabelaItens(d) {
    if (!d.itens?.length) return valorOu(null, 'Nenhum item');
    return el('div', { class: 'lb-tablebox' }, el('table', { class: 'lb-table' },
        el('thead', {}, el('tr', {},
            el('th', { scope: 'col', text: 'Item' }), el('th', { scope: 'col', class: 'num', text: 'Qtd.' }), el('th', { scope: 'col', text: 'Observação' }))),
        el('tbody', {}, d.itens.map(i => el('tr', {},
            el('td', { class: 'principal' }, valorOu(i.equipamento ?? i.descricaoItem)),
            el('td', { class: 'num', text: i.quantidade }),
            el('td', {}, valorOu(i.observacao, 'Sem observação'))
        )))
    ));
}

function botoesDeAcao(d) {
    const botoes = [];
    if (podeEditar(d)) botoes.push(el('button', { type: 'button', class: 'lb-btn', onclick: () => formulario.abrirEdicao(d) }, icone('edit'), 'Editar'));
    if (EH_GERENTE) botoes.push(el('button', { type: 'button', class: 'lb-btn', onclick: () => abrirAcao('responder', d) }, icone('mail'), 'Responder'));
    if (EH_GERENTE && d.status === 'PENDENTE') {
        botoes.push(el('button', { type: 'button', class: 'lb-btn', onclick: () => abrirAcao('reprovar', d) }, icone('x'), 'Reprovar'));
        botoes.push(el('button', { type: 'button', class: 'lb-btn lb-btn--primary', onclick: () => abrirAcao('aprovar', d) }, icone('checkmark'), 'Aprovar'));
    }
    if (PODE_CONCLUIR && d.status === 'APROVADO') {
        botoes.push(el('button', { type: 'button', class: 'lb-btn lb-btn--primary', onclick: () => abrirAcao('concluir', d) }, icone('check'), 'Concluir'));
    }
    return botoes;
}

function mostrarDetalhe(d) {
    estado.aberto = d;
    dom.painelId.textContent = `PEDIDO #${d.id}`;
    dom.painelTitulo.textContent = tituloDoPedido(d);
    dom.painelChips.replaceChildren(
        chipPrioridade(d.prioridade),
        pontoStatus('statusPedido', d.status),
        el('span', { class: 'lb-tag' }, icone(d.tipoPedido === 'EQUIPAMENTO' ? 'box' : 'inbox'), rotulo('tipoPedido', d.tipoPedido))
    );

    const secoes = [
        secao('Detalhes', el('dl', { class: 'lb-dl' },
            campoDetalhe('Solicitante', valorOu(d.nomeSolicitante)),
            campoDetalhe('Data do pedido', valorOu(formatarDataHora(d.dataPedido))),
            campoDetalhe('Respondido por', valorOu(d.respondidoPor, 'Ainda sem resposta')),
            campoDetalhe('Concluído em', valorOu(formatarDataHora(d.dataConclusao), 'Não concluído'))
        )),
        secao('Descrição', d.descricao ? el('p', { class: 'lb-quote', text: d.descricao }) : valorOu(null, 'Sem descrição')),
        secao(`Itens (${d.itens?.length ?? 0})`, tabelaItens(d))
    ];
    if (d.observacaoStatus) secoes.push(secao('Observação da última resposta', el('p', { class: 'lb-quote', text: d.observacaoStatus })));
    secoes.push(secao('Histórico', historico(d)));
    dom.painelCorpo.replaceChildren(...secoes);

    const botoes = botoesDeAcao(d);
    dom.painelAcoes.replaceChildren(...botoes);
    dom.painelAcoes.hidden = !botoes.length;
    abrirDialogo(dom.painel);
}

async function abrirDetalhe(id) {
    dom.painelId.textContent = `PEDIDO #${id}`;
    dom.painelTitulo.textContent = 'Carregando…';
    dom.painelChips.replaceChildren();
    dom.painelCorpo.replaceChildren(carregando());
    dom.painelAcoes.hidden = true;
    abrirDialogo(dom.painel);
    try {
        mostrarDetalhe(await api.get(`/api/pedidos/${id}`));
    } catch (erro) {
        fecharDialogo(dom.painel);
        avisar(erro.message, 'erro');
    }
}

async function editar(id) {
    try {
        await formulario.abrirEdicao(await api.get(`/api/pedidos/${id}`));
    } catch (erro) {
        avisar(erro.message, 'erro');
    }
}

const ACOES = {
    aprovar: {
        titulo: id => `Aprovar pedido #${id}`, sub: 'O pedido segue para a entrega e a conclusão.',
        rotulo: 'Observação (opcional)', obrigatorio: false, botao: 'Aprovar', perigo: false, aviso: 'aprovado',
        enviar: (id, observacao) => api.patch(`/api/pedidos/${id}/aprovacao`, { decisao: 'APROVADO', observacao })
    },
    reprovar: {
        titulo: id => `Reprovar pedido #${id}`, sub: 'Quem pediu verá o motivo no detalhe do pedido.',
        rotulo: 'Motivo (opcional)', obrigatorio: false, botao: 'Reprovar', perigo: true, aviso: 'reprovado',
        enviar: (id, observacao) => api.patch(`/api/pedidos/${id}/aprovacao`, { decisao: 'REPROVADO', observacao })
    },
    responder: {
        titulo: id => `Responder pedido #${id}`, sub: 'Grava uma observação para quem pediu, sem mudar o status.',
        rotulo: 'Resposta', obrigatorio: true, botao: 'Enviar resposta', perigo: false, aviso: 'respondido',
        enviar: (id, observacao) => api.post(`/api/pedidos/${id}/resposta`, { observacao })
    },
    concluir: {
        titulo: id => `Concluir pedido #${id}`, sub: 'Marca o pedido aprovado como entregue.',
        rotulo: 'Observação (opcional)', obrigatorio: false, botao: 'Concluir', perigo: false, aviso: 'concluído',
        enviar: (id, observacao) => api.patch(`/api/pedidos/${id}/status`, { status: 'CONCLUIDO', observacao })
    }
};

function abrirAcao(chave, pedido) {
    const acao = ACOES[chave];
    estado.acao = { ...acao, id: pedido.id };
    dom.acaoTitulo.textContent = acao.titulo(pedido.id);
    dom.acaoSub.textContent = acao.sub;
    dom.acaoRotulo.textContent = acao.rotulo;
    dom.acaoObservacao.value = '';
    dom.acaoObservacao.required = acao.obrigatorio;
    dom.acaoConfirmar.textContent = acao.botao;
    dom.acaoConfirmar.className = `lb-btn ${acao.perigo ? 'lb-btn--danger' : 'lb-btn--primary'}`;
    dom.acaoErro.hidden = true;
    limparErros(dom.formAcao);
    abrirDialogo(dom.modalAcao);
    dom.acaoObservacao.focus();
}

dom.formAcao.addEventListener('submit', async evento => {
    evento.preventDefault();
    const acao = estado.acao;
    limparErros(dom.formAcao);
    dom.acaoErro.hidden = true;
    const observacao = dom.acaoObservacao.value.trim();
    if (acao.obrigatorio && !observacao) {
        marcarErro(dom.acaoObservacao, 'Escreva a resposta.');
        dom.acaoObservacao.focus();
        return;
    }
    dom.acaoConfirmar.disabled = true;
    try {
        const detalhe = await acao.enviar(acao.id, observacao || null);
        fecharDialogo(dom.modalAcao);
        avisar(`Pedido #${acao.id} ${acao.aviso}.`);
        mostrarDetalhe(detalhe);
        carregarLista();
    } catch (erro) {
        dom.acaoErro.querySelector('span').textContent = erro.message;
        dom.acaoErro.hidden = false;
    } finally {
        dom.acaoConfirmar.disabled = false;
    }
});

function aplicarLinkRecebido() {
    const parametros = new URLSearchParams(window.location.search);
    const status = parametros.get('status');
    dom.abas.querySelector(`button[data-filtro="${status}"]`)?.click();
    const id = Number(parametros.get('id'));
    if (id) abrirDetalhe(id);
    else if (parametros.get('acao') === 'novo' && PODE_ABRIR) formulario.abrirNovo();
    if (parametros.toString()) history.replaceState(null, '', window.location.pathname);
}

configurarAbas(dom.abas, renderizarLista);
configurarBusca(dom.busca, termo => { estado.termo = termo; renderizarLista(); });
dom.filtroTipo.addEventListener('change', renderizarLista);
dom.novo.addEventListener('click', () => formulario.abrirNovo());
pintarIcones(dom.painel);
pintarIcones(dom.modalAcao);
dom.tbody.replaceChildren(el('tr', {}, el('td', { colspan: 8 }, carregando())));
carregarLista().then(aplicarLinkRecebido);
