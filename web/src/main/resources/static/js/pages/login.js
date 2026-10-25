// Login: POST /api/usuarios/login devolve { id, nome, idPerfil, nomePerfil };
// o nivelAcesso (menu e botões por perfil) vem de GET /api/usuarios/{id}, que não muda o backend.
// Depois grava a sessão e volta para a página que a pessoa tentou abrir (?voltar=) ou para o painel.
import { api } from '../api.js';
import { pintarIcones } from '../icons.js';
import { sessao } from '../sessao.js';
import { marcarErro, limparErros } from '../componentes/formularios.js';

const dom = {
    form: document.getElementById('form-login'),
    email: document.getElementById('email'),
    senha: document.getElementById('senha'),
    verSenha: document.getElementById('ver-senha'),
    entrar: document.getElementById('btn-entrar'),
    erro: document.getElementById('login-erro')
};

// Só caminhos internos: evita que ?voltar=https://outro-site leve a pessoa para fora do LIMS
function destino() {
    const voltar = new URLSearchParams(window.location.search).get('voltar');
    const interno = voltar && voltar.startsWith('/') && !voltar.startsWith('//') && !voltar.startsWith('/login');
    return interno ? voltar : '/painel';
}

function mostrarErro(mensagem) {
    dom.erro.querySelector('span').textContent = mensagem;
    dom.erro.hidden = false;
}

function validar() {
    let valido = true;
    if (!dom.email.value.trim()) {
        marcarErro(dom.email, 'Informe seu e-mail.');
        valido = false;
    } else if (!dom.email.validity.valid) {
        marcarErro(dom.email, 'Confira o e-mail: falta algo como nome@cbpf.br.');
        valido = false;
    }
    if (!dom.senha.value) {
        marcarErro(dom.senha, 'Informe sua senha.');
        valido = false;
    }
    if (!valido) {
        dom.form.querySelector('[aria-invalid="true"]').focus();
    }
    return valido;
}

function carregando(sim) {
    dom.entrar.disabled = sim;
    dom.entrar.textContent = sim ? 'Entrando…' : 'Acessar sistema';
}

async function entrar(evento) {
    evento.preventDefault();
    limparErros(dom.form);
    dom.erro.hidden = true;
    if (!validar()) return;

    carregando(true);
    try {
        const logado = await api.post('/api/usuarios/login', { email: dom.email.value.trim(), senha: dom.senha.value });
        const detalhe = await api.get(`/api/usuarios/${logado.id}`);
        const salvou = sessao.salvar({
            id: logado.id,
            nome: logado.nome,
            nomePerfil: logado.nomePerfil,
            nivelAcesso: detalhe.nivelAcesso
        });
        if (!salvou) {
            mostrarErro('O navegador está bloqueando o armazenamento do site. Libere para conseguir entrar.');
            return;
        }
        window.location.replace(destino());
    } catch (erro) {
        mostrarErro(erro.message);
        if (erro.status === 401) {
            dom.senha.value = '';
            dom.senha.focus();
        }
    } finally {
        carregando(false);
    }
}

dom.verSenha.addEventListener('click', () => {
    const mostrar = dom.senha.type === 'password';
    dom.senha.type = mostrar ? 'text' : 'password';
    dom.verSenha.setAttribute('aria-pressed', String(mostrar));
    dom.verSenha.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
});

dom.form.addEventListener('submit', entrar);

// Já logado: não faz sentido ver o login de novo
if (sessao.obter()) {
    window.location.replace(destino());
} else {
    pintarIcones();
    dom.email.focus();
}
