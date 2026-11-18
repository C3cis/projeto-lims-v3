package cbpf.lims.pedido.dto.request;

import cbpf.lims.pedido.enums.StatusPedido;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PedidoStatus(@NotNull StatusPedido status, @NotBlank String observacao) {}
