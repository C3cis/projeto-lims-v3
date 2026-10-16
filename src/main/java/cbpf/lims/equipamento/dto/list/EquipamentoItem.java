package cbpf.lims.equipamento.dto.list;

import cbpf.lims.equipamento.enums.StatusEquipamento;

public record EquipamentoItem(
        Integer id,
        String nome,
        String modelo,
        String fabricante,
        String tipo,
        String nomeFornecedor,
        StatusEquipamento status,
        long totalUnidades) {}
        