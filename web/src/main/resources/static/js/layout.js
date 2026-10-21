// Carregado em todas as páginas com menu (fragments/layout :: scripts).
// Pinta os ícones, mostra quem está logado no rodapé do menu, esconde os itens
// que o nível de acesso não usa (data-niveis) e liga o botão Sair.
import { pintarIcones } from './icons.js';
import { sessao } from './sessao.js';
import { iniciais, rotulo, prepararDialogos } from './ui.js';

function preencherUsuario() {
    const usuario = sessao.obter();
    const nome = document.querySelector('[data-usuario-nome]');
    const nivel = document.querySelector('[data-usuario-nivel]');
    const avatar = document.querySelector('[data-usuario-iniciais]');
    if (!usuario) return;
    if (nome) nome.textContent = usuario.nome;
    if (nivel) nivel.textContent = rotulo('nivelAcesso', usuario.nivelAcesso);
    if (avatar) avatar.textContent = iniciais(usuario.nome);
}

// <li data-niveis="GERENTE"> só aparece para esses níveis (GERENTE vê tudo)
function filtrarMenu() {
    document.querySelectorAll('.lb-menu [data-niveis]').forEach(item => {
        const niveis = item.dataset.niveis.split(',').map(n => n.trim());
        item.hidden = !sessao.temNivel(...niveis);
    });
}

function ligarSair() {
    document.querySelectorAll('[data-sair]').forEach(botao => {
        botao.addEventListener('click', () => {
            sessao.limpar();
            window.location.href = '/login';
        });
    });
}

pintarIcones();
preencherUsuario();
filtrarMenu();
ligarSair();
prepararDialogos();
