package cbpf.lims.equipamento.dto.list;

// Uma linha por UNIDADE: a tabela geral de equipamentos lista todas as unidades de todos os modelos.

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