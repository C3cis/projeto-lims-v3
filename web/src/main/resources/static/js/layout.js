// Carregado em todas as páginas com menu (fragments/layout :: scripts).
// Pinta os ícones, mostra quem está logado no rodapé do menu, esconde o que
// o nível de acesso não usa (data-niveis), liga o botão Sair e preenche os contadores do menu.
import { api } from './api.js';
import { pintarIcones } from './icons.js';
import { sessao } from './sessao.js';
import { iniciais } from './utils/texto.js';
import { rotulo } from './utils/rotulos.js';
import { prepararDialogos } from './componentes/dialogos.js';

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

// Qualquer elemento com data-niveis="TECNICO,OPERADOR" só aparece para esses níveis (GERENTE vê tudo)
function filtrarPorNivel() {
    document.querySelectorAll('[data-niveis]').forEach(item => {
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

// Contadores do menu: pedidos aguardando decisão (Gerente) e manutenções urgentes em aberto (quem atende chamados).
// São só um atalho visual: se a chamada falhar, o contador fica vazio (escondido) e a página segue.
async function preencherContadores() {
    const pedidos = document.querySelector('[data-badge="pedidos"]');
    const manutencoes = document.querySelector('[data-badge="manutencoes"]');
    const chamadas = [];
    if (pedidos && sessao.isGerente()) {
        chamadas.push(api.get('/api/pedidos?status=PENDENTE').then(lista => {
            pedidos.textContent = lista.length || '';
            pedidos.title = `${lista.length} aguardando análise`;
        }));
    }
    if (manutencoes && sessao.temNivel('TECNICO', 'OPERADOR')) {
        chamadas.push(api.get('/api/manutencoes/contagem').then(contagem => {
            manutencoes.textContent = contagem.urgentes || '';
            manutencoes.title = `${contagem.urgentes} urgentes em aberto`;
        }));
    }
    const resultados = await Promise.allSettled(chamadas);
    resultados.filter(r => r.status === 'rejected').forEach(r => console.warn('Contador do menu não carregou:', r.reason?.message));
}

pintarIcones();
preencherUsuario();
filtrarPorNivel();
ligarSair();
prepararDialogos();
preencherContadores();
