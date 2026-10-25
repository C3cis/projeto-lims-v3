package cbpf.lims.shared.exception;

// 409: a operação conflita com uma regra de negócio ou com o estado atual dos dados
public class RegraDeNegocioException extends RuntimeException {

    public RegraDeNegocioException(String mensagem) {
        super(mensagem);
    }
}
