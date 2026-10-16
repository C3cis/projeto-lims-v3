package cbpf.lims.pedido.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PedidoStatus(
        @NotBlank @Size(max = 30) String status,
        String observacao) {}
        