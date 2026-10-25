// Barra de ferramentas das listas (css/componentes/barra-ferramentas.css): abas com contador e busca.

import { normalizar } from '../utils/texto.js';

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
