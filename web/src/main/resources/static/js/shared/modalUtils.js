export function configurarModais(fecharCallback) {
    const overlay = document.getElementById('overlay');

    const fecharTudo = () => {
        document.querySelectorAll('.modal, #painel-detalhes').forEach(el => {
            el.style.display = 'none';
            el.classList.remove('aberto');
        });
        overlay?.classList.remove('visivel');
        if (fecharCallback) fecharCallback();
    };

    document.querySelectorAll('.fechar-modal, #fechar-painel, #overlay').forEach(el => {
        el?.addEventListener('click', fecharTudo);
    });

    return { fecharTudo };
}