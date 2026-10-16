package cbpf.lims.pedido.dto.list;

import java.time.LocalDateTime;

public record PedidoLinha(
        Integer id,
        String tipoPedido,
        String nomeSolicitante,
        String prioridade,
        String status,
        long totalItens,
        LocalDateTime dataPedido) {}
        