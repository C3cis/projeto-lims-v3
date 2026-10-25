// Funcionários: GET /api/usuarios (tabela), /api/usuarios/contagem (faixa) e /api/perfis (nível de cada perfil,
// para o selo e para o select do formulário). Detalhe: GET /api/usuarios/{id} + /api/perfis/{id}/limitacoes.
// Escritas só do Gerente (o backend devolve 403 para os outros):
//   POST /api/usuarios, PUT /api/usuarios/{id} (senha vazia = mantém), PATCH /{id}/status, DELETE /{id}.
// A própria conta não oferece mudar status nem excluir: o backend deixaria o Gerente se trancar do lado de fora.
import { api } from '../api.js';
import { icone, pintarIcones } from '../icons.js';
import { sessao } from '../sessao.js';
import { el } from '../utils/dom.js';
import { valorOu, iniciais, normalizar } from '../utils/texto.js';
import { formatarDataHora } from '../utils/datas.js';
import { rotulo } from '../utils/rotulos.js';
import { pontoStatus } from '../componentes/chips.js';
import { estadoVazio, linhaUnica, carregando } from '../componentes/estados.js';
import { abrirDialogo, fecharDialogo, confirmar } from '../componentes/dialogos.js';
import { configurarAbas, atualizarContadores, abaAtiva, configurarBusca } from '../componentes/barra-ferramentas.js';
import { marcarErro, limparErros } from '../componentes/formularios.js';
import { avisar } from '../componentes/avisos.js';

const EH_GERENTE = sessao.isGerente();
const ID_LOGADO = sessao.obter()?.id;
const ICONE_DO_NIVEL = { GERENTE: 'shield', TECNICO: 'wrench', OPERADOR: 'cpu', SOLICITANTE: 'inbox' };

const dom = {
    tbody: document.getElementById('tbody'),
    rodape: document.getElementById('rodape-lista'),
    abas: document.getElementById('abas'),
    busca: document.getElementById('busca'),
    filtroPerfil: document.getElementById('filtro-perfil'),
    novo: document.getElementById('btn-novo'),
    painel: document.getElementById('painel'),
    painelAvatar: document.getElementById('painel-avatar'),
    painelTitulo: document.getElementById('painel-titulo'),
    painelEmail: document.getElementById('painel-email'),
    painelChips: document.getElementById('painel-chips'),
    painelCorpo: document.getElementById('painel-corpo'),
    painelAcoes: document.getElementById('painel-acoes'),
    modal: document.getElementById('modal-funcionario'),
    form: document.getElementById('form-funcionario'),
    formTitulo: document.getElementById('form-titulo'),
    formSub: document.getElementById('form-sub'),
    formErro: document.getElementById('form-erro'),
    formMeta: document.getElementById('form-meta'),
    rotuloSenha: document.getElementById('rotulo-senha'),
    ajudaSenha: document.getElementById('f-senha-ajuda'),
    ajudaPerfil: document.getElementById('f-perfil-ajuda'),
    confirmacao: document.getElementById('f-confirmacao'),
    salvar: document.getElementById('btn-salvar')
};

const estado = { usuarios: [], perfis: [], termo: '', idEmEdicao: null, idAberto: null };

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const ehVoce = id => id === ID_LOGADO;
const nivelDoPerfil = nomePerfil => estado.perfis.find(p => p.nomePerfil === nomePerfil)?.nivelAcesso;

function seloPerfil(nomePerfil, nivel = nivelDoPerfil(nomePerfil)) {
    if (!nomePerfil) return valorOu(null, 'Sem perfil');
    return el('span', { class: `lb-role${nivel === 'GERENTE' ? ' lb-role--gerente' : ''}` }, icone(ICONE_DO_NIVEL[nivel] ?? 'user'), nomePerfil);
}

// ===== Faixa e lista =====

