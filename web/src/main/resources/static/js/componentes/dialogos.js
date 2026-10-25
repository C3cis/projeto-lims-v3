// Modal e painel lateral (<dialog>, css/componentes/dialogos.css) e a confirmação que substitui o window.confirm.
// showModal prende o foco no diálogo. Todo fechamento passa por fecharDialogo, que dispara o evento
// 'lb-fechado' na hora: não dependemos do evento nativo 'close', que nem todo navegador entrega
// (o Chrome do preview do Claude Code não entrega). Fecham: Esc, botões [data-fechar] e clique fora.

import { el } from '../utils/dom.js';
import { icone } from '../icons.js';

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
