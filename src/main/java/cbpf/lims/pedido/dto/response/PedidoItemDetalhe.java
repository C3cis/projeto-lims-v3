package cbpf.lims.pedido.dto.response;

public record PedidoItemDetalhe(
        Integer id,
        Integer idEquipamento,
        String equipamento,
        String descricaoItem,
        Integer quantidade,
        String observacao) {}
        