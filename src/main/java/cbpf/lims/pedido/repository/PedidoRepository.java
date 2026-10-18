package cbpf.lims.pedido.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import cbpf.lims.pedido.entity.Pedido;
import cbpf.lims.pedido.enums.StatusPedido;

public interface PedidoRepository extends JpaRepository<Pedido, Integer> {

    // Filtros opcionais: parâmetro nulo não filtra
    @Query("""
            select p from Pedido p
            where (:status is null or p.status = :status)
              and (:idUsuario is null or p.idUsuario = :idUsuario)
            order by p.dataPedido desc, p.id desc
            """)
    List<Pedido> buscar(StatusPedido status, Integer idUsuario);
}
