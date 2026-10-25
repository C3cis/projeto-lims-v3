// Ícones Lucide vindos do WebJar lucide-static (pom.xml): o Spring serve o sprite em /webjars/lucide-static/sprite.svg
// (sem número de versão, graças ao webjars-locator-lite). Cada ícone é um <symbol id="nome-lucide"> desse arquivo.
// Uso: <i data-i="nome"></i> no HTML e pintarIcones() depois de montar a tela; ou icone('nome') no JS.
// As telas usam os nomes curtos abaixo; para trocar ou acrescentar um ícone, escolha o nome em https://lucide.dev/icons.

const SPRITE = '/webjars/lucide-static/sprite.svg';
const SVG_NS = 'http://www.w3.org/2000/svg';

// Nome usado nas telas -> nome do ícone no Lucide
const LUCIDE = {
    grid: 'layout-grid',
    inbox: 'inbox',
    users: 'users',
    box: 'box',
    wrench: 'wrench',
    chart: 'chart-column',
    clock: 'clock',
    check: 'circle-check',
    logout: 'log-out',
    search: 'search',
    plus: 'plus',
    bell: 'bell',
    arrow: 'arrow-right',
    chevron: 'chevron-right',
    alert: 'triangle-alert',
    cpu: 'cpu',
    more: 'ellipsis',
    calendar: 'calendar',
    clipboard: 'clipboard-check',
    up: 'chevron-up',
    filter: 'funnel',
    edit: 'pencil',
    eye: 'eye',
    x: 'x',
    mail: 'mail',
    pin: 'map-pin',
    download: 'download',
    file: 'file',
    shield: 'shield',
    user: 'user-round',
    lock: 'lock',
    down: 'chevron-down',
    trash: 'trash',
    folder: 'folder',
    checkmark: 'check',
    ban: 'ban'
};

// <svg><use href="sprite#nome"></svg> montado com elementos (sem innerHTML). Traço 2px e cor do texto (currentColor).
function criarSvg(nome) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    const atributos = {
        viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2',
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false'
    };
    Object.entries(atributos).forEach(([chave, valor]) => svg.setAttribute(chave, valor));
    const lucide = LUCIDE[nome];
    if (lucide) {
        const use = document.createElementNS(SVG_NS, 'use');
        use.setAttribute('href', `${SPRITE}#${lucide}`);
        svg.appendChild(use);
    } else {
        console.warn(`Ícone desconhecido: "${nome}" (acrescente em LUCIDE, js/icons.js)`);
    }
    return svg;
}

// Elemento <i data-i> já pintado, para montar telas no JS
export function icone(nome) {
    const i = document.createElement('i');
    i.dataset.i = nome;
    i.appendChild(criarSvg(nome));
    return i;
}

export function pintarIcones(raiz = document) {
    raiz.querySelectorAll('[data-i]').forEach(el => {
        el.replaceChildren(criarSvg(el.dataset.i));
    });
}
