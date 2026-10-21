// Quem está usando o sistema: { id, nome, nomePerfil, nivelAcesso }, gravado no login.
// O id vai no cabeçalho X-Usuario-Id (js/api.js); o nivelAcesso decide menu e botões.
// O backend continua sendo a barreira (403): esconder um botão aqui é só conforto, não segurança.

const CHAVE = 'lims.sessao';

function ler() {
    try {
        const texto = localStorage.getItem(CHAVE);
        return texto ? JSON.parse(texto) : null;
    } catch {
        // armazenamento bloqueado ou conteúdo corrompido: trata como sem sessão
        return null;
    }
}

export const sessao = {
    obter() {
        return ler();
    },

    salvar({ id, nome, nomePerfil, nivelAcesso }) {
        try {
            localStorage.setItem(CHAVE, JSON.stringify({ id, nome, nomePerfil, nivelAcesso }));
            return true;
        } catch {
            return false;
        }
    },

    limpar() {
        try {
            localStorage.removeItem(CHAVE);
        } catch {
            // nada a limpar se o armazenamento está bloqueado
        }
    },

    nivel() {
        return ler()?.nivelAcesso ?? null;
    },

    // GERENTE é o administrador: passa em qualquer verificação, como no backend
    temNivel(...niveis) {
        const nivel = this.nivel();
        return nivel === 'GERENTE' || niveis.includes(nivel);
    },

    isGerente() {
        return this.nivel() === 'GERENTE';
    }
};
