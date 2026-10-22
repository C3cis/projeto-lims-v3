// Utilitários de interface usados por todas as telas: montar elementos sem innerHTML,
// rótulos dos enums do backend, chips de prioridade e status, datas, estados vazios,
// <dialog> (modal e painel lateral), abas com contador, busca e avisos (toast).
import { icone } from './icons.js';

export const NAO_INFORMADO = 'Não informado';

// ===== Montagem de elementos =====

// el('td', { class: 'nowrap', text: 'Olá' }) ou el('div', { class: 'x' }, filho1, 'texto', null)
// Texto sempre entra como textContent: dado da API nunca vira HTML.
export function el(tag, props = {}, ...filhos) {
    const elemento = document.createElement(tag);
    Object.entries(props).forEach(([chave, valor]) => {
        if (valor === undefined || valor === null || valor === false) return;
        if (chave === 'class') elemento.className = valor;
        else if (chave === 'text') elemento.textContent = valor;
        else if (chave === 'dataset') Object.assign(elemento.dataset, valor);
        else if (chave.startsWith('on') && typeof valor === 'function') elemento.addEventListener(chave.slice(2), valor);
        else elemento.setAttribute(chave, valor === true ? '' : valor);
    });
    filhos.flat().forEach(filho => {
        if (filho === undefined || filho === null || filho === false) return;
        elemento.append(filho instanceof Node ? filho : document.createTextNode(String(filho)));
    });
    return elemento;
}

function vazio(valor) {
    return valor === undefined || valor === null || String(valor).trim() === '';
}

// Valor ou um texto explicativo em cinza ("Não informado", "Nunca", "Sem projeto vinculado")
export function valorOu(valor, alternativa = NAO_INFORMADO) {
    return vazio(valor) ? el('span', { class: 'lb-vazio', text: alternativa }) : document.createTextNode(String(valor));
}

export function iniciais(nome) {
    if (vazio(nome)) return '?';
    const partes = nome.trim().split(/\s+/);
    const primeira = partes[0][0];
    const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
    return (primeira + ultima).toUpperCase();
}

