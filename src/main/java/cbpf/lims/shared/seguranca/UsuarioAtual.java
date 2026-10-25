package cbpf.lims.shared.seguranca;

import org.springframework.stereotype.Component;
import org.springframework.web.context.annotation.RequestScope;

import cbpf.lims.usuario.enums.NivelAcesso;
import lombok.Getter;
import lombok.Setter;

// Um objeto por requisição: guarda o usuário validado do X-Usuario-Id para os Services
// gravarem a auditoria e conferirem o dono de um registro, sem receber isso como parâmetro
@Component
@RequestScope
@Getter
@Setter
public class UsuarioAtual {

    private Integer id;

    private NivelAcesso nivelAcesso;

    public boolean isGerente() {
        return nivelAcesso == NivelAcesso.GERENTE;
    }
}
