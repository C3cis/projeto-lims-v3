package cbpf.lims.projeto.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import cbpf.lims.projeto.entity.Projeto;

public interface ProjetoRepository extends JpaRepository<Projeto, Integer> {

    List<Projeto> findAllByOrderByNomeAsc();

    // Contagens em PROJETO_EQUIPAMENTO_10 (tabela do ProjetoService) com SQL nativo, porque a entidade
    // do vínculo depende de EquipamentoUnidade, que entra na Semana 3. Aí estas consultas viram JPQL.
    @Query(value = """
            select count(*) from lims_equipamentos.PROJETO_EQUIPAMENTO_10
            where ID_PROJETO_10 = :idProjeto
            """, nativeQuery = true)
    long contarUnidadesVinculadas(Integer idProjeto);

    @Query(value = """
            select ID_PROJETO_10 as idProjeto, count(*) as total
            from lims_equipamentos.PROJETO_EQUIPAMENTO_10
            group by ID_PROJETO_10
            """, nativeQuery = true)
    List<TotalUnidadesPorProjeto> contarUnidadesPorProjeto();

    // Projeção do Spring Data: cada linha da consulta acima vira um objeto com estes getters
    interface TotalUnidadesPorProjeto {

        Integer getIdProjeto();

        long getTotal();
    }
}
