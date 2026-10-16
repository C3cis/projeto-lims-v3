package cbpf.lims.pedido.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

public record PedidoCreate(
        @NotBlank @Size(max = 30) String tipoPedido,
        @NotBlank @Size(max = 20) String prioridade,
        String descricao,
        @NotEmpty @Valid List<PedidoItemCreate> itens) {}
        