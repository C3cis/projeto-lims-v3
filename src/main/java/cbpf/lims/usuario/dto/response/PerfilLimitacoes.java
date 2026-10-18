package cbpf.lims.usuario.dto.response;

import java.util.List;

public record PerfilLimitacoes(String nivelAcesso, List<String> limitacoes) {}
