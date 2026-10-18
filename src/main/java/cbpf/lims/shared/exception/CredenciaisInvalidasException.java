package cbpf.lims.shared.exception;

// 401: login recusado (credencial inválida ou usuário sem acesso ativo)
public class CredenciaisInvalidasException extends RuntimeException {

    public CredenciaisInvalidasException(String mensagem) {
        super(mensagem);
    }
}
