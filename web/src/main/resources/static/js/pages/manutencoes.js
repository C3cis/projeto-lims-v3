// Manutenções: chamados de manutenção das unidades.
//   Lista    GET /api/manutencoes?filtro=total|urgentes|proximos (regra dos filtros fica no backend);
//            abas por status, busca e tipo são no navegador. Faixa: GET /api/manutencoes/contagem.
//   Técnico  abrir (POST, a unidade vai para EM_MANUTENCAO), editar (PUT, qualquer status),
//            iniciar (ABERTA -> EM_ANDAMENTO) e cancelar (ABERTA/EM_ANDAMENTO).
//   Operador encerrar com notas técnicas (ABERTA/EM_ANDAMENTO -> CONCLUIDA; a unidade volta a DISPONIVEL).
// Gerente passa em tudo. Links aceitos: ?filtro=proximos|urgentes, ?id=N, ?acao=nova.
import { api } from '../api.js';
import { icone, pintarIcones } from '../icons.js';
import { sessao } from '../sessao.js';
import { el } from '../utils/dom.js';
import { valorOu, iniciais, normalizar } from '../utils/texto.js';
import { formatarData, formatarDataHora } from '../utils/datas.js';
import { rotulo } from '../utils/rotulos.js';
import { pontoStatus, chipPrioridade, seloPrazo } from '../componentes/chips.js';
import { estadoVazio, linhaUnica, carregando } from '../componentes/estados.js';
import { abrirDialogo, fecharDialogo, confirmar } from '../componentes/dialogos.js';
import { configurarAbas, atualizarContadores, abaAtiva, configurarBusca } from '../componentes/barra-ferramentas.js';
import { marcarErro, limparErros } from '../componentes/formularios.js';
import { avisar } from '../componentes/avisos.js';

const PODE_TECNICO = sessao.temNivel('TECNICO');
const PODE_OPERADOR = sessao.temNivel('OPERADOR');
const EM_ABERTO = ['ABERTA', 'EM_ANDAMENTO'];
const UNIDADE_ACEITA_CHAMADO = ['DISPONIVEL', 'EM_USO'];

const dom = {
    tbody: document.getElementById('tbody'),
    rodape: document.getElementById('rodape-lista'),
    abas: document.getElementById('abas'),
    busca: document.getElementById('busca'),
    filtroBackend: document.getElementById('filtro-backend'),
    filtroTipo: document.getElementById('filtro-tipo'),
    nova: document.getElementById('btn-nova'),
    painel: document.getElementById('painel'),
    painelSobre: document.getElementById('painel-sobre'),
    painelTitulo: document.getElementById('painel-titulo'),
    painelSerie: document.getElementById('painel-serie'),
    painelChips: document.getElementById('painel-chips'),
    painelCorpo: document.getElementById('painel-corpo'),
    painelAcoes: document.getElementById('painel-acoes'),
    modal: document.getElementById('modal-manutencao'),
    form: document.getElementById('form-manutencao'),
    formTitulo: document.getElementById('form-titulo'),
    formSub: document.getElementById('form-sub'),
    formErro: document.getElementById('form-erro'),
    formMeta: document.getElementById('form-meta'),
    campoUnidade: document.getElementById('campo-unidade'),
    campoUnidadeFixa: document.getElementById('campo-unidade-fixa'),
    unidadeFixa: document.getElementById('f-unidade-fixa'),
    campoPreventiva: document.getElementById('campo-preventiva'),
    salvar: document.getElementById('btn-salvar'),
    modalEncerrar: document.getElementById('modal-encerrar'),
    formEncerrar: document.getElementById('form-encerrar'),
    encerrarSub: document.getElementById('encerrar-sub'),
    encerrarErro: document.getElementById('encerrar-erro'),
    btnEncerrar: document.getElementById('btn-encerrar')
};

const estado = { chamados: [], termo: '', aberto: null, idEmEdicao: null, idEncerrando: null };

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function mostrarErro(aviso, mensagem) {
    aviso.querySelector('span').textContent = mensagem;
    aviso.hidden = false;
}

function pessoa(nome) {
    if (!nome) return valorOu(null, 'Sem responsável');
    return el('span', { class: 'lb-pessoa' }, el('span', { class: 'lb-avatar', 'aria-hidden': 'true', text: iniciais(nome) }), nome);
}

// ===== Faixa e lista =====

async function atualizarFaixa() {
    try {
        const c = await api.get('/api/manutencoes/contagem');
        document.getElementById('n-total').textContent = c.total;
        document.getElementById('n-urgentes').textContent = c.urgentes;
        document.getElementById('n-andamento').textContent = c.andamento;
        document.getElementById('n-proximos').textContent = c.proximos;
        document.getElementById('n-urgentes').classList.toggle('late', c.urgentes > 0);
        document.getElementById('i-urgentes').classList.toggle('bad', c.urgentes > 0);
        document.getElementById('n-proximos').classList.toggle('warn', c.proximos > 0);
        document.getElementById('i-proximos').classList.toggle('warn', c.proximos > 0);
    } catch (erro) {
        ['n-total', 'n-urgentes', 'n-andamento', 'n-proximos'].forEach(id => { document.getElementById(id).textContent = '–'; });
        console.warn('Contagem de manutenções não carregou:', erro.message);
    }
}

function linhaChamado(m) {
    const acoes = [el('button', { type: 'button', class: 'lb-iconbtn', 'aria-label': `Ver chamado ${m.id}`, title: 'Ver', onclick: () => abrirDetalhe(m.id) }, icone('eye'))];
    if (PODE_TECNICO) acoes.push(el('button', { type: 'button', class: 'lb-iconbtn', 'aria-label': `Editar chamado ${m.id}`, title: 'Editar', onclick: () => editar(m.id) }, icone('edit')));
    return el('tr', {},
        el('td', { class: 'mono nowrap', text: `#${m.id}` }),
        el('td', { class: 'largo' }, el('span', { class: 'principal', text: m.equipamento }), el('span', { class: 'sub mono', text: m.numeroSerie })),
        el('td', {}, el('span', { class: 'lb-type', text: rotulo('tipoManutencao', m.tipo) })),
        el('td', {}, pessoa(m.nomeResponsavel)),
        el('td', {}, chipPrioridade(m.prioridade)),
        el('td', {}, pontoStatus('statusManutencao', m.status)),
        el('td', { class: 'nowrap' }, valorOu(formatarData(m.dataInicio)), el('span', { class: 'sub', text: formatarDataHora(m.dataInicio)?.split(' · ')[1] ?? '' })),
        el('td', { class: 'nowrap' }, m.dataProximaPreventiva ? seloPrazo(m.dataProximaPreventiva) : valorOu(null, 'Não agendada')),
        el('td', { class: 'acoes' }, acoes)
    );
}

function renderizarLista() {
    const aba = abaAtiva(dom.abas);
    const tipo = dom.filtroTipo.value;
    const visiveis = estado.chamados
        .filter(m => aba === 'TODOS' || m.status === aba)
        .filter(m => !tipo || m.tipo === tipo)
        .filter(m => !estado.termo || normalizar(`${m.id} ${m.equipamento} ${m.numeroSerie} ${m.nomeResponsavel ?? ''}`).includes(estado.termo));

    const contagens = { TODOS: estado.chamados.length };
    estado.chamados.forEach(m => { contagens[m.status] = (contagens[m.status] ?? 0) + 1; });
    atualizarContadores(dom.abas, contagens);

    if (!estado.chamados.length) {
        const filtrado = dom.filtroBackend.value !== 'total';
        linhaUnica(dom.tbody, estadoVazio({
            icone: filtrado ? 'check' : 'wrench',
            titulo: filtrado ? 'Nada neste filtro' : 'Nenhum chamado registrado',
            texto: filtrado ? 'Escolha "Todos os chamados" para ver a lista completa.' : 'Abra um chamado quando um equipamento precisar de manutenção.',
            acao: !filtrado && PODE_TECNICO ? { rotulo: 'Nova manutenção', aoClicar: abrirNova } : undefined
        }));
    } else if (!visiveis.length) {
        linhaUnica(dom.tbody, estadoVazio({ icone: 'search', titulo: 'Nenhum chamado encontrado', texto: 'Mude a aba, o tipo ou a busca.' }));
    } else {
        dom.tbody.replaceChildren(...visiveis.map(linhaChamado));
    }
    dom.rodape.textContent = visiveis.length === estado.chamados.length
        ? plural(estado.chamados.length, 'chamado', 'chamados')
        : `${visiveis.length} de ${plural(estado.chamados.length, 'chamado', 'chamados')}`;
}

async function carregarLista() {
    atualizarFaixa();
    try {
        const lista = await api.get(`/api/manutencoes?filtro=${dom.filtroBackend.value}`);
        estado.chamados = lista.sort((a, b) => (b.dataInicio ?? '').localeCompare(a.dataInicio ?? '') || b.id - a.id);
        renderizarLista();
    } catch (erro) {
        linhaUnica(dom.tbody, el('div', { class: 'lb-empty' },
            el('p', { class: 'lb-aviso err', role: 'alert' }, icone('alert'), el('span', { text: erro.message })),
            el('button', { type: 'button', class: 'lb-btn', onclick: carregarLista, text: 'Tentar de novo' })
        ));
        dom.rodape.textContent = '';
    }
}

// ===== Detalhe =====

function campo(rotuloCampo, valor) {
    return el('div', {}, el('dt', { text: rotuloCampo }), el('dd', {}, valor));
}

function secao(titulo, ...conteudo) {
    return el('section', { class: 'lb-sec' }, el('h3', { text: titulo }), ...conteudo);
}

// O backend guarda abertura (dataInicio) e fim (dataFim); o início do atendimento não tem data própria
function historico(d) {
    const eventos = [el('li', {}, el('b', { text: `Chamado aberto${d.criadoPor ? ` por ${d.criadoPor}` : ''}` }), el('span', { text: formatarDataHora(d.dataInicio) ?? 'Data não informada' }))];
    if (d.status !== 'ABERTA' && d.status !== 'CANCELADA') {
        eventos.push(el('li', {}, el('b', { text: 'Atendimento iniciado' }), el('span', { text: 'Data não registrada' })));
    }
    if (d.status === 'CONCLUIDA') eventos.push(el('li', { class: 'ok' }, el('b', { text: 'Chamado encerrado' }), el('span', { text: formatarDataHora(d.dataFim) ?? 'Data não informada' })));
    if (d.status === 'CANCELADA') eventos.push(el('li', { class: 'neg' }, el('b', { text: 'Chamado cancelado' }), el('span', { text: formatarDataHora(d.dataFim) ?? 'Data não informada' })));
    return el('ul', { class: 'lb-timeline' }, eventos);
}

function botoesDoDetalhe(d) {
    const aberto = EM_ABERTO.includes(d.status);
    const podeEncerrar = PODE_OPERADOR && aberto;
    const botoes = [el('a', { class: 'lb-btn', href: `/equipamentos?unidade=${d.idUnidade}` }, icone('box'), 'Abrir equipamento')];
    if (PODE_TECNICO && aberto) botoes.push(el('button', { type: 'button', class: 'lb-btn', onclick: () => cancelar(d) }, icone('ban'), 'Cancelar chamado'));
    if (PODE_TECNICO) botoes.push(el('button', { type: 'button', class: 'lb-btn', onclick: () => abrirEdicao(d) }, icone('edit'), 'Editar'));
    if (PODE_TECNICO && d.status === 'ABERTA') {
        botoes.push(el('button', { type: 'button', class: podeEncerrar ? 'lb-btn' : 'lb-btn lb-btn--primary', onclick: () => iniciar(d) }, icone('clock'), 'Iniciar'));
    }
    if (podeEncerrar) botoes.push(el('button', { type: 'button', class: 'lb-btn lb-btn--primary', onclick: () => abrirEncerrar(d) }, icone('check'), 'Encerrar'));
    return botoes;
}

