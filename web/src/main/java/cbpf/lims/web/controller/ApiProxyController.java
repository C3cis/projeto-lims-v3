package cbpf.lims.web.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

import java.net.URI;
import java.util.List;
import java.util.Map;

// Repassa /api/** para o backend (lims.api.url) do jeito que chegou: método, caminho, query, corpo
// e os cabeçalhos que a API usa. Status e corpo da resposta voltam sem alteração (inclusive 4xx/5xx),
// então o JS lê o {"erro": "..."} do próprio backend. Assim o navegador só fala com o web e o backend não precisa de CORS.
@RestController
public class ApiProxyController {

    private static final Logger log = LoggerFactory.getLogger(ApiProxyController.class);
    private static final List<String> CABECALHOS_REPASSADOS =
            List.of(HttpHeaders.CONTENT_TYPE, HttpHeaders.ACCEPT, "X-Usuario-Id");

    private final RestClient backend;
    private final String apiUrl;

    public ApiProxyController(RestClient.Builder builder, @Value("${lims.api.url}") String apiUrl) {
        this.backend = builder.build();
        this.apiUrl = apiUrl;
    }

    @RequestMapping("/api/**")
    public ResponseEntity<byte[]> repassar(HttpServletRequest request, @RequestBody(required = false) byte[] corpo) {
        // getRequestURI e getQueryString já vêm codificados: a URI é montada inteira para não codificar duas vezes
        String caminho = request.getRequestURI() + (request.getQueryString() != null ? "?" + request.getQueryString() : "");

        RestClient.RequestBodySpec chamada = backend.method(HttpMethod.valueOf(request.getMethod()))
                .uri(URI.create(apiUrl + caminho))
                .headers(h -> CABECALHOS_REPASSADOS.forEach(nome -> {
                    String valor = request.getHeader(nome);
                    if (valor != null) {
                        h.set(nome, valor);
                    }
                }));
        if (corpo != null && corpo.length > 0) {
            chamada.body(corpo);
        }

        return chamada.exchange((req, res) -> {
            HttpHeaders cabecalhos = new HttpHeaders();
            MediaType tipo = res.getHeaders().getContentType();
            if (tipo != null) {
                cabecalhos.setContentType(tipo);
            }
            return ResponseEntity.status(res.getStatusCode()).headers(cabecalhos).body(res.getBody().readAllBytes());
        });
    }

    // Backend fora do ar ou inalcançável: responde no mesmo formato de erro da API
    @ExceptionHandler(ResourceAccessException.class)
    public ResponseEntity<Map<String, String>> backendIndisponivel(ResourceAccessException ex) {
        log.warn("Backend indisponível em {}: {}", apiUrl, ex.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                .body(Map.of("erro", "Não foi possível falar com o servidor do LIMS. Tente novamente em instantes."));
    }
}
