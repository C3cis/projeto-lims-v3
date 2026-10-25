// Montagem de elementos sem innerHTML: a base de todas as telas.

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
