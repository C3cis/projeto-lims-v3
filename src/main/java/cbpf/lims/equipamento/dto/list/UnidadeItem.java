package cbpf.lims.equipamento.dto.list;

import java.time.LocalDate;

public record UnidadeItem(
        Integer id,
        String numeroSerie,
        String nomeModelo,
        String nomeLocalizacao,
        LocalDate dataAquisicao,
        String status) {}
        