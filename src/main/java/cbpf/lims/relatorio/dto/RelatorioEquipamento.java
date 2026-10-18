package cbpf.lims.relatorio.dto;

import cbpf.lims.equipamento.dto.response.EquipamentoDetalhe;
import cbpf.lims.pedido.dto.response.PedidoDetalhe;
import java.time.LocalDateTime;
import java.util.List;

// Relatório completo de um modelo: o modelo (com fornecedor e auditoria), as unidades e os pedidos que o citam
public record RelatorioEquipamento(
        LocalDateTime geradoEm,
        EquipamentoDetalhe equipamento,
        List<RelatorioUnidade> unidades,
        List<PedidoDetalhe> pedidos) {}
