package cbpf.lims.equipamento.dto.list;

import cbpf.lims.equipamento.enums.StatusUnidade;
import java.time.LocalDate;

public record UnidadeItem(
        Integer id,
        String numeroSerie,
        String equipamento,
        String nomeLocalizacao,
        LocalDate dataAquisicao,
        StatusUnidade status) {}