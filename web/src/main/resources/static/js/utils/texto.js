// Textos de exibição: valor ou "Não informado", iniciais do nome e normalização para busca.

import { el } from './dom.js';

export const NAO_INFORMADO = 'Não informado';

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
