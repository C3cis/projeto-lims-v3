package cbpf.lims.shared.exception;

import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.validation.method.ParameterErrors;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ErroResposta tratarNaoEncontrado(RecursoNaoEncontradoException ex) {
        return new ErroResposta(ex.getMessage());
    }

    @ExceptionHandler(RegraDeNegocioException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ErroResposta tratarRegraDeNegocio(RegraDeNegocioException ex) {
        return new ErroResposta(ex.getMessage());
    }

    @ExceptionHandler(CredenciaisInvalidasException.class)
    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    public ErroResposta tratarCredenciaisInvalidas(CredenciaisInvalidasException ex) {
        return new ErroResposta(ex.getMessage());
    }

    @ExceptionHandler(AcessoNegadoException.class)
    @ResponseStatus(HttpStatus.FORBIDDEN)
    public ErroResposta tratarAcessoNegado(AcessoNegadoException ex) {
        return new ErroResposta(ex.getMessage());
    }

    @ExceptionHandler(RequisicaoInvalidaException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErroResposta tratarRequisicaoInvalida(RequisicaoInvalidaException ex) {
        return new ErroResposta(ex.getMessage());
    }

    // Bean Validation (@Valid): junta as mensagens dos campos inválidos
    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErroResposta tratarValidacao(MethodArgumentNotValidException ex) {
        String mensagem = ex.getBindingResult().getFieldErrors().stream()
                .map(campo -> campo.getField() + ": " + campo.getDefaultMessage())
                .collect(Collectors.joining("; "));
        return new ErroResposta(mensagem);
    }

    // Validação direto em parâmetros do método, por exemplo uma lista no corpo (List<@Valid ...>)
    @ExceptionHandler(HandlerMethodValidationException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErroResposta tratarValidacaoDeParametros(HandlerMethodValidationException ex) {
        String mensagem = ex.getParameterValidationResults().stream()
                .flatMap(resultado -> {
                    String parametro = resultado.getMethodParameter().getParameterName()
                            + (resultado.getContainerIndex() != null ? "[" + resultado.getContainerIndex() + "]" : "");
                    if (resultado instanceof ParameterErrors erros) {
                        return erros.getFieldErrors().stream()
                                .map(campo -> parametro + "." + campo.getField() + ": " + campo.getDefaultMessage());
                    }
                    return resultado.getResolvableErrors().stream()
                            .map(erro -> parametro + ": " + erro.getDefaultMessage());
                })
                .collect(Collectors.joining("; "));
        return new ErroResposta(mensagem);
    }

    // JSON malformado ou valor de enum inexistente
    @ExceptionHandler(HttpMessageNotReadableException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErroResposta tratarCorpoInvalido(HttpMessageNotReadableException ex) {
        return new ErroResposta("Corpo da requisição inválido ou com valor não permitido");
    }

    // Parâmetro de rota ou query com tipo errado, por exemplo /api/perfis/abc
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErroResposta tratarTipoInvalido(MethodArgumentTypeMismatchException ex) {
        return new ErroResposta("Valor inválido para o parâmetro " + ex.getName());
    }

    @ExceptionHandler(MissingRequestHeaderException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErroResposta tratarCabecalhoAusente(MissingRequestHeaderException ex) {
        return new ErroResposta("Cabeçalho obrigatório ausente: " + ex.getHeaderName());
    }

    @ExceptionHandler(NoResourceFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ErroResposta tratarRotaInexistente(NoResourceFoundException ex) {
        return new ErroResposta("Rota não encontrada");
    }

    // Último recurso. Exceções padrão do Spring MVC (405, 415 etc.) já trazem o status certo via ErrorResponse;
    // o resto é erro de verdade: registra no log e não expõe detalhes ao cliente
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErroResposta> tratarErroInesperado(Exception ex) {
        if (ex instanceof ErrorResponse erroDoSpring) {
            return ResponseEntity.status(erroDoSpring.getStatusCode())
                    .body(new ErroResposta(erroDoSpring.getBody().getDetail()));
        }
        log.error("Erro inesperado", ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ErroResposta("Erro interno no servidor"));
    }
}
