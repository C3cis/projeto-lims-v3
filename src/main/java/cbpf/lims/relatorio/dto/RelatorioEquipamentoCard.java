package cbpf.lims.relatorio.dto;

import cbpf.lims.equipamento.enums.StatusEquipamento;

// Um card da tela de relatórios (um por modelo de equipamento)
public record RelatorioEquipamentoCard(
        Integer id,
        String nome,
        String modelo,
        String fabricante,
        String tipo,
        String nomeFornecedor,
        StatusEquipamento status,
        long totalUnidades) {}