function mostrarDetalhe(d) {
    estado.aberto = d;
    dom.painelSobre.textContent = `MANUTENÇÃO ${rotulo('tipoManutencao', d.tipo).toUpperCase()} · #${d.id}`;
    dom.painelTitulo.textContent = d.equipamento;
    dom.painelSerie.textContent = d.numeroSerie;
    dom.painelChips.replaceChildren(pontoStatus('statusManutencao', d.status), chipPrioridade(d.prioridade));
    dom.painelCorpo.replaceChildren(
        secao('Detalhes', el('dl', { class: 'lb-dl' },
            campo('Responsável', pessoa(d.nomeResponsavel)),
            campo('Tipo', valorOu(rotulo('tipoManutencao', d.tipo))),
            campo('Aberto em', valorOu(formatarDataHora(d.dataInicio))),
            campo('Encerrado em', valorOu(formatarDataHora(d.dataFim), EM_ABERTO.includes(d.status) ? 'Em aberto' : 'Não informado')),
            campo('Próxima preventiva', d.dataProximaPreventiva
                ? el('span', {}, `${formatarData(d.dataProximaPreventiva)} `, seloPrazo(d.dataProximaPreventiva))
                : valorOu(null, 'Não agendada'))
        )),
        secao('Descrição', d.descricao ? el('p', { class: 'lb-quote', text: d.descricao }) : valorOu(null, 'Sem descrição')),
        secao('Notas técnicas', d.notasTecnicas ? el('p', { class: 'lb-quote', text: d.notasTecnicas }) : valorOu(null, 'Registradas ao encerrar o chamado')),
        secao('Histórico', historico(d)),
        secao('Registro', el('dl', { class: 'lb-dl' },
            campo('Criado por', valorOu(d.criadoPor, 'Não registrado')),
            campo('Última alteração', valorOu(d.dataAtualizacao ? `${formatarDataHora(d.dataAtualizacao)}${d.atualizadoPor ? ` · ${d.atualizadoPor}` : ''}` : null, 'Nunca'))
        ))
    );
    dom.painelAcoes.replaceChildren(...botoesDoDetalhe(d));
    abrirDialogo(dom.painel);
}

async function abrirDetalhe(id) {
    dom.painelSobre.textContent = `CHAMADO #${id}`;
    dom.painelTitulo.textContent = 'Carregando…';
    dom.painelSerie.textContent = '';
    dom.painelChips.replaceChildren();
    dom.painelCorpo.replaceChildren(carregando());
    dom.painelAcoes.replaceChildren();
    abrirDialogo(dom.painel);
    try {
        mostrarDetalhe(await api.get(`/api/manutencoes/${id}`));
    } catch (erro) {
        fecharDialogo(dom.painel);
        avisar(erro.message, 'erro');
    }
}

// Depois de qualquer escrita: atualiza lista, faixa e o painel (se estiver aberto)
function aposSalvar(detalhe, mensagem) {
    avisar(mensagem);
    carregarLista();
    mostrarDetalhe(detalhe);
}

// ===== Ações =====

async function iniciar(d) {
    try {
        aposSalvar(await api.patch(`/api/manutencoes/${d.id}/iniciar`), `Chamado #${d.id} em andamento.`);
    } catch (erro) {
        avisar(erro.message, 'erro');
    }
}

async function cancelar(d) {
    const ok = await confirmar({
        titulo: `Cancelar o chamado #${d.id}?`,
        texto: `${d.numeroSerie} · ${d.equipamento} volta para Disponível. O chamado fica no histórico como cancelado.`,
        botao: 'Cancelar chamado',
        perigo: true
    });
    if (!ok) return;
    try {
        aposSalvar(await api.patch(`/api/manutencoes/${d.id}/cancelar`), `Chamado #${d.id} cancelado.`);
    } catch (erro) {
        avisar(erro.message, 'erro');
    }
}

function abrirEncerrar(d) {
    estado.idEncerrando = d.id;
    dom.formEncerrar.reset();
    limparErros(dom.formEncerrar);
    dom.encerrarErro.hidden = true;
    dom.encerrarSub.textContent = `#${d.id} · ${d.numeroSerie} · ${d.equipamento}. A unidade volta para Disponível.`;
    abrirDialogo(dom.modalEncerrar);
    dom.formEncerrar.elements.notasTecnicas.focus();
}

