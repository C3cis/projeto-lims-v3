package cbpf.lims.pedido.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import cbpf.lims.pedido.dto.list.PedidoLinha;
import cbpf.lims.pedido.dto.request.PedidoCreate;
import cbpf.lims.pedido.dto.request.PedidoUpdate;
import cbpf.lims.pedido.dto.response.PedidoDetalhe;
import cbpf.lims.pedido.dto.response.PedidoItemDetalhe;
import cbpf.lims.pedido.entity.Pedido;

@Mapper(componentModel = "spring")
public interface PedidoMapper {

    // Solicitante, status e resposta são definidos pelo Service; os itens vão para o PedidoItemService
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "idUsuario", ignore = true)
    @Mapping(target = "dataPedido", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "observacaoStatus", ignore = true)
    @Mapping(target = "idUsuarioStatus", ignore = true)
    @Mapping(target = "dataAtualizacaoStatus", ignore = true)
    @Mapping(target = "dataConclusao", ignore = true)
    Pedido toEntity(PedidoCreate dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "idUsuario", ignore = true)
    @Mapping(target = "dataPedido", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "observacaoStatus", ignore = true)
    @Mapping(target = "idUsuarioStatus", ignore = true)
    @Mapping(target = "dataAtualizacaoStatus", ignore = true)
    @Mapping(target = "dataConclusao", ignore = true)
    void atualizar(PedidoUpdate dto, @MappingTarget Pedido pedido);

    // Nomes vêm do UsuarioService; itens e totais, do PedidoItemService
    PedidoLinha toLinha(Pedido pedido, String nomeSolicitante, long totalItens);

    PedidoDetalhe toDetalhe(Pedido pedido, String nomeSolicitante, String respondidoPor, List<PedidoItemDetalhe> itens);
}