async function atualizarFaixa() {
    try {
        const c = await api.get('/api/usuarios/contagem');
        document.getElementById('n-total').textContent = c.total;
        document.getElementById('n-ativos').textContent = c.ativos;
        document.getElementById('n-ferias').textContent = c.ferias;
        document.getElementById('n-inativos').textContent = c.inativos;
        document.getElementById('n-ferias').classList.toggle('warn', c.ferias > 0);
        document.getElementById('i-ferias').classList.toggle('warn', c.ferias > 0);
    } catch (erro) {
        ['n-total', 'n-ativos', 'n-ferias', 'n-inativos'].forEach(id => { document.getElementById(id).textContent = '–'; });
        console.warn('Contagem de usuários não carregou:', erro.message);
    }
}

function atualizarFiltroPerfil() {
    const escolhido = dom.filtroPerfil.value;
    const nomes = [...new Set(estado.usuarios.map(u => u.nomePerfil).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    dom.filtroPerfil.replaceChildren(el('option', { value: '', text: 'Todos os perfis' }), ...nomes.map(n => el('option', { value: n, text: n })));
    dom.filtroPerfil.value = nomes.includes(escolhido) ? escolhido : '';
}

function linhaUsuario(u) {
    const acoes = [el('button', { type: 'button', class: 'lb-iconbtn', 'aria-label': `Ver ${u.nome}`, title: 'Ver', onclick: () => abrirDetalhe(u.id) }, icone('eye'))];
    if (EH_GERENTE) {
        acoes.push(el('button', { type: 'button', class: 'lb-iconbtn', 'aria-label': `Editar ${u.nome}`, title: 'Editar', onclick: () => editar(u.id) }, icone('edit')));
        if (!ehVoce(u.id)) {
            acoes.push(u.status === 'INATIVO'
                ? el('button', { type: 'button', class: 'lb-iconbtn', 'aria-label': `Reativar ${u.nome}`, title: 'Reativar acesso', onclick: () => mudarStatus(u, 'ATIVO') }, icone('check'))
                : el('button', { type: 'button', class: 'lb-iconbtn danger', 'aria-label': `Inativar ${u.nome}`, title: 'Inativar acesso', onclick: () => mudarStatus(u, 'INATIVO') }, icone('ban')));
        }
    }
    const avatar = el('span', { class: `lb-avatar${u.status === 'INATIVO' ? ' lb-avatar--off' : ''}`, 'aria-hidden': 'true', text: iniciais(u.nome) });
    return el('tr', {},
        el('td', { class: 'largo' }, el('span', { class: 'lb-pessoa lb-pessoa--lista' }, avatar,
            el('span', {}, el('b', {}, u.nome, ehVoce(u.id) ? el('span', { class: 'muted', text: ' (você)' }) : null), el('small', { text: u.email })))),
        el('td', {}, seloPerfil(u.nomePerfil)),
        el('td', {}, pontoStatus('statusUsuario', u.status)),
        el('td', { class: 'acoes' }, acoes)
    );
}

function renderizarLista() {
    const aba = abaAtiva(dom.abas);
    const perfil = dom.filtroPerfil.value;
    const visiveis = estado.usuarios
        .filter(u => aba === 'TODOS' || u.status === aba)
        .filter(u => !perfil || u.nomePerfil === perfil)
        .filter(u => !estado.termo || normalizar(`${u.nome} ${u.email}`).includes(estado.termo));

    const contagens = { TODOS: estado.usuarios.length };
    estado.usuarios.forEach(u => { contagens[u.status] = (contagens[u.status] ?? 0) + 1; });
    atualizarContadores(dom.abas, contagens);

    if (!visiveis.length) {
        linhaUnica(dom.tbody, estadoVazio({ icone: 'search', titulo: 'Nenhum funcionário encontrado', texto: 'Mude a aba, o perfil ou a busca.' }));
    } else {
        dom.tbody.replaceChildren(...visiveis.map(linhaUsuario));
    }
    dom.rodape.textContent = visiveis.length === estado.usuarios.length
        ? plural(estado.usuarios.length, 'funcionário', 'funcionários')
        : `${visiveis.length} de ${plural(estado.usuarios.length, 'funcionário', 'funcionários')}`;
}

async function carregarLista() {
    atualizarFaixa();
    try {
        const [usuarios, perfis] = await Promise.all([api.get('/api/usuarios'), api.get('/api/perfis')]);
        estado.usuarios = usuarios.sort((a, b) => a.nome.localeCompare(b.nome));
        estado.perfis = perfis;
        atualizarFiltroPerfil();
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

// Botões de status conforme o status atual (nunca para a própria conta)
function botoesDeStatus(u) {
    if (!EH_GERENTE || ehVoce(u.id)) return [];
    const botao = (texto, iconeNome, status, perigo = false) =>
        el('button', { type: 'button', class: perigo ? 'lb-btn lb-btn--danger' : 'lb-btn', onclick: () => mudarStatus(u, status) }, icone(iconeNome), texto);
    if (u.status === 'ATIVO') return [botao('Marcar férias', 'calendar', 'FERIAS'), botao('Inativar', 'ban', 'INATIVO')];
    if (u.status === 'FERIAS') return [botao('Voltar ao ativo', 'check', 'ATIVO'), botao('Inativar', 'ban', 'INATIVO')];
    return [botao('Reativar', 'check', 'ATIVO')];
}

async function mostrarDetalhe(u) {
    estado.idAberto = u.id;
    dom.painelAvatar.textContent = iniciais(u.nome);
    dom.painelAvatar.classList.toggle('lb-avatar--off', u.status === 'INATIVO');
    dom.painelTitulo.textContent = u.nome + (ehVoce(u.id) ? ' (você)' : '');
    dom.painelEmail.textContent = u.email;
    dom.painelChips.replaceChildren(pontoStatus('statusUsuario', u.status), seloPerfil(u.nomePerfil, u.nivelAcesso));

    const limitacoes = el('div', {}, carregando());
    dom.painelCorpo.replaceChildren(
        secao('Acesso', el('dl', { class: 'lb-dl' },
            campo('Perfil', valorOu(u.nomePerfil)),
            campo('Nível de acesso', valorOu(u.nivelAcesso ? rotulo('nivelAcesso', u.nivelAcesso) : null)),
            campo('Status', pontoStatus('statusUsuario', u.status)),
            campo('E-mail', valorOu(u.email))
        )),
        secao('Sobre o perfil', u.descricaoPerfil ? el('p', { class: 'lb-quote', text: u.descricaoPerfil }) : valorOu(null, 'Perfil sem descrição')),
        secao('O que este nível faz', limitacoes),
        secao('Registro', el('dl', { class: 'lb-dl' },
            campo('Cadastrado em', valorOu(formatarDataHora(u.dataCriacao))),
            campo('Atualizado em', valorOu(u.dataAtualizacao && u.dataAtualizacao !== u.dataCriacao ? formatarDataHora(u.dataAtualizacao) : null, 'Nunca'))
        ))
    );

    const botoes = [];
    if (EH_GERENTE && !ehVoce(u.id)) botoes.push(el('button', { type: 'button', class: 'lb-btn', onclick: () => excluir(u) }, icone('trash'), 'Excluir'));
    botoes.push(...botoesDeStatus(u));
    if (EH_GERENTE) botoes.push(el('button', { type: 'button', class: 'lb-btn lb-btn--primary', onclick: () => abrirEdicao(u) }, icone('edit'), 'Editar'));
    dom.painelAcoes.replaceChildren(...botoes);
    dom.painelAcoes.hidden = !botoes.length;
    abrirDialogo(dom.painel);

    try {
        const resposta = await api.get(`/api/perfis/${u.idPerfil}/limitacoes`);
        limitacoes.replaceChildren(resposta.limitacoes.length
            ? el('ul', { class: 'lb-lista-simples' }, resposta.limitacoes.map(item => el('li', { text: item })))
            : valorOu(null, 'Nenhuma permissão registrada para este nível'));
    } catch (erro) {
        limitacoes.replaceChildren(valorOu(null, `Não carregou: ${erro.message}`));
    }
}

async function abrirDetalhe(id) {
    dom.painelTitulo.textContent = 'Carregando…';
    dom.painelEmail.textContent = '';
    dom.painelChips.replaceChildren();
    dom.painelCorpo.replaceChildren(carregando());
    dom.painelAcoes.hidden = true;
    abrirDialogo(dom.painel);
    try {
        await mostrarDetalhe(await api.get(`/api/usuarios/${id}`));
    } catch (erro) {
        fecharDialogo(dom.painel);
        avisar(erro.message, 'erro');
    }
}

// ===== Status e exclusão =====

const TEXTO_STATUS = {
    ATIVO: { titulo: 'Reativar o acesso', texto: 'volta a entrar no sistema com o perfil atual.', botao: 'Reativar', aviso: 'está com acesso ativo', perigo: false },
    FERIAS: { titulo: 'Marcar férias', texto: 'fica sem entrar no sistema até voltar ao ativo.', botao: 'Marcar férias', aviso: 'está de férias', perigo: false },
    INATIVO: { titulo: 'Inativar o acesso', texto: 'deixa de entrar no sistema. Os registros feitos por essa pessoa continuam com o nome dela.', botao: 'Inativar', aviso: 'foi inativado', perigo: true }
};

async function mudarStatus(u, status) {
    const t = TEXTO_STATUS[status];
    const ok = await confirmar({ titulo: `${t.titulo} de ${u.nome}?`, texto: `${u.nome} ${t.texto}`, botao: t.botao, perigo: t.perigo });
    if (!ok) return;
    try {
        const atualizado = await api.patch(`/api/usuarios/${u.id}/status`, { status });
        avisar(`${atualizado.nome} ${t.aviso}.`);
        await carregarLista();
        if (dom.painel.open && estado.idAberto === u.id) mostrarDetalhe(atualizado);
    } catch (erro) {
        avisar(erro.message, 'erro');
    }
}

async function excluir(u) {
    const ok = await confirmar({
        titulo: `Excluir ${u.nome}?`,
        texto: 'Não tem volta. Os registros que essa pessoa fez passam a mostrar "Edição por Ex-Funcionário". Para só tirar o acesso, use Inativar.',
        botao: 'Excluir funcionário',
        perigo: true
    });
    if (!ok) return;
    try {
        await api.excluir(`/api/usuarios/${u.id}`);
        avisar(`${u.nome} foi excluído.`);
        fecharDialogo(dom.painel);
        carregarLista();
    } catch (erro) {
        avisar(erro.message, 'erro');
    }
}

// ===== Formulário =====

function descreverPerfil() {
    const perfil = estado.perfis.find(p => String(p.id) === dom.form.elements.idPerfil.value);
    const texto = perfil ? `Nível ${rotulo('nivelAcesso', perfil.nivelAcesso)}${perfil.descricao ? `: ${perfil.descricao}` : ''}` : '';
    dom.ajudaPerfil.dataset.padrao = texto;
    dom.ajudaPerfil.textContent = texto;
}

function preencherPerfis(selecionado) {
    const select = dom.form.elements.idPerfil;
    select.replaceChildren(
        el('option', { value: '', text: 'Selecione' }),
        ...[...estado.perfis].sort((a, b) => a.nomePerfil.localeCompare(b.nomePerfil))
            .map(p => el('option', { value: p.id, text: `${p.nomePerfil} (${rotulo('nivelAcesso', p.nivelAcesso)})` }))
    );
    select.value = selecionado ?? '';
    descreverPerfil();
}

function prepararFormulario({ titulo, sub, botao, edicao }) {
    dom.form.reset();
    limparErros(dom.form);
    dom.formErro.hidden = true;
    dom.formTitulo.textContent = titulo;
    dom.formSub.textContent = sub;
    dom.salvar.textContent = botao;
    dom.rotuloSenha.replaceChildren(...(edicao
        ? ['Nova senha']
        : ['Senha', el('span', { class: 'obrig', 'aria-hidden': 'true', text: ' *' })]));
    const ajuda = edicao ? 'Deixe em branco para manter a senha atual. Mínimo de 8 caracteres.' : 'Mínimo de 8 caracteres.';
    dom.ajudaSenha.dataset.padrao = ajuda;
    dom.ajudaSenha.textContent = ajuda;
    dom.form.querySelectorAll('[data-ver-senha]').forEach(b => {
        document.getElementById(b.dataset.verSenha).type = 'password';
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', 'Mostrar senha');
    });
}

function abrirNovo() {
    estado.idEmEdicao = null;
    dom.formMeta.textContent = '';
    prepararFormulario({ titulo: 'Novo funcionário', sub: 'O acesso nasce ativo, com o perfil escolhido.', botao: 'Cadastrar funcionário', edicao: false });
    preencherPerfis(null);
    abrirDialogo(dom.modal);
    dom.form.elements.nome.focus();
}

function abrirEdicao(u) {
    estado.idEmEdicao = u.id;
    dom.formMeta.textContent = `Status: ${rotulo('statusUsuario', u.status)}`;
    prepararFormulario({ titulo: `Editar ${u.nome}`, sub: ehVoce(u.id) ? 'Esta é a sua conta: mudar o perfil muda o que você pode fazer.' : 'O status muda pelos botões do painel.', botao: 'Salvar alterações', edicao: true });
    dom.form.elements.nome.value = u.nome;
    dom.form.elements.email.value = u.email;
    preencherPerfis(u.idPerfil);
    abrirDialogo(dom.modal);
    dom.form.elements.nome.focus();
}

async function editar(id) {
    try {
        abrirEdicao(await api.get(`/api/usuarios/${id}`));
    } catch (erro) {
        avisar(erro.message, 'erro');
    }
}

function validar() {
    const f = dom.form.elements;
    if (!f.nome.value.trim()) marcarErro(f.nome, 'Informe o nome.');
    if (!f.email.value.trim()) marcarErro(f.email, 'Informe o e-mail.');
    else if (!f.email.validity.valid) marcarErro(f.email, 'Confira o e-mail.');
    if (!f.idPerfil.value) marcarErro(f.idPerfil, 'Escolha o perfil.');
    const senha = f.senha.value;
    if (!estado.idEmEdicao && !senha) marcarErro(f.senha, 'Defina uma senha.');
    else if (senha && senha.length < 8) marcarErro(f.senha, 'Mínimo de 8 caracteres.');
    else if (senha && senha !== dom.confirmacao.value) marcarErro(dom.confirmacao, 'As senhas não são iguais.');
    const primeiro = dom.form.querySelector('[aria-invalid="true"]');
    primeiro?.focus();
    return !primeiro;
}

dom.form.addEventListener('submit', async evento => {
    evento.preventDefault();
    limparErros(dom.form);
    dom.formErro.hidden = true;
    if (!validar()) return;
    const f = dom.form.elements;
    const corpo = { nome: f.nome.value.trim(), email: f.email.value.trim(), idPerfil: Number(f.idPerfil.value) };
    dom.salvar.disabled = true;
    try {
        const salvo = estado.idEmEdicao
            ? await api.put(`/api/usuarios/${estado.idEmEdicao}`, { ...corpo, senha: f.senha.value || null })
            : await api.post('/api/usuarios', { ...corpo, senha: f.senha.value });
        fecharDialogo(dom.modal);
        avisar(estado.idEmEdicao ? `${salvo.nome} atualizado.` : `${salvo.nome} cadastrado com acesso ativo.`);
        await carregarLista();
        mostrarDetalhe(salvo);
    } catch (erro) {
        dom.formErro.querySelector('span').textContent = erro.message;
        dom.formErro.hidden = false;
    } finally {
        dom.salvar.disabled = false;
    }
});

dom.form.elements.idPerfil.addEventListener('change', descreverPerfil);
dom.form.addEventListener('click', evento => {
    const botao = evento.target.closest('[data-ver-senha]');
    if (!botao) return;
    const campoSenha = document.getElementById(botao.dataset.verSenha);
    const mostrar = campoSenha.type === 'password';
    campoSenha.type = mostrar ? 'text' : 'password';
    botao.setAttribute('aria-pressed', String(mostrar));
    botao.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
});

// ===== Início =====

configurarAbas(dom.abas, renderizarLista);
configurarBusca(dom.busca, termo => { estado.termo = termo; renderizarLista(); });
dom.filtroPerfil.addEventListener('change', renderizarLista);
dom.novo.addEventListener('click', abrirNovo);
pintarIcones(dom.painel);
pintarIcones(dom.modal);
dom.tbody.replaceChildren(el('tr', {}, el('td', { colspan: 4 }, carregando())));
carregarLista();
