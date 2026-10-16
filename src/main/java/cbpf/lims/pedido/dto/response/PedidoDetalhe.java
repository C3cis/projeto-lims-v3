package cbpf.lims.pedido.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public record PedidoDetalhe(
        Integer id,
        String nomeSolicitante,
        String tipoPedido,
        String descricao,
        String prioridade,
        String status,
        LocalDateTime dataPedido,
        String observacaoStatus,
        String respondidoPor,
        LocalDateTime dataAtualizacaoStatus,
        LocalDateTime dataConclusao,
        List<PedidoItemDetalhe> itens) {}