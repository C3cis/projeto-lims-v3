package cbpf.lims.shared.seguranca;

import org.springframework.stereotype.Component;
import org.springframework.web.context.annotation.RequestScope;

import lombok.Getter;
import lombok.Setter;

// Um objeto por requisição: guarda o ID validado do X-Usuario-Id para os Services
// gravarem a auditoria sem receber o ID como parâmetro
@Component
@RequestScope
@Getter
@Setter
public class UsuarioAtual {

    private Integer id;
}
