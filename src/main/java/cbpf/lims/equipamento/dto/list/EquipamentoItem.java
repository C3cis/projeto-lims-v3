package cbpf.lims.equipamento.dto.list;

import cbpf.lims.equipamento.enums.StatusUnidade;
import java.time.LocalDate;

public record EquipamentoItem(
        Integer idUnidade,
        String numeroSerie,
        Integer idEquipamento,
        String nome,
        String modelo,
        String fabricante,
        String tipo,
        String nomeLocalizacao,
        LocalDate dataAquisicao,
        StatusUnidade status) {}