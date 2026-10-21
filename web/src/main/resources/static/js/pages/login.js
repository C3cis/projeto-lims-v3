import { apiFetch } from '../shared/apiService.js';

// Função simples de toast interna para não depender de outros arquivos por enquanto
function mostrarToast(mensagem, tipo = 'SUCCESS') {
    const container = document.getElementById('toast-container') || (() => {
        const c = document.createElement('div');
        c.id = 'toast-container';
        c.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999;';
        document.body.appendChild(c);
        return c;
    })();
    const toast = document.createElement('div');
    toast.style.cssText = 'background: #333; color: #fff; padding: 10px 20px; margin-top: 10px; border-radius: 5px;';
    toast.textContent = mensagem;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

const loginFormManager = {
    dom: {
        form: document.getElementById('form-login'),
        emailInput: document.getElementById('email-input'),
        senhaInput: document.getElementById('senha-input')
    },

    async submit(e) {
        e.preventDefault();

        const email = this.dom.emailInput.value.trim();
        const senha = this.dom.senhaInput.value;

        if (!email || !senha) {
            mostrarToast('Preencha todos os campos', 'ERROR');
            return;
        }

        try {
            const dados = await apiFetch('/api/funcionarios');
            const listaFuncionarios = Array.isArray(dados) ? dados : (dados.funcionarios || []);

            const usuarioEncontrado = listaFuncionarios.find(u => u.email === email && u.senha === senha);

            if (!usuarioEncontrado) {
                mostrarToast('E-mail ou senha incorretos', 'ERROR');
                return;
            }

            localStorage.setItem('usuarioLogado', JSON.stringify(usuarioEncontrado));
            localStorage.setItem('token_jwt', 'token-simulado-123');

            window.location.href = '/index.html';

        } catch (error) {
            console.error(error);
            mostrarToast('Erro ao tentar fazer login', 'ERROR');
        }
    }
};

loginFormManager.dom.form?.addEventListener('submit', (e) => loginFormManager.submit(e));

// === TORNA AS FUNÇÕES DISPONÍVEIS GLOBALMENTE PARA O HTML ===
window.prencherAdm = function() {
    const emailInput = document.getElementById('email-input');
    const senhaInput = document.getElementById('senha-input');
    if (emailInput) emailInput.value = 'mariana.costa@cbpf.gov.br'; // Ajuste com o e-mail real do seu JSON
    if (senhaInput) senhaInput.value = '12345';
};

window.prencherTec = function() {
    const emailInput = document.getElementById('email-input');
    const senhaInput = document.getElementById('senha-input');
    if (emailInput) emailInput.value = 'juliano.rocha@cbpf.gov.br'; // Ajuste com o e-mail real do seu JSON
    if (senhaInput) senhaInput.value = '12345';
};