package cbpf.lims.shared.exception;

// 403: o usuário do X-Usuario-Id não existe, não está ATIVO ou o perfil não tem permissão
public class AcessoNegadoException extends RuntimeException {

    public AcessoNegadoException(String mensagem) {
        super(mensagem);
    }
}
