package cbpf.lims.pedido.dto.response;

import cbpf.lims.pedido.enums.StatusPedido;
import cbpf.lims.pedido.enums.TipoPedido;
import cbpf.lims.shared.enums.Prioridade;
import java.time.LocalDateTime;
import java.util.List;

public record PedidoDetalhe(
        Integer id,
        Integer idUsuario,
        String nomeSolicitante,
        TipoPedido tipoPedido,
        String descricao,
        Prioridade prioridade,
        StatusPedido status,
        LocalDateTime dataPedido,
        String observacaoStatus,
        String respondidoPor,
        LocalDateTime dataAtualizacaoStatus,
        LocalDateTime dataConclusao,
        List<PedidoItemDetalhe> itens) {}