// Minúsculas e sem acento, para busca: normalizar('Manutenção') === 'manutencao'
export function normalizar(texto) {
    return String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

// ===== Datas (o backend manda LocalDate "2026-10-21" e LocalDateTime "2026-10-21T14:30:05") =====
// Lidas à mão: new Date('2026-10-21') seria meia-noite UTC e mostraria o dia anterior no Brasil.

function partesData(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(iso ?? '');
    return m ? { ano: m[1], mes: m[2], dia: m[3], hora: m[4], minuto: m[5] } : null;
}

export function formatarData(iso) {
    const p = partesData(iso);
    return p ? `${p.dia}/${p.mes}/${p.ano}` : null;
}

export function formatarDataHora(iso) {
    const p = partesData(iso);
    if (!p) return null;
    return p.hora ? `${p.dia}/${p.mes}/${p.ano} · ${p.hora}:${p.minuto}` : `${p.dia}/${p.mes}/${p.ano}`;
}

// Data de hoje no formato do backend (LocalDate), no fuso do navegador
export function hojeIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Dias inteiros entre duas datas ISO (só a parte da data), positivo se 'ate' é depois de 'de'
export function diasEntre(de, ate) {
    const a = partesData(de);
    const b = partesData(ate);
    if (!a || !b) return null;
    return Math.round((Date.UTC(b.ano, b.mes - 1, b.dia) - Date.UTC(a.ano, a.mes - 1, a.dia)) / 86400000);
}

// "hoje", "ontem", "há 4 dias"
export function tempoDesde(iso) {
    const dias = diasEntre(iso, hojeIso());
    if (dias === null) return null;
    if (dias <= 0) return 'hoje';
    return dias === 1 ? 'ontem' : `há ${dias} dias`;
}

// Selo de prazo do design: vencida (vermelho), até 7 dias (âmbar), mais longe (cinza)
export function seloPrazo(isoData) {
    const dias = diasEntre(hojeIso(), isoData);
    if (dias === null) return valorOu(null, 'Sem data');
    let texto;
    let classe;
    if (dias < 0) {
        texto = dias === -1 ? 'Vencida ontem' : `Vencida há ${-dias} dias`;
        classe = 'late';
    } else if (dias <= 7) {
        texto = dias === 0 ? 'Hoje' : dias === 1 ? 'Amanhã' : `Em ${dias} dias`;
        classe = 'soon';
    } else {
        texto = `Em ${dias} dias`;
        classe = 'ok';
    }
    return el('span', { class: `lb-due lb-due--${classe}`, text: texto });
}

// "quarta-feira, 21 de outubro"
export function dataPorExtenso(data = new Date()) {
    return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(data);
}

// ===== Rótulos dos enums do backend =====

export const ROTULOS = {
    prioridade: { BAIXA: 'Baixa', MEDIA: 'Média', ALTA: 'Alta', URGENTE: 'Urgente' },
    nivelAcesso: { OPERADOR: 'Operador', TECNICO: 'Técnico', GERENTE: 'Gerente', SOLICITANTE: 'Solicitante' },
    statusUsuario: { ATIVO: 'Ativo', FERIAS: 'Férias', INATIVO: 'Inativo' },
    statusEquipamento: { ATIVO: 'Ativo', INATIVO: 'Inativo' },
    statusUnidade: { DISPONIVEL: 'Disponível', EM_USO: 'Em uso', EM_MANUTENCAO: 'Em manutenção', RECICLADA: 'Reciclada' },
    statusManutencao: { ABERTA: 'Aberta', EM_ANDAMENTO: 'Em andamento', CONCLUIDA: 'Concluída', CANCELADA: 'Cancelada' },
    tipoManutencao: { PREVENTIVA: 'Preventiva', CORRETIVA: 'Corretiva', PREDITIVA: 'Preditiva' },
    statusPedido: { PENDENTE: 'Pendente', APROVADO: 'Aprovado', REPROVADO: 'Reprovado', CONCLUIDO: 'Concluído' },
    tipoPedido: { EQUIPAMENTO: 'Equipamento', USO_GERAL: 'Uso geral' }
};

export function rotulo(dominio, valor) {
    return ROTULOS[dominio]?.[valor] ?? valor ?? NAO_INFORMADO;
}

// Cor do ponto de status (README do design): pendente âmbar, andamento azul, ok verde, off cinza; neg (reprovado) vermelho
const CLASSE_STATUS = {
    statusUsuario: { ATIVO: 'ok', FERIAS: 'pendente', INATIVO: 'off' },
    statusEquipamento: { ATIVO: 'ok', INATIVO: 'off' },
    statusUnidade: { DISPONIVEL: 'ok', EM_USO: 'ok', EM_MANUTENCAO: 'andamento', RECICLADA: 'off' },
    statusManutencao: { ABERTA: 'pendente', EM_ANDAMENTO: 'andamento', CONCLUIDA: 'ok', CANCELADA: 'off' },
    statusPedido: { PENDENTE: 'pendente', APROVADO: 'andamento', REPROVADO: 'neg', CONCLUIDO: 'ok' }
};

// pontoStatus('statusPedido', 'PENDENTE') -> <span class="lb-status lb-status--pendente">Pendente</span>
export function pontoStatus(dominio, valor) {
    const classe = CLASSE_STATUS[dominio]?.[valor] ?? 'off';
    return el('span', { class: `lb-status lb-status--${classe}`, text: rotulo(dominio, valor) });
}

// chipPrioridade('ALTA') -> <span class="lb-prio lb-prio--alta">Alta</span>
export function chipPrioridade(valor) {
    if (!valor) return valorOu(null);
    return el('span', { class: `lb-prio lb-prio--${valor.toLowerCase()}`, text: rotulo('prioridade', valor) });
}

// ===== Estados vazios =====

// estadoVazio({ icone: 'inbox', titulo: 'Nenhum pedido', texto: '...', acao: { rotulo: 'Novo pedido', aoClicar } })
export function estadoVazio({ icone: nomeIcone = 'inbox', titulo, texto, acao } = {}) {
    return el('div', { class: 'lb-empty' },
        el('span', { class: 'ic' }, icone(nomeIcone)),
        titulo && el('b', { text: titulo }),
        texto && el('span', { text: texto }),
        acao && el('button', { type: 'button', class: 'lb-btn', onclick: acao.aoClicar }, icone(acao.icone ?? 'plus'), acao.rotulo)
    );
}

// Troca o corpo da tabela por uma linha só, ocupando todas as colunas
export function linhaUnica(tbody, conteudo) {
    const colunas = tbody.closest('table')?.querySelectorAll('thead th').length || 1;
    tbody.replaceChildren(el('tr', {}, el('td', { colspan: colunas }, conteudo)));
}

export function carregando(texto = 'Carregando…') {
    return el('div', { class: 'lb-carregando', role: 'status', text: texto });
}

// ===== Modal e painel lateral (<dialog>) =====
// showModal prende o foco no diálogo. Todo fechamento passa por fecharDialogo, que dispara o evento
// 'lb-fechado' na hora: não dependemos do evento nativo 'close', que nem todo navegador entrega
// (o Chrome do preview do Claude Code não entrega). Fecham: Esc, botões [data-fechar] e clique fora.

export const FECHADO = 'lb-fechado';

export function prepararDialogos(raiz = document) {
    raiz.querySelectorAll('dialog.lb-modal, dialog.lb-drawer').forEach(dialogo => {
        if (dialogo.dataset.preparado) return;
        dialogo.dataset.preparado = 'sim';
        dialogo.addEventListener('click', evento => {
            if (evento.target === dialogo || evento.target.closest('[data-fechar]')) {
                fecharDialogo(dialogo);
            }
        });
        // Esc: o navegador fecharia sozinho sem passar por aqui; fechamos nós para avisar quem espera
        dialogo.addEventListener('keydown', evento => {
            if (evento.key === 'Escape') {
                evento.preventDefault();
                evento.stopPropagation();
                fecharDialogo(dialogo);
            }
        });
    });
}

export function abrirDialogo(dialogo) {
    prepararDialogos(dialogo.parentElement ?? document);
    if (!dialogo.open) dialogo.showModal();
}

export function fecharDialogo(dialogo) {
    if (!dialogo.open) return;
    dialogo.close();
    dialogo.dispatchEvent(new CustomEvent(FECHADO));
}

// Pergunta de confirmação montada na hora: resolve true no botão de confirmar, false em Cancelar/Esc/fora.
// const ok = await confirmar({ titulo: 'Inativar modelo?', texto: '...', botao: 'Inativar', perigo: true });
export function confirmar({ titulo, texto, botao = 'Confirmar', perigo = false }) {
    return new Promise(resolve => {
        let confirmado = false;
        const dialogo = el('dialog', { class: 'lb-modal lb-modal--estreito', 'aria-labelledby': 'confirmar-titulo' },
            el('div', { class: 'lb-mh' },
                el('div', {}, el('h2', { id: 'confirmar-titulo', text: titulo })),
                el('button', { type: 'button', class: 'lb-iconbtn', 'data-fechar': true, 'aria-label': 'Fechar' }, icone('x'))
            ),
            el('div', { class: 'lb-mb' }, el('p', { text: texto })),
            el('div', { class: 'lb-mf' },
                el('button', { type: 'button', class: 'lb-btn', 'data-fechar': true, text: 'Cancelar' }),
                el('button', {
                    type: 'button', class: `lb-btn ${perigo ? 'lb-btn--danger' : 'lb-btn--primary'}`, text: botao,
                    onclick: () => { confirmado = true; fecharDialogo(dialogo); }
                })
            )
        );
        dialogo.addEventListener(FECHADO, () => {
            dialogo.remove();
            resolve(confirmado);
        });
        document.body.append(dialogo);
        abrirDialogo(dialogo);
    });
}

// ===== Abas com contador (filtros da lista) =====
// HTML: <div class="lb-tabs" role="group" aria-label="..."><button type="button" data-filtro="TODOS" aria-pressed="true">Todos<em></em></button>…</div>

export function configurarAbas(grupo, aoMudar) {
    grupo.addEventListener('click', evento => {
        const botao = evento.target.closest('button[data-filtro]');
        if (!botao) return;
        grupo.querySelectorAll('button[data-filtro]').forEach(b => b.setAttribute('aria-pressed', String(b === botao)));
        aoMudar(botao.dataset.filtro);
    });
}

// atualizarContadores(grupo, { TODOS: 12, PENDENTE: 3 })
export function atualizarContadores(grupo, contagens) {
    grupo.querySelectorAll('button[data-filtro]').forEach(botao => {
        const em = botao.querySelector('em');
        if (em) em.textContent = contagens[botao.dataset.filtro] ?? 0;
    });
}

export function abaAtiva(grupo) {
    return grupo.querySelector('button[aria-pressed="true"]')?.dataset.filtro ?? null;
}

// ===== Busca =====

export function configurarBusca(input, aoMudar, espera = 200) {
    let temporizador;
    input.addEventListener('input', () => {
        clearTimeout(temporizador);
        temporizador = setTimeout(() => aoMudar(normalizar(input.value)), espera);
    });
}

// ===== Erros de campo (só depois de tentar enviar) =====

export function marcarErro(campo, mensagem) {
    campo.setAttribute('aria-invalid', 'true');
    const ajuda = campo.closest('.lb-field')?.querySelector('.lb-help');
    if (ajuda) {
        ajuda.classList.add('err');
        ajuda.textContent = mensagem;
    }
}

export function limparErros(formulario) {
    formulario.querySelectorAll('[aria-invalid="true"]').forEach(campo => campo.removeAttribute('aria-invalid'));
    formulario.querySelectorAll('.lb-help.err').forEach(ajuda => {
        ajuda.classList.remove('err');
        ajuda.textContent = ajuda.dataset.padrao ?? '';
    });
}

// ===== Avisos (toast) =====

function caixaDeAvisos() {
    let caixa = document.querySelector('.lb-toasts');
    if (!caixa) {
        caixa = el('div', { class: 'lb-toasts', role: 'status', 'aria-live': 'polite' });
        document.body.append(caixa);
    }
    return caixa;
}

// avisar('Pedido criado.') ou avisar(erro.message, 'erro')
export function avisar(mensagem, tipo = 'ok') {
    const ehErro = tipo === 'erro';
    const aviso = el('div', { class: ehErro ? 'lb-toast err' : 'lb-toast' }, icone(ehErro ? 'alert' : 'checkmark'), el('span', { text: mensagem }));
    caixaDeAvisos().append(aviso);
    setTimeout(() => aviso.remove(), ehErro ? 6000 : 3500);
}
