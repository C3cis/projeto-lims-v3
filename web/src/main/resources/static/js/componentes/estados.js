import { el } from '../utils/dom.js';
import { icone } from '../icons.js';

export function estadoVazio({ icone: nomeIcone = 'inbox', titulo, texto, acao } = {}) {
    return el('div', { class: 'lb-empty' },
        el('span', { class: 'ic' }, icone(nomeIcone)),
        titulo && el('b', { text: titulo }),
        texto && el('span', { text: texto }),
        acao && el('button', { type: 'button', class: 'lb-btn', onclick: acao.aoClicar }, icone(acao.icone ?? 'plus'), acao.rotulo)
    );
}

export function linhaUnica(tbody, conteudo) {
    const colunas = tbody.closest('table')?.querySelectorAll('thead th').length || 1;
    tbody.replaceChildren(el('tr', {}, el('td', { colspan: colunas }, conteudo)));
}

export function carregando(texto = 'Carregando…') {
    return el('div', { class: 'lb-carregando', role: 'status', text: texto });
}
