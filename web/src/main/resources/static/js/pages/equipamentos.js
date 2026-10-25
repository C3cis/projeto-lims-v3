// Equipamentos: tabela geral com uma linha por unidade (GET /api/equipamentos) e painel do modelo
// da unidade clicada, com abas carregadas na primeira vez que são abertas:
//   Dados        GET /api/equipamentos/{id}
//   Unidades     GET /api/equipamentos/{id}/unidades
//   Manutenções  GET /api/manutencoes?filtro=total, filtrado pelas séries do modelo (não há rota por modelo)
//   Pedidos      GET /api/relatorios/equipamentos/{id} (só Gerente; é a única rota que liga pedido a modelo)
// Escritas (Operador ou Gerente) em equipamento-forms.js. Links aceitos: ?status=EM_MANUTENCAO (aba), ?unidade=N (abre o painel).
import { api } from '../api.js';
import { icone, pintarIcones } from '../icons.js';
import { sessao } from '../sessao.js';
import { el } from '../utils/dom.js';
import { valorOu, normalizar } from '../utils/texto.js';
import { formatarData, formatarDataHora } from '../utils/datas.js';
import { rotulo } from '../utils/rotulos.js';
import { pontoStatus, chipPrioridade } from '../componentes/chips.js';
import { estadoVazio, linhaUnica, carregando } from '../componentes/estados.js';
import { abrirDialogo, confirmar } from '../componentes/dialogos.js';
import { configurarAbas, atualizarContadores, abaAtiva, configurarBusca } from '../componentes/barra-ferramentas.js';
import { avisar } from '../componentes/avisos.js';
import { criarFormularioModelo, criarFormularioDisparo, criarFormularioUnidade } from './equipamento-forms.js';

const PODE_ESCREVER = sessao.temNivel('OPERADOR');
const EH_GERENTE = sessao.isGerente();
const ABAS_DO_PAINEL = ['dados', 'unidades', 'manutencoes', 'pedidos'];

const dom = {
    tbody: document.getElementById('tbody'),
    rodape: document.getElementById('rodape-lista'),
    abas: document.getElementById('abas'),
    busca: document.getElementById('busca'),
    filtroTipo: document.getElementById('filtro-tipo'),
    novo: document.getElementById('btn-novo'),
    painel: document.getElementById('painel'),
    painelTitulo: document.getElementById('painel-titulo'),
    painelSub: document.getElementById('painel-sub'),
    painelChips: document.getElementById('painel-chips'),
    painelAbas: document.getElementById('painel-abas'),
    painelAcoes: document.getElementById('painel-acoes'),
    secoes: Object.fromEntries(ABAS_DO_PAINEL.map(aba => [aba, document.getElementById(`secao-${aba}`)]))
};

const estado = {
    unidades: [],
    // IDs dos modelos ATIVOS (de /api/equipamentos/select): a linha da tabela não traz o status do modelo
    modelosAtivos: new Set(),
    termo: '',
    // Painel aberto: modelo, unidade clicada, unidades do modelo e as abas que já foram carregadas
    painel: null
};

const identificacao = item => [item.nome, item.modelo].filter(Boolean).join(' ');
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const tiposExistentes = () => [...new Set(estado.unidades.map(u => u.tipo).filter(Boolean))].sort((a, b) => a.localeCompare(b));

const formModelo = criarFormularioModelo({
    async aoSalvar(detalhe, como) {
        avisar(como === 'criado'
            ? `${identificacao(detalhe)} cadastrado com ${plural(detalhe.totalUnidades, 'unidade', 'unidades')}.`
            : `${identificacao(detalhe)} atualizado.`);
        await carregarLista();
        if (como === 'editado' && estado.painel) abrirPainel(estado.painel.idUnidade);
    }
});

const formDisparo = criarFormularioDisparo({
    async aoSalvar(unidades, modelo) {
        avisar(`${plural(unidades.length, 'unidade criada', 'unidades criadas')} em ${identificacao(modelo)}: ${unidades.map(u => u.numeroSerie).join(', ')}.`);
        await carregarLista();
        if (estado.painel) abrirPainel(estado.painel.idUnidade, 'unidades');
    }
});

const formUnidade = criarFormularioUnidade({
    async aoSalvar(unidade) {
        avisar(`Unidade ${unidade.numeroSerie} atualizada.`);
        await carregarLista();
        if (estado.painel?.idEquipamento === unidade.idEquipamento) abrirPainel(estado.painel.idUnidade, abaDoPainel());
    }
});

// ===== Lista =====

function atualizarFaixa(contagem) {
    const contar = status => estado.unidades.filter(u => u.status === status).length;
    document.getElementById('n-modelos').textContent = contagem ? contagem.total : '–';
    document.getElementById('l-modelos').textContent = contagem
        ? `Modelos cadastrados\n${contagem.ativos} ativos · ${contagem.inativos} inativos`
        : 'Modelos\nnão carregou';
    document.getElementById('n-unidades').textContent = estado.unidades.length;
    document.getElementById('n-disponiveis').textContent = contar('DISPONIVEL');
    const emManutencao = contar('EM_MANUTENCAO');
    document.getElementById('n-manutencao').textContent = emManutencao;
    document.getElementById('n-manutencao').classList.toggle('warn', emManutencao > 0);
    document.getElementById('i-manutencao').classList.toggle('warn', emManutencao > 0);

    const contagens = { TODOS: estado.unidades.length };
    estado.unidades.forEach(u => { contagens[u.status] = (contagens[u.status] ?? 0) + 1; });
    atualizarContadores(dom.abas, contagens);
}

function atualizarFiltroTipo() {
    const escolhido = dom.filtroTipo.value;
    dom.filtroTipo.replaceChildren(
        el('option', { value: '', text: 'Todos os tipos' }),
        ...tiposExistentes().map(tipo => el('option', { value: tipo, text: tipo }))
    );
    dom.filtroTipo.value = tiposExistentes().includes(escolhido) ? escolhido : '';
}

function celulaLocalizacao(nome) {
    return nome
        ? el('span', { class: 'lb-tag' }, icone('pin'), nome)
        : el('span', { class: 'lb-tag lb-tag--aviso' }, icone('pin'), 'Sem localização');
}

function linhaUnidade(u) {
    const acoes = [el('button', { type: 'button', class: 'lb-iconbtn', 'aria-label': `Ver ${identificacao(u)}, unidade ${u.numeroSerie}`, title: 'Ver', onclick: () => abrirPainel(u.idUnidade) }, icone('eye'))];
    if (PODE_ESCREVER) {
        acoes.push(el('button', { type: 'button', class: 'lb-iconbtn', 'aria-label': `Editar unidade ${u.numeroSerie}`, title: 'Editar unidade', onclick: () => editarUnidade(u.idUnidade) }, icone('edit')));
    }
    if (PODE_ESCREVER && estado.modelosAtivos.has(u.idEquipamento)) {
        acoes.push(el('button', {
            type: 'button', class: 'lb-iconbtn danger', 'aria-label': `Inativar o modelo ${identificacao(u)}`, title: 'Inativar modelo',
            onclick: () => inativarModelo({
                id: u.idEquipamento,
                nome: identificacao(u),
                totalUnidades: estado.unidades.filter(outra => outra.idEquipamento === u.idEquipamento).length
            })
        }, icone('ban')));
    }
    return el('tr', {},
        el('td', { class: 'mono nowrap', text: u.numeroSerie }),
        el('td', { class: 'largo' }, el('span', { class: 'principal', text: identificacao(u) }), el('span', { class: 'sub' }, valorOu(u.fabricante, 'Fabricante não informado'))),
        el('td', {}, u.tipo ? el('span', { class: 'lb-type', text: u.tipo }) : valorOu(null, 'Sem tipo')),
        el('td', {}, celulaLocalizacao(u.nomeLocalizacao)),
        el('td', { class: 'nowrap' }, valorOu(formatarData(u.dataAquisicao), 'Não informada')),
        el('td', {}, pontoStatus('statusUnidade', u.status)),
        el('td', { class: 'acoes' }, acoes)
    );
}

