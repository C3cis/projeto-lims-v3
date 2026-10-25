package cbpf.lims.pedido.service;

import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cbpf.lims.equipamento.service.EquipamentoService;
import cbpf.lims.pedido.dto.request.PedidoItemCreate;
import cbpf.lims.pedido.dto.response.PedidoItemDetalhe;
import cbpf.lims.pedido.entity.Pedido;
import cbpf.lims.pedido.entity.PedidoItem;
import cbpf.lims.pedido.enums.TipoPedido;
import cbpf.lims.pedido.mapper.PedidoItemMapper;
import cbpf.lims.pedido.repository.PedidoItemRepository.TotalItensPorPedido;
import cbpf.lims.pedido.repository.PedidoItemRepository;
import cbpf.lims.shared.exception.RequisicaoInvalidaException;
import lombok.RequiredArgsConstructor;

// Dono de PEDIDO_ITEM_13. Chamado pelo PedidoService, dentro da transação dele; não chama o PedidoService de volta.
@Service
@RequiredArgsConstructor
public class PedidoItemService {

    private final PedidoItemRepository itemRepository;
    private final PedidoItemMapper itemMapper;
    private final EquipamentoService equipamentoService;

    @Transactional
    public void criarItens(Pedido pedido, List<PedidoItemCreate> dtos) {
        validar(pedido.getTipoPedido(), dtos);
        gravar(pedido, dtos);
    }

    // Edição do pedido: a lista enviada substitui a atual (valida antes de apagar)
    @Transactional
    public void substituirItens(Pedido pedido, List<PedidoItemCreate> dtos) {
        validar(pedido.getTipoPedido(), dtos);
        itemRepository.deleteByPedidoId(pedido.getId());
        itemRepository.flush();
        gravar(pedido, dtos);
    }

    @Transactional(readOnly = true)
    public List<PedidoItemDetalhe> listarDetalhes(Integer idPedido) {
        return paraDetalhes(itemRepository.findByPedidoIdOrderByIdAsc(idPedido));
    }

    // Itens de vários pedidos numa consulta só, agrupados por pedido (relatório)
    @Transactional(readOnly = true)
    public Map<Integer, List<PedidoItemDetalhe>> listarDetalhesPorPedidos(Collection<Integer> idsPedido) {
        if (idsPedido.isEmpty()) {
            return Map.of();
        }
        List<PedidoItem> itens = itemRepository.findByPedidoIdInOrderByIdAsc(idsPedido);
        List<PedidoItemDetalhe> detalhes = paraDetalhes(itens);
        // getPedido().getId() não carrega o pedido: o ID já está no proxy
        Map<Integer, List<PedidoItemDetalhe>> porPedido = new HashMap<>();
        for (int i = 0; i < itens.size(); i++) {
            porPedido.computeIfAbsent(itens.get(i).getPedido().getId(), id -> new ArrayList<>()).add(detalhes.get(i));
        }
        return porPedido;
    }

    // Nomes dos equipamentos buscados de uma vez
    private List<PedidoItemDetalhe> paraDetalhes(List<PedidoItem> itens) {
        Map<Integer, String> nomes = equipamentoService.buscarIdentificacoes(itens.stream()
                .map(PedidoItem::getIdEquipamento)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet()));
        return itens.stream()
                .map(item -> itemMapper.toDetalhe(item, nomes.get(item.getIdEquipamento())))
                .toList();
    }

    // Relatório: pedidos que têm algum item com este modelo de equipamento
    @Transactional(readOnly = true)
    public List<Integer> buscarIdsPedidoPorEquipamento(Integer idEquipamento) {
        return itemRepository.buscarIdsPedidoPorEquipamento(idEquipamento);
    }

    // Total de itens de vários pedidos numa consulta só (listagens)
    @Transactional(readOnly = true)
    public Map<Integer, Long> contarPorPedido(Collection<Integer> idsPedido) {
        if (idsPedido.isEmpty()) {
            return Map.of();
        }
        return itemRepository.contarPorPedido(idsPedido).stream()
                .collect(Collectors.toMap(TotalItensPorPedido::getIdPedido, TotalItensPorPedido::getTotal));
    }

    // EQUIPAMENTO exige idEquipamento em todo item; USO_GERAL exige descricaoItem.
    // Todo equipamento citado precisa existir (404) e estar ATIVO (409).
    private void validar(TipoPedido tipo, List<PedidoItemCreate> dtos) {
        for (PedidoItemCreate dto : dtos) {
            if (tipo == TipoPedido.EQUIPAMENTO && dto.idEquipamento() == null) {
                throw new RequisicaoInvalidaException("Pedido de EQUIPAMENTO: todo item precisa de idEquipamento");
            }
            if (tipo == TipoPedido.USO_GERAL && (dto.descricaoItem() == null || dto.descricaoItem().isBlank())) {
                throw new RequisicaoInvalidaException("Pedido de USO_GERAL: todo item precisa de descricaoItem");
            }
        }
        List<Integer> idsEquipamento = dtos.stream()
                .map(PedidoItemCreate::idEquipamento)
                .filter(Objects::nonNull)
                .distinct()
                .toList();
        if (!idsEquipamento.isEmpty()) {
            equipamentoService.verificarAtivos(idsEquipamento);
        }
    }

    private void gravar(Pedido pedido, List<PedidoItemCreate> dtos) {
        List<PedidoItem> itens = dtos.stream()
                .map(dto -> {
                    PedidoItem item = itemMapper.toEntity(dto);
                    item.setPedido(pedido);
                    return item;
                })
                .toList();
        itemRepository.saveAll(itens);
    }
}
