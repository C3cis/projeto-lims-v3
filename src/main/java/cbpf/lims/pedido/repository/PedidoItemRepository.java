package cbpf.lims.pedido.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import cbpf.lims.pedido.entity.PedidoItem;

public interface PedidoItemRepository extends JpaRepository<PedidoItem, Integer> {

    List<PedidoItem> findByPedidoIdOrderByIdAsc(Integer idPedido);

    List<PedidoItem> findByPedidoIdInOrderByIdAsc(Collection<Integer> idsPedido);

    @Query("select distinct i.pedido.id from PedidoItem i where i.idEquipamento = :idEquipamento")
    List<Integer> buscarIdsPedidoPorEquipamento(Integer idEquipamento);

    // Derivado (carrega e apaga cada item pelo ID). Um "delete" JPQL em lote vira o DELETE com apelido do MySQL,
    // que falha com "No database selected" porque a URL não fixa schema (o schema vem do catalog).
    void deleteByPedidoId(Integer idPedido);

    @Query("""
            select i.pedido.id as idPedido, count(i) as total
            from PedidoItem i
            where i.pedido.id in :idsPedido
            group by i.pedido.id
            """)
    List<TotalItensPorPedido> contarPorPedido(Collection<Integer> idsPedido);

    interface TotalItensPorPedido {

        Integer getIdPedido();

        long getTotal();
    }
}
