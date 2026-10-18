package cbpf.lims.shared.exception;

// 404: o registro procurado não existe
public class RecursoNaoEncontradoException extends RuntimeException {

    public RecursoNaoEncontradoException(String mensagem) {
        super(mensagem);
    }
}
