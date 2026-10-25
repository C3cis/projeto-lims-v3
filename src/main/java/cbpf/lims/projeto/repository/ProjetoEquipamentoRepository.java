package cbpf.lims.projeto.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import cbpf.lims.projeto.entity.ProjetoEquipamento;

public interface ProjetoEquipamentoRepository extends JpaRepository<ProjetoEquipamento, Integer> {

    long countByProjetoId(Integer idProjeto);

    @Query("select pe.unidade.id from ProjetoEquipamento pe where pe.projeto.id = :idProjeto")
    List<Integer> buscarIdsUnidadeVinculadas(Integer idProjeto);

    @EntityGraph(attributePaths = {"projeto", "unidade"})
    List<ProjetoEquipamento> findByUnidadeIdIn(Collection<Integer> idsUnidade);

    @EntityGraph(attributePaths = {"unidade", "unidade.equipamento"})
    List<ProjetoEquipamento> findByProjetoIdOrderByIdAsc(Integer idProjeto);

    @Query("""
            select pe.projeto.id as idProjeto, count(pe) as total
            from ProjetoEquipamento pe
            group by pe.projeto.id
            """)
    List<TotalUnidadesPorProjeto> contarUnidadesPorProjeto();

    @Query("""
            select distinct pe.unidade.equipamento.id as idModelo, pe.projeto.nome as nomeProjeto
            from ProjetoEquipamento pe
            where pe.unidade.equipamento.id in :idsModelo
            order by pe.projeto.nome
            """)
    List<ProjetoPorModelo> buscarProjetosPorModelos(Collection<Integer> idsModelo);

    interface ProjetoPorModelo {

        Integer getIdModelo();

        String getNomeProjeto();
    }

    interface TotalUnidadesPorProjeto {

        Integer getIdProjeto();

        long getTotal();
    }
}
