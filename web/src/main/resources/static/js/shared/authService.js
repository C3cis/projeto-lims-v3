// static/js/shared/common.js

// ====================
// SESSÃO E AUTENTICAÇÃO GLOBAL
// ====================
export const sessionState = {
    user: null,
    token: null,

    init() {
        const dadosJson = localStorage.getItem('usuarioLogado');
        const tokenJwt = localStorage.getItem('token_jwt');
        if (dadosJson) this.user = JSON.parse(dadosJson);
        if (tokenJwt) this.token = tokenJwt;
    },

    estaLogado() {
        return this.user !== null && this.token !== null;
    },

    redirecionarSeNaoLogado() {
        if (!this.estaLogado() && !window.location.pathname.includes('login')) {
            window.location.href = '/login';
            return false;
        }
        return true;
    },

    temPerfil(perfil) {
        if (!this.user || !Array.isArray(this.user.perfis)) {
            if (this.user && this.user.acesso) {
                return this.user.acesso.toUpperCase().includes(perfil);
            }
            return false;
        }
        return this.user.perfis.includes(perfil);
    },

    eAdmin() {
        return this.temPerfil('ADMIN') || (this.user?.acesso?.toLowerCase().includes('admin'));
    },

    logout() {
        localStorage.removeItem('usuarioLogado');
        localStorage.removeItem('token_jwt');
        this.user = null;
        this.token = null;
        window.location.href = '/login';
    }
};

// Inicializa a sessão ao carregar o script
sessionState.init();

// ====================
// UTILITÁRIOS DE UI
// ====================
export function mostrarToast(mensagem, tipo = 'SUCCESS') {
    const container = document.getElementById('toast-container') || createToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast ${tipo.toLowerCase()}`;
    toast.textContent = mensagem;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999;';
    document.body.appendChild(container);
    return container;
}

// ====================
// VALIDADORES E FORMATADORES
// ====================
export const validators = {
    isEmailValido(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); },
    isSenhaValida(senha) { return senha && senha.length >= 6; },
    isNomeValido(nome) { return nome && nome.trim().length >= 3; }
};

export const formatters = {
    formatarData(isoString) {
        if (!isoString) return '—';
        return new Date(isoString).toLocaleDateString('pt-BR');
    },
    formatarHora(isoString) {
        if (!isoString) return '—';
        return new Date(isoString).toLocaleTimeString('pt-BR');
    },
    normalizarTexto(texto) {
        if (!texto) return '';
        return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    }
};

// ====================
// EXECUÇÃO AUTOMÁTICA GLOBAL
// ====================
document.addEventListener('DOMContentLoaded', () => {
    // 1. Valida se precisa estar logado
    sessionState.redirecionarSeNaoLogado();

    // 2. Se for Técnico, remove automaticamente as abas restritas do menu lateral
    if (sessionState.estaLogado() && !sessionState.eAdmin()) {
        ['/funcionarios', '/relatorios', 'funcionarios.html', 'relatorios.html'].forEach(rota => {
            document.querySelectorAll(`.barra-lateral a[href*="${rota}"]`).forEach(link => {
                link.closest('li')?.remove();
            });
        });
    }

    // 3. Preenche automaticamente o nome e perfil no cabeçalho
    const spanNome = document.querySelector('.nome-usuario');
    const pAcesso = document.querySelector('.informacoes-usuario p');
    if (spanNome && sessionState.user) spanNome.textContent = sessionState.user.nome || 'Usuário';
    if (pAcesso && sessionState.user) pAcesso.textContent = sessionState.user.acesso || sessionState.user.perfis?.join(', ') || 'Usuário';

    // 4. Configura os botões de logout globais
    document.querySelectorAll('.logout, [data-logout], .btn-logout').forEach(btn => {
        btn?.addEventListener('click', (e) => {
            e.preventDefault();
            sessionState.logout();
        });
    });
});