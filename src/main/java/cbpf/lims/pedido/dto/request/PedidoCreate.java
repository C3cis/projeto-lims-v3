package cbpf.lims.pedido.dto.request;

import cbpf.lims.pedido.enums.TipoPedido;
import cbpf.lims.shared.enums.Prioridade;
import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

// USO_GERAL: itens com descricaoItem. EQUIPAMENTO: itens com idEquipamento (validado no Service).
public record PedidoCreate(
        @NotNull TipoPedido tipoPedido,
        @NotNull Prioridade prioridade,
        String descricao,
        @NotEmpty @Valid List<PedidoItemCreate> itens) {}
