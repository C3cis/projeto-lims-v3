package cbpf.lims.projeto.dto.response;

import java.time.LocalDateTime;

public record ProjetoUnidade(
        Integer idVinculo,
        Integer idUnidade,
        String numeroSerie,
        String equipamento,
        LocalDateTime dataVinculacao) {}
        