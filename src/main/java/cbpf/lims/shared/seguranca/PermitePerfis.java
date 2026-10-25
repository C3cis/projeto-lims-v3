package cbpf.lims.shared.seguranca;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import cbpf.lims.usuario.enums.NivelAcesso;

// Marca um método de Controller que exige o cabeçalho X-Usuario-Id de um usuário ATIVO
// com um dos níveis listados. GERENTE é o administrador e passa em qualquer rota protegida.
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface PermitePerfis {

    NivelAcesso[] value();
}
