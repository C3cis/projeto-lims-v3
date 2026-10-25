package cbpf.lims.equipamento.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import cbpf.lims.equipamento.entity.EquipamentoUnidade;
import cbpf.lims.equipamento.enums.StatusUnidade;

public interface EquipamentoUnidadeRepository extends JpaRepository<EquipamentoUnidade, Integer> {

    // Tabela geral: uma linha por unidade, com modelo e localização na mesma consulta.
    // Parâmetro nulo não filtra.
    @Query("""
            select u from EquipamentoUnidade u
            join fetch u.equipamento e
            left join fetch u.localizacao
            where (:nome is null or lower(e.nome) like lower(concat('%', :nome, '%')))
              and (:fabricante is null or lower(e.fabricante) like lower(concat('%', :fabricante, '%')))
              and (:tipo is null or lower(e.tipo) like lower(concat('%', :tipo, '%')))
              and (:status is null or u.status = :status)
            order by e.nome, u.id
            """)
    List<EquipamentoUnidade> buscarTabelaGeral(String nome, String fabricante, String tipo, StatusUnidade status);

    @EntityGraph(attributePaths = {"equipamento", "localizacao"})
    List<EquipamentoUnidade> findByEquipamentoIdOrderByIdAsc(Integer idEquipamento);

    @EntityGraph(attributePaths = {"equipamento", "localizacao"})
    Optional<EquipamentoUnidade> findComDetalhesById(Integer id);

    long countByEquipamentoId(Integer idEquipamento);

    @EntityGraph(attributePaths = "equipamento")
    List<EquipamentoUnidade> findAllByOrderByIdAsc();

    @Query("""
            select u.equipamento.id as idEquipamento, count(u) as total
            from EquipamentoUnidade u
            where u.equipamento.id in :idsEquipamento
            group by u.equipamento.id
            """)
    List<TotalUnidadesPorModelo> contarPorModelos(Collection<Integer> idsEquipamento);

    interface TotalUnidadesPorModelo {

        Integer getIdEquipamento();

        long getTotal();
    }

    @EntityGraph(attributePaths = {"equipamento", "localizacao"})
    List<EquipamentoUnidade> findByIdIn(Collection<Integer> ids);
}
