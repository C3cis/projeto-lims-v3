package cbpf.lims.usuario.dto.response;

import cbpf.lims.usuario.enums.NivelAcesso;
import java.util.List;

public record PerfilLimitacoes(NivelAcesso nivelAcesso, List<String> limitacoes) {}
