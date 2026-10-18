package cbpf.lims.shared.seguranca;

import java.util.Arrays;

import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import cbpf.lims.shared.exception.AcessoNegadoException;
import cbpf.lims.shared.exception.RequisicaoInvalidaException;
import cbpf.lims.usuario.enums.NivelAcesso;
import cbpf.lims.usuario.service.UsuarioService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

// Roda antes do Controller. Só age em métodos com @PermitePerfis; as demais rotas seguem abertas.
@Component
@RequiredArgsConstructor
public class PerfilInterceptor implements HandlerInterceptor {

    public static final String CABECALHO_USUARIO = "X-Usuario-Id";

    private final UsuarioService usuarioService;
    private final UsuarioAtual usuarioAtual;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (!(handler instanceof HandlerMethod metodo)) {
            return true;
        }
        PermitePerfis permissao = metodo.getMethodAnnotation(PermitePerfis.class);
        if (permissao == null) {
            return true;
        }

        Integer idUsuario = lerIdUsuario(request);
        NivelAcesso nivel = usuarioService.buscarNivelAcessoSeAtivo(idUsuario)
                .orElseThrow(() -> new AcessoNegadoException("Usuário inexistente ou sem acesso ativo"));

        boolean permitido = nivel == NivelAcesso.GERENTE || Arrays.asList(permissao.value()).contains(nivel);
        if (!permitido) {
            throw new AcessoNegadoException("Perfil sem permissão para esta operação");
        }

        usuarioAtual.setId(idUsuario);
        usuarioAtual.setNivelAcesso(nivel);
        return true;
    }

    private Integer lerIdUsuario(HttpServletRequest request) {
        String valor = request.getHeader(CABECALHO_USUARIO);
        if (valor == null || valor.isBlank()) {
            throw new RequisicaoInvalidaException("Cabeçalho obrigatório ausente: " + CABECALHO_USUARIO);
        }
        try {
            return Integer.valueOf(valor.trim());
        } catch (NumberFormatException ex) {
            throw new RequisicaoInvalidaException("Cabeçalho " + CABECALHO_USUARIO + " deve ser um número");
        }
    }
}