function renderizarLista() {
    const aba = abaAtiva(dom.abas);
    const tipo = dom.filtroTipo.value;
    const visiveis = estado.unidades
        .filter(u => aba === 'TODOS' || u.status === aba)
        .filter(u => !tipo || u.tipo === tipo)
        .filter(u => !estado.termo || normalizar(`${u.nome} ${u.modelo ?? ''} ${u.numeroSerie} ${u.fabricante ?? ''}`).includes(estado.termo));

    if (!estado.unidades.length) {
        linhaUnica(dom.tbody, estadoVazio({
            icone: 'box',
            titulo: 'Nenhum equipamento cadastrado',
            texto: 'Cadastre um modelo e as unidades dele de uma vez.',
            acao: PODE_ESCREVER ? { rotulo: 'Novo equipamento', aoClicar: () => formModelo.abrirNovo(tiposExistentes()) } : undefined
        }));
    } else if (!visiveis.length) {
        linhaUnica(dom.tbody, estadoVazio({ icone: 'search', titulo: 'Nenhuma unidade encontrada', texto: 'Mude a aba, o tipo ou a busca.' }));
    } else {
        dom.tbody.replaceChildren(...visiveis.map(linhaUnidade));
    }
    const modelos = new Set(visiveis.map(u => u.idEquipamento)).size;
    dom.rodape.textContent = `${plural(visiveis.length, 'unidade', 'unidades')} de ${plural(modelos, 'modelo', 'modelos')}`
        + (visiveis.length === estado.unidades.length ? '' : ` · ${estado.unidades.length} no total`);
}

async function carregarLista() {
    const [unidades, contagem, ativos] = await Promise.allSettled([
        api.get('/api/equipamentos'),
        api.get('/api/equipamentos/contagem'),
        PODE_ESCREVER ? api.get('/api/equipamentos/select') : Promise.resolve([])
    ]);
    // Sem a lista de ativos o botão rápido de inativar some (o painel continua oferecendo)
    estado.modelosAtivos = new Set(ativos.status === 'fulfilled' ? ativos.value.map(m => m.id) : []);
    if (unidades.status === 'rejected') {
        linhaUnica(dom.tbody, el('div', { class: 'lb-empty' },
            el('p', { class: 'lb-aviso err', role: 'alert' }, icone('alert'), el('span', { text: unidades.reason.message })),
            el('button', { type: 'button', class: 'lb-btn', onclick: carregarLista, text: 'Tentar de novo' })
        ));
        dom.rodape.textContent = '';
        return;
    }
    estado.unidades = unidades.value.sort((a, b) => identificacao(a).localeCompare(identificacao(b)) || a.numeroSerie.localeCompare(b.numeroSerie));
    atualizarFaixa(contagem.status === 'fulfilled' ? contagem.value : null);
    atualizarFiltroTipo();
    renderizarLista();
}

// ===== Painel do modelo =====

function campo(rotuloCampo, valor) {
    return el('div', {}, el('dt', { text: rotuloCampo }), el('dd', {}, valor));
}

function secao(titulo, ...conteudo) {
    return el('section', { class: 'lb-sec' }, el('h3', { text: titulo }), ...conteudo);
}

function tabela(cabecalhos, linhas) {
    return el('div', { class: 'lb-tablebox' }, el('div', { class: 'lb-tablescroll' }, el('table', { class: 'lb-table' },
        el('thead', {}, el('tr', {}, cabecalhos.map(c => el('th', { scope: 'col', class: c.classe, text: c.texto })))),
        el('tbody', {}, linhas)
    )));
}

function erroNaAba(container, erro) {
    container.replaceChildren(el('p', { class: 'lb-aviso err', role: 'alert' }, icone('alert'), el('span', { text: erro.message })));
}

function mostrarDados() {
    const { modelo } = estado.painel;
    const secoes = [];
    if (modelo.status === 'INATIVO') {
        secoes.push(el('p', { class: 'lb-aviso' }, icone('alert'), el('span', { text: 'Modelo inativo: não recebe novas unidades e não aparece para novos pedidos. As unidades continuam no inventário.' })));
    }
    secoes.push(
        secao('Identificação', el('dl', { class: 'lb-dl' },
            campo('Nome', valorOu(modelo.nome)),
            campo('Modelo', valorOu(modelo.modelo)),
            campo('Fabricante', valorOu(modelo.fabricante)),
            campo('Tipo', valorOu(modelo.tipo)),
            campo('Status do modelo', pontoStatus('statusEquipamento', modelo.status)),
            campo('Unidades', valorOu(modelo.totalUnidades))
        )),
        secao('Fornecedor', el('dl', { class: 'lb-dl' }, campo('Fornecedor', valorOu(modelo.nomeFornecedor)))),
        secao('Descrição', modelo.descricao ? el('p', { class: 'lb-quote', text: modelo.descricao }) : valorOu(null, 'Sem descrição')),
        secao('Registro', el('dl', { class: 'lb-dl' },
            campo('Cadastrado em', valorOu(formatarDataHora(modelo.dataCriacao))),
            campo('Cadastrado por', valorOu(modelo.criadoPor, 'Não registrado')),
            campo('Atualizado em', valorOu(modelo.dataAtualizacao !== modelo.dataCriacao ? formatarDataHora(modelo.dataAtualizacao) : null, 'Nunca')),
            campo('Atualizado por', valorOu(modelo.dataAtualizacao !== modelo.dataCriacao ? modelo.atualizadoPor : null, 'Ninguém'))
        ))
    );
    dom.secoes.dados.replaceChildren(...secoes);
}

function mostrarUnidades() {
    const { unidades, idUnidade } = estado.painel;
    if (!unidades.length) {
        dom.secoes.unidades.replaceChildren(estadoVazio({ icone: 'box', titulo: 'Nenhuma unidade neste modelo' }));
        return;
    }
    const cabecalhos = [{ texto: 'Série' }, { texto: 'Localização' }, { texto: 'Aquisição' }, { texto: 'Status' }];
    if (PODE_ESCREVER) cabecalhos.push({ texto: '', classe: 'acoes' });
    dom.secoes.unidades.replaceChildren(tabela(cabecalhos, unidades.map(u => el('tr', { class: u.id === idUnidade ? 'atual' : null },
        el('td', { class: 'mono nowrap', text: u.numeroSerie }),
        el('td', {}, valorOu(u.nomeLocalizacao, 'Sem localização')),
        el('td', { class: 'nowrap' }, valorOu(formatarData(u.dataAquisicao), 'Não informada')),
        el('td', {}, pontoStatus('statusUnidade', u.status)),
        PODE_ESCREVER ? el('td', { class: 'acoes' }, el('button', { type: 'button', class: 'lb-iconbtn', 'aria-label': `Editar unidade ${u.numeroSerie}`, onclick: () => editarUnidade(u.id) }, icone('edit'))) : null
    ))));
}

async function mostrarManutencoes() {
    const { unidades } = estado.painel;
    const series = new Set(unidades.map(u => u.numeroSerie));
    dom.secoes.manutencoes.replaceChildren(carregando());
    try {
        const chamados = (await api.get('/api/manutencoes?filtro=total'))
            .filter(m => series.has(m.numeroSerie))
            .sort((a, b) => (b.dataInicio ?? '').localeCompare(a.dataInicio ?? ''));
        definirContador('manutencoes', chamados.length);
        if (!chamados.length) {
            dom.secoes.manutencoes.replaceChildren(estadoVazio({ icone: 'wrench', titulo: 'Nenhum chamado de manutenção', texto: 'Os chamados das unidades deste modelo aparecem aqui.' }));
            return;
        }
        dom.secoes.manutencoes.replaceChildren(tabela(
            [{ texto: 'Chamado' }, { texto: 'Unidade' }, { texto: 'Tipo' }, { texto: 'Prioridade' }, { texto: 'Status' }, { texto: 'Início' }],
            chamados.map(m => el('tr', {},
                el('td', { class: 'mono nowrap', text: `#${m.id}` }),
                el('td', { class: 'mono nowrap', text: m.numeroSerie }),
                el('td', { text: rotulo('tipoManutencao', m.tipo) }),
                el('td', {}, chipPrioridade(m.prioridade)),
                el('td', {}, pontoStatus('statusManutencao', m.status)),
                el('td', { class: 'nowrap' }, valorOu(formatarData(m.dataInicio)))
            ))
        ));
    } catch (erro) {
        erroNaAba(dom.secoes.manutencoes, erro);
    }
}

async function mostrarPedidos() {
    dom.secoes.pedidos.replaceChildren(carregando());
    try {
        const relatorio = await api.get(`/api/relatorios/equipamentos/${estado.painel.idEquipamento}`);
        definirContador('pedidos', relatorio.pedidos.length);
        if (!relatorio.pedidos.length) {
            dom.secoes.pedidos.replaceChildren(estadoVazio({ icone: 'inbox', titulo: 'Nenhum pedido cita este modelo' }));
            return;
        }
        dom.secoes.pedidos.replaceChildren(tabela(
            [{ texto: 'Pedido' }, { texto: 'Solicitante' }, { texto: 'Prioridade' }, { texto: 'Status' }, { texto: 'Data' }],
            relatorio.pedidos.map(p => el('tr', {},
                el('td', { class: 'nowrap' }, el('a', { href: `/pedidos?id=${p.id}`, class: 'mono', text: `#${p.id}` })),
                el('td', {}, valorOu(p.nomeSolicitante)),
                el('td', {}, chipPrioridade(p.prioridade)),
                el('td', {}, pontoStatus('statusPedido', p.status)),
                el('td', { class: 'nowrap' }, valorOu(formatarData(p.dataPedido)))
            ))
        ));
    } catch (erro) {
        erroNaAba(dom.secoes.pedidos, erro);
    }
}

const MOSTRAR_ABA = { dados: mostrarDados, unidades: mostrarUnidades, manutencoes: mostrarManutencoes, pedidos: mostrarPedidos };
const ROTULO_ABA = { dados: 'Dados', unidades: 'Unidades', manutencoes: 'Manutenções', pedidos: 'Pedidos' };

function definirContador(aba, n) {
    dom.painelAbas.querySelector(`[data-aba="${aba}"]`).textContent = `${ROTULO_ABA[aba]} (${n})`;
}

function abaDoPainel() {
    return dom.painelAbas.querySelector('[aria-selected="true"]')?.dataset.aba ?? 'dados';
}

function selecionarAba(aba, focar = false) {
    dom.painelAbas.querySelectorAll('[role="tab"]').forEach(botao => {
        const ativa = botao.dataset.aba === aba;
        botao.setAttribute('aria-selected', String(ativa));
        botao.tabIndex = ativa ? 0 : -1;
        if (ativa && focar) botao.focus();
    });
    ABAS_DO_PAINEL.forEach(chave => { dom.secoes[chave].hidden = chave !== aba; });
    if (estado.painel && !estado.painel.carregadas.has(aba)) {
        estado.painel.carregadas.add(aba);
        MOSTRAR_ABA[aba]();
    }
}

function botoesDoPainel() {
    const { modelo, unidade } = estado.painel;
    const botoes = [];
    if (EH_GERENTE) botoes.push(el('a', { class: 'lb-btn', href: `/relatorios?id=${modelo.id}` }, icone('chart'), 'Ver relatório'));
    if (PODE_ESCREVER && modelo.status === 'ATIVO') {
        botoes.push(el('button', {
            type: 'button', class: 'lb-btn',
            onclick: () => inativarModelo({ id: modelo.id, nome: identificacao(modelo), totalUnidades: modelo.totalUnidades })
        }, icone('ban'), 'Inativar'));
        botoes.push(el('button', { type: 'button', class: 'lb-btn', onclick: () => formDisparo.abrir(modelo, unidade.idLocalizacao) }, icone('plus'), 'Adicionar unidades'));
    }
    if (PODE_ESCREVER) {
        botoes.push(el('button', { type: 'button', class: 'lb-btn lb-btn--primary', onclick: () => formModelo.abrirEdicao(modelo, unidade.idLocalizacao, tiposExistentes()) }, icone('edit'), 'Editar modelo'));
    }
    return botoes;
}

async function abrirPainel(idUnidade, aba = 'dados') {
    dom.painelTitulo.textContent = 'Carregando…';
    dom.painelSub.textContent = '';
    dom.painelChips.replaceChildren();
    ABAS_DO_PAINEL.forEach(chave => dom.secoes[chave].replaceChildren());
    dom.secoes.dados.replaceChildren(carregando());
    dom.painelAcoes.hidden = true;
    selecionarAba('dados');
    abrirDialogo(dom.painel);
    try {
        const unidade = await api.get(`/api/unidades/${idUnidade}`);
        const [modelo, unidades] = await Promise.all([
            api.get(`/api/equipamentos/${unidade.idEquipamento}`),
            api.get(`/api/equipamentos/${unidade.idEquipamento}/unidades`)
        ]);
        estado.painel = { idUnidade, idEquipamento: modelo.id, unidade, modelo, unidades, carregadas: new Set() };

        dom.painelTitulo.textContent = identificacao(modelo);
        dom.painelSub.textContent = [modelo.fabricante, modelo.tipo].filter(Boolean).join(' · ') || 'Fabricante e tipo não informados';
        dom.painelChips.replaceChildren(
            pontoStatus('statusEquipamento', modelo.status),
            el('span', { class: 'lb-tag' }, icone('cpu'), plural(modelo.totalUnidades, 'unidade', 'unidades')),
            el('span', { class: 'lb-tag' }, 'aberto pela ', el('span', { class: 'mono', text: unidade.numeroSerie }))
        );
        ABAS_DO_PAINEL.forEach(chave => { dom.painelAbas.querySelector(`[data-aba="${chave}"]`).textContent = ROTULO_ABA[chave]; });
        definirContador('unidades', unidades.length);
        const botoes = botoesDoPainel();
        dom.painelAcoes.replaceChildren(...botoes);
        dom.painelAcoes.hidden = !botoes.length;
        selecionarAba(aba);
    } catch (erro) {
        estado.painel = null;
        dom.painelTitulo.textContent = 'Equipamento';
        erroNaAba(dom.secoes.dados, erro);
    }
}

async function editarUnidade(idUnidade) {
    try {
        await formUnidade.abrir(await api.get(`/api/unidades/${idUnidade}`));
    } catch (erro) {
        avisar(erro.message, 'erro');
    }
}

// Inativa o MODELO (todas as unidades dele): chamado pelo botão da linha e pelo rodapé do painel
async function inativarModelo({ id, nome, totalUnidades }) {
    const ok = await confirmar({
        titulo: `Inativar ${nome}?`,
        texto: `Vale para o modelo inteiro. ${totalUnidades === 1 ? 'A unidade continua' : `As ${totalUnidades} unidades continuam`} no inventário, mas o modelo deixa de receber unidades novas e some da escolha de equipamento nos pedidos. Não há como reativar pela tela.`,
        botao: 'Inativar modelo',
        perigo: true
    });
    if (!ok) return;
    try {
        await api.patch(`/api/equipamentos/${id}/inativar`);
        avisar(`${nome} inativado.`);
        await carregarLista();
        if (estado.painel?.idEquipamento === id && dom.painel.open) abrirPainel(estado.painel.idUnidade);
    } catch (erro) {
        avisar(erro.message, 'erro');
    }
}

// Abas do painel: clique e setas (padrão de tablist)
dom.painelAbas.addEventListener('click', evento => {
    const botao = evento.target.closest('[role="tab"]');
    if (botao) selecionarAba(botao.dataset.aba);
});
dom.painelAbas.addEventListener('keydown', evento => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(evento.key)) return;
    const visiveis = [...dom.painelAbas.querySelectorAll('[role="tab"]')].filter(b => !b.hidden);
    const atual = visiveis.findIndex(b => b.getAttribute('aria-selected') === 'true');
    const proxima = { ArrowLeft: atual - 1, ArrowRight: atual + 1, Home: 0, End: visiveis.length - 1 }[evento.key];
    const alvo = visiveis[(proxima + visiveis.length) % visiveis.length];
    evento.preventDefault();
    selecionarAba(alvo.dataset.aba, true);
});

// ===== Início =====

configurarAbas(dom.abas, renderizarLista);
configurarBusca(dom.busca, termo => { estado.termo = termo; renderizarLista(); });
dom.filtroTipo.addEventListener('change', renderizarLista);
dom.novo.addEventListener('click', () => formModelo.abrirNovo(tiposExistentes()));
pintarIcones(dom.painel);
dom.tbody.replaceChildren(el('tr', {}, el('td', { colspan: 7 }, carregando())));
carregarLista().then(() => {
    const parametros = new URLSearchParams(window.location.search);
    dom.abas.querySelector(`button[data-filtro="${parametros.get('status')}"]`)?.click();
    const unidade = Number(parametros.get('unidade'));
    if (unidade) abrirPainel(unidade);
    if (parametros.toString()) history.replaceState(null, '', window.location.pathname);
});
