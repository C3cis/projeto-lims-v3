package cbpf.lims.relatorio.dto;

import cbpf.lims.equipamento.enums.StatusEquipamento;
import java.util.List;

public record RelatorioEquipamentoCard(
        Integer id,
        String nome,
        String modelo,
        String fabricante,
        String tipo,
        String nomeFornecedor,
        StatusEquipamento status,
        long totalUnidades,
        List<String> projetos) {}
