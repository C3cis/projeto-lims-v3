// Script clássico (não é módulo) no <head> de todas as páginas: roda antes de a página aparecer.
// Sem sessão, vai para o login lembrando a página pedida (?voltar=). A chave é a mesma de js/sessao.js.
// Página fora do nível (PAGINAS_BLOQUEADAS) volta para o painel.
// É só navegação: quem barra de verdade é o backend (X-Usuario-Id inválido = 400/403).
(function () {
    var PAGINAS_BLOQUEADAS = { '/manutencoes': ['SOLICITANTE'], '/pedidos': ['TECNICO'] };
    if (window.location.pathname === '/login') {
        return;
    }
    var sessao = null;
    try {
        sessao = JSON.parse(localStorage.getItem('lims.sessao'));
    } catch (e) {
        sessao = null;
    }
    if (!sessao || !sessao.id) {
        window.location.replace('/login?voltar=' + encodeURIComponent(window.location.pathname + window.location.search));
        return;
    }
    var bloqueados = PAGINAS_BLOQUEADAS[window.location.pathname];
    if (bloqueados && bloqueados.indexOf(sessao.nivelAcesso) !== -1) {
        window.location.replace('/painel');
    }
})();
