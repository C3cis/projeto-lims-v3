// Erros de campo dos formulários (css/componentes/formularios.css), só depois de tentar enviar.

export function marcarErro(campo, mensagem) {
    campo.setAttribute('aria-invalid', 'true');
    const ajuda = campo.closest('.lb-field')?.querySelector('.lb-help');
    if (ajuda) {
        ajuda.classList.add('err');
        ajuda.textContent = mensagem;
    }
}

export function limparErros(formulario) {
    formulario.querySelectorAll('[aria-invalid="true"]').forEach(campo => campo.removeAttribute('aria-invalid'));
    formulario.querySelectorAll('.lb-help.err').forEach(ajuda => {
        ajuda.classList.remove('err');
        ajuda.textContent = ajuda.dataset.padrao ?? '';
    });
}
