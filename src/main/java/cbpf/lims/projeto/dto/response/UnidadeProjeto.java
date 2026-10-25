package cbpf.lims.projeto.dto.response;

import java.time.LocalDateTime;

public record UnidadeProjeto(
        Integer idUnidade,
        Integer idProjeto,
        String nomeProjeto,
        LocalDateTime dataVinculacao) {}
