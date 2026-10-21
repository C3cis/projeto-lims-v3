// Script clássico (não é módulo) no <head> de todas as páginas: roda antes de a página aparecer.
// Sem sessão, vai para o login lembrando a página pedida (?voltar=). A chave é a mesma de js/sessao.js.
// É só navegação: quem barra de verdade é o backend (X-Usuario-Id inválido = 400/403).
(function () {
    if (window.location.pathname === '/login') {
        return;
    }
    var temSessao = false;
    try {
        var sessao = JSON.parse(localStorage.getItem('lims.sessao'));
        temSessao = Boolean(sessao && sessao.id);
    } catch (e) {
        temSessao = false;
    }
    if (!temSessao) {
        window.location.replace('/login?voltar=' + encodeURIComponent(window.location.pathname + window.location.search));
    }
})();
