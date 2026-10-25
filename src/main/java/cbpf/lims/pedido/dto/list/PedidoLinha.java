package cbpf.lims.pedido.dto.list;

import cbpf.lims.pedido.enums.StatusPedido;
import cbpf.lims.pedido.enums.TipoPedido;
import cbpf.lims.shared.enums.Prioridade;
import java.time.LocalDateTime;

public record PedidoLinha(
        Integer id,
        TipoPedido tipoPedido,
        String nomeSolicitante,
        Prioridade prioridade,
        StatusPedido status,
        long totalItens,
        LocalDateTime dataPedido) {}
