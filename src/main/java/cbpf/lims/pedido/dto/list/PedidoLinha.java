package cbpf.lims.pedido.dto.list;

import cbpf.lims.pedido.dto.response.PedidoItemDetalhe;
import cbpf.lims.pedido.enums.StatusPedido;
import cbpf.lims.pedido.enums.TipoPedido;
import cbpf.lims.shared.enums.Prioridade;
import java.time.LocalDateTime;
import java.util.List;

public record PedidoLinha(
        Integer id,
        TipoPedido tipoPedido,
        Integer idUsuario,
        String nomeSolicitante,
        Prioridade prioridade,
        StatusPedido status,
        long totalItens,
        LocalDateTime dataPedido,
        List<PedidoItemDetalhe> itens) {}
