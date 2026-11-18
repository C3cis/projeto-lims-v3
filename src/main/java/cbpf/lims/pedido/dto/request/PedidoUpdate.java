package cbpf.lims.pedido.dto.request;

import cbpf.lims.pedido.enums.TipoPedido;
import cbpf.lims.shared.enums.Prioridade;
import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

// Edição completa: a lista de itens enviada substitui a lista atual.
public record PedidoUpdate(
        @NotNull TipoPedido tipoPedido,
        @NotNull Prioridade prioridade,
        @NotBlank String descricao,
        @NotEmpty @Valid List<PedidoItemCreate> itens) {}