dom.formEncerrar.addEventListener('submit', async evento => {
    evento.preventDefault();
    limparErros(dom.formEncerrar);
    dom.encerrarErro.hidden = true;
    const notas = dom.formEncerrar.elements.notasTecnicas;
    if (!notas.value.trim()) {
        marcarErro(notas, 'Descreva o que foi feito.');
        notas.focus();
        return;
    }
    dom.btnEncerrar.disabled = true;
    try {
        const detalhe = await api.patch(`/api/manutencoes/${estado.idEncerrando}/encerrar`, { notasTecnicas: notas.value.trim() });
        fecharDialogo(dom.modalEncerrar);
        aposSalvar(detalhe, `Chamado #${detalhe.id} encerrado.`);
    } catch (erro) {
        mostrarErro(dom.encerrarErro, erro.message);
    } finally {
        dom.btnEncerrar.disabled = false;
    }
});

// ===== Formulário (novo / editar) =====

async function carregarResponsaveis(selecionado, nomeAtual) {
    const usuarios = await api.get('/api/usuarios/select');
    const select = dom.form.elements.idUsuarioResponsavel;
    const opcoes = [el('option', { value: '', text: 'Selecione' }), ...usuarios.map(u => el('option', { value: u.id, text: u.nome }))];
    // Responsável atual que não está mais ATIVO: aparece marcado para a pessoa trocar (o backend recusa com 409)
    if (selecionado && !usuarios.some(u => u.id === selecionado)) {
        opcoes.push(el('option', { value: selecionado, text: `${nomeAtual ?? `Usuário #${selecionado}`} (sem acesso ativo)` }));
    }
    select.replaceChildren(...opcoes);
    select.value = selecionado ?? '';
}

async function carregarUnidades() {
    const unidades = (await api.get('/api/equipamentos')).filter(u => UNIDADE_ACEITA_CHAMADO.includes(u.status));
    const grupos = new Map();
    unidades.forEach(u => {
        const nome = [u.nome, u.modelo].filter(Boolean).join(' ');
        if (!grupos.has(nome)) grupos.set(nome, []);
        grupos.get(nome).push(u);
    });
    const select = dom.form.elements.idUnidade;
    select.replaceChildren(
        el('option', { value: '', text: unidades.length ? 'Selecione a unidade' : 'Nenhuma unidade disponível' }),
        ...[...grupos.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([nome, lista]) => el('optgroup', { label: nome },
            lista.sort((a, b) => a.numeroSerie.localeCompare(b.numeroSerie)).map(u => el('option', {
                value: u.idUnidade, text: `${u.numeroSerie} · ${u.nomeLocalizacao ?? 'sem localização'} · ${rotulo('statusUnidade', u.status)}`
            }))
        ))
    );
}

async function prepararFormulario({ titulo, sub, botao, edicao }) {
    dom.form.reset();
    limparErros(dom.form);
    dom.formErro.hidden = true;
    dom.formTitulo.textContent = titulo;
    dom.formSub.textContent = sub;
    dom.salvar.textContent = botao;
    dom.campoUnidade.hidden = edicao;
    dom.form.elements.idUnidade.disabled = edicao;
    dom.campoUnidadeFixa.hidden = !edicao;
    dom.campoPreventiva.hidden = !edicao;
    dom.form.elements.dataProximaPreventiva.disabled = !edicao;
    abrirDialogo(dom.modal);
}

async function abrirNova() {
    estado.idEmEdicao = null;
    dom.formMeta.textContent = '';
    await prepararFormulario({ titulo: 'Nova manutenção', sub: 'Abre o chamado agora e põe a unidade em manutenção.', botao: 'Abrir chamado', edicao: false });
    try {
        await Promise.all([carregarUnidades(), carregarResponsaveis(sessao.obter()?.id)]);
    } catch (erro) {
        mostrarErro(dom.formErro, `Não foi possível carregar as listas: ${erro.message}`);
    }
    dom.form.elements.idUnidade.focus();
}

async function abrirEdicao(d) {
    estado.idEmEdicao = d.id;
    dom.unidadeFixa.textContent = `${d.numeroSerie} · ${d.equipamento}`;
    dom.formMeta.textContent = `Status: ${rotulo('statusManutencao', d.status)}`;
    await prepararFormulario({ titulo: `Editar chamado #${d.id}`, sub: 'A unidade do chamado não muda; para outra unidade, abra um chamado novo.', botao: 'Salvar alterações', edicao: true });
    dom.form.elements.tipo.value = d.tipo;
    dom.form.elements.prioridade.value = d.prioridade;
    dom.form.elements.descricao.value = d.descricao ?? '';
    dom.form.elements.dataProximaPreventiva.value = d.dataProximaPreventiva ?? '';
    try {
        await carregarResponsaveis(d.idUsuarioResponsavel, d.nomeResponsavel);
    } catch (erro) {
        mostrarErro(dom.formErro, `Não foi possível carregar os responsáveis: ${erro.message}`);
    }
    dom.form.elements.idUsuarioResponsavel.focus();
}

async function editar(id) {
    try {
        await abrirEdicao(await api.get(`/api/manutencoes/${id}`));
    } catch (erro) {
        avisar(erro.message, 'erro');
    }
}

dom.form.addEventListener('submit', async evento => {
    evento.preventDefault();
    limparErros(dom.form);
    dom.formErro.hidden = true;
    const f = dom.form.elements;
    if (!estado.idEmEdicao && !f.idUnidade.value) marcarErro(f.idUnidade, 'Escolha a unidade.');
    if (!f.idUsuarioResponsavel.value) marcarErro(f.idUsuarioResponsavel, 'Escolha quem vai atender.');
    const primeiro = dom.form.querySelector('[aria-invalid="true"]');
    if (primeiro) {
        primeiro.focus();
        return;
    }

    const comum = {
        idUsuarioResponsavel: Number(f.idUsuarioResponsavel.value),
        tipo: f.tipo.value,
        prioridade: f.prioridade.value,
        descricao: f.descricao.value.trim() || null
    };
    dom.salvar.disabled = true;
    try {
        const detalhe = estado.idEmEdicao
            ? await api.put(`/api/manutencoes/${estado.idEmEdicao}`, { ...comum, dataProximaPreventiva: f.dataProximaPreventiva.value || null })
            : await api.post('/api/manutencoes', { ...comum, idUnidade: Number(f.idUnidade.value) });
        fecharDialogo(dom.modal);
        aposSalvar(detalhe, estado.idEmEdicao
            ? `Chamado #${detalhe.id} atualizado.`
            : `Chamado #${detalhe.id} aberto. ${detalhe.numeroSerie} está em manutenção.`);
    } catch (erro) {
        mostrarErro(dom.formErro, erro.message);
    } finally {
        dom.salvar.disabled = false;
    }
});

// ===== Início =====

function aplicarLinkRecebido() {
    const parametros = new URLSearchParams(window.location.search);
    const id = Number(parametros.get('id'));
    if (id) abrirDetalhe(id);
    else if (parametros.get('acao') === 'nova' && PODE_TECNICO) abrirNova();
    if (parametros.toString()) history.replaceState(null, '', window.location.pathname);
}

const filtroRecebido = new URLSearchParams(window.location.search).get('filtro');
if ([...dom.filtroBackend.options].some(o => o.value === filtroRecebido)) dom.filtroBackend.value = filtroRecebido;

configurarAbas(dom.abas, renderizarLista);
configurarBusca(dom.busca, termo => { estado.termo = termo; renderizarLista(); });
dom.filtroTipo.addEventListener('change', renderizarLista);
dom.filtroBackend.addEventListener('change', carregarLista);
dom.nova.addEventListener('click', abrirNova);
pintarIcones(dom.painel);
pintarIcones(dom.modal);
pintarIcones(dom.modalEncerrar);
dom.tbody.replaceChildren(el('tr', {}, el('td', { colspan: 9 }, carregando())));
carregarLista().then(aplicarLinkRecebido);
