package cbpf.lims.equipamento.dto.list;

import cbpf.lims.equipamento.enums.StatusUnidade;
import java.time.LocalDate;

// Uma linha por UNIDADE: a tabela geral de equipamentos lista todas as unidades de todos os modelos.
// Modelo sem unidade ainda aparece, com idUnidade, numeroSerie e status nulos (LEFT JOIN).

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