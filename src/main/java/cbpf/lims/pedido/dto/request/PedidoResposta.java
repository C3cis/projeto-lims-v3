package cbpf.lims.pedido.dto.request;

import jakarta.validation.constraints.NotBlank;

public record PedidoResposta(@NotBlank String observacao) {}
