package cbpf.lims.equipamento.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import cbpf.lims.equipamento.entity.EquipamentoModelo;
import cbpf.lims.equipamento.enums.StatusEquipamento;

public interface EquipamentoRepository extends JpaRepository<EquipamentoModelo, Integer> {

    List<EquipamentoModelo> findByStatusOrderByNomeAsc(StatusEquipamento status);

    long countByStatus(StatusEquipamento status);

    // Filtros opcionais: parâmetro nulo não filtra. O fornecedor vem na mesma consulta.
    @Query("""
            select e from EquipamentoModelo e
            left join fetch e.fornecedor
            where (:nome is null or lower(e.nome) like lower(concat('%', :nome, '%')))
              and (:fabricante is null or lower(e.fabricante) like lower(concat('%', :fabricante, '%')))
              and (:tipo is null or lower(e.tipo) like lower(concat('%', :tipo, '%')))
              and (:status is null or e.status = :status)
            order by e.nome, e.id
            """)
    List<EquipamentoModelo> buscarComFiltros(String nome, String fabricante, String tipo, StatusEquipamento status);
}
