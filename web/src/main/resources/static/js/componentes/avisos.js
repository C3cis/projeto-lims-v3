// Avisos (toast) no canto da tela: avisar('Pedido criado.') ou avisar(erro.message, 'erro').

import { el } from '../utils/dom.js';
import { icone } from '../icons.js';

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
