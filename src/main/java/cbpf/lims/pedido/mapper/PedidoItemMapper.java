package cbpf.lims.pedido.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import cbpf.lims.pedido.dto.request.PedidoItemCreate;
import cbpf.lims.pedido.dto.response.PedidoItemDetalhe;
import cbpf.lims.pedido.entity.PedidoItem;

@Mapper(componentModel = "spring")
public interface PedidoItemMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "pedido", ignore = true)
    PedidoItem toEntity(PedidoItemCreate dto);

    // Identificação do equipamento ("Fone de ouvido HD-200") vem do EquipamentoService
    PedidoItemDetalhe toDetalhe(PedidoItem item, String equipamento);
}
