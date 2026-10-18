package cbpf.lims.shared.exception;

// 400: requisição malformada que não passa pela Bean Validation (por exemplo, cabeçalho inválido)
public class RequisicaoInvalidaException extends RuntimeException {

    public RequisicaoInvalidaException(String mensagem) {
        super(mensagem);
    }
}
