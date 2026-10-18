package cbpf.lims.projeto.dto.response;

import java.time.LocalDateTime;

// Vínculo projeto x unidade visto pelo lado da unidade (relatório de equipamento)
public record UnidadeProjeto(
        Integer idUnidade,
        Integer idProjeto,
        String nomeProjeto,
        LocalDateTime dataVinculacao) {}
