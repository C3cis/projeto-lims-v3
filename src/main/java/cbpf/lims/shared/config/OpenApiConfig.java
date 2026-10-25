package cbpf.lims.shared.config;

import java.util.Arrays;

import org.springdoc.core.customizers.OperationCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import cbpf.lims.shared.seguranca.PerfilInterceptor;
import cbpf.lims.shared.seguranca.PermitePerfis;
import io.swagger.v3.oas.models.media.IntegerSchema;
import io.swagger.v3.oas.models.parameters.HeaderParameter;

@Configuration
public class OpenApiConfig {

    // No Swagger, as rotas com @PermitePerfis mostram o cabeçalho X-Usuario-Id como obrigatório
    @Bean
    public OperationCustomizer cabecalhoUsuarioNasRotasProtegidas() {
        return (operacao, metodo) -> {
            PermitePerfis permissao = metodo.getMethodAnnotation(PermitePerfis.class);
            if (permissao != null) {
                operacao.addParametersItem(new HeaderParameter()
                        .name(PerfilInterceptor.CABECALHO_USUARIO)
                        .required(true)
                        .description("ID do usuário que executa a ação. Perfis: GERENTE e " + Arrays.toString(permissao.value()))
                        .schema(new IntegerSchema()));
            }
            return operacao;
        };
    }
}
