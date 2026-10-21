// ====================
// SESSÃO GLOBAL
// ====================
const sessionState = {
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
        if (!this.estaLogado()) {
            window.location.href = '/login';
            return false;
        }
        return true;
    },

    temPerfil(perfil) {
        if (!this.user || !Array.isArray(this.user.perfis)) return false;
        return this.user.perfis.includes(perfil);
    },

    eAdmin() {
        return this.temPerfil('ADMIN');
    },

    eTecnico() {
        return this.temPerfil('TECNICO');
    },

    logout() {
        localStorage.removeItem('usuarioLogado');
        localStorage.removeItem('token_jwt');
        this.user = null;
        this.token = null;
        window.location.href = '/login';
    }
};

sessionState.init();

// ====================
// UTILITÁRIOS DE UI
// ====================
function mostrarToast(mensagem, tipo = 'SUCCESS') {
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
// VALIDADORES
// ====================
const validators = {
    isEmailValido(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    isSenhaValida(senha) {
        return senha && senha.length >= 6;
    },

    isNomeValido(nome) {
        return nome && nome.trim().length >= 3;
    }
};

// ====================
// FORMATADORES
// ====================
const formatters = {
    formatarData(isoString) {
        if (!isoString) return '—';
        const date = new Date(isoString);
        return date.toLocaleDateString('pt-BR');
    },

    formatarHora(isoString) {
        if (!isoString) return '—';
        const date = new Date(isoString);
        return date.toLocaleTimeString('pt-BR');
    },

    normalizarTexto(texto) {
        if (!texto) return '';
        return texto.toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim();
    },

    obterClasseStatus(status) {
        const s = formatters.normalizarTexto(status);
        if (s.includes('operacional') || s.includes('ativo')) return 'aprovado';
        if (s.includes('manutencao')) return 'alta';
        if (s.includes('inativo')) return 'inativo';
        return 'aguardando';
    },

    obterClassePrioridade(prioridade) {
        const p = formatters.normalizarTexto(prioridade);
        if (p.includes('urgente') || p.includes('alta')) return 'alta';
        if (p.includes('media') || p.includes('média')) return 'media';
        return 'baixa';
    }
};

// ====================
// MONITORAR LOGOUT
// ====================
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.logout, [data-logout], .btn-logout').forEach(btn => {
        btn?.addEventListener('click', (e) => {
            e.preventDefault();
            sessionState.logout();
        });
    });

    // Técnico não tem acesso a Funcionários nem Relatórios — esconde do menu lateral
    if (sessionState.estaLogado() && !sessionState.eAdmin()) {
        ['/funcionarios', '/relatorios'].forEach(rota => {
            document.querySelector(`.barra-lateral a[href="${rota}"]`)?.closest('li')?.remove();
        });
    }
});
