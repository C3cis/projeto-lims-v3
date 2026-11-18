package cbpf.lims.pedido.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PedidoItemCreate(
        Integer idEquipamento,
        @Size(max = 255) String descricaoItem,
        @NotNull @Min(1) Integer quantidade,
        @NotBlank @Size(max = 255) String observacao) {}
        