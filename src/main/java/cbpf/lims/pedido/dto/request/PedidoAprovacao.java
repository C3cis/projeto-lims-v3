package cbpf.lims.pedido.dto.request;

import cbpf.lims.pedido.enums.DecisaoPedido;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PedidoAprovacao(@NotNull DecisaoPedido decisao, @NotBlank String observacao) {}
