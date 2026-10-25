package cbpf.lims.manutencao.repository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import cbpf.lims.manutencao.entity.Manutencao;
import cbpf.lims.manutencao.enums.StatusManutencao;
import cbpf.lims.shared.enums.Prioridade;

public interface ManutencaoRepository extends JpaRepository<Manutencao, Integer> {

    List<Manutencao> findAllByOrderByDataInicioDesc();

    List<Manutencao> findByPrioridadeAndStatusInOrderByDataInicioDesc(Prioridade prioridade, Collection<StatusManutencao> status);

    List<Manutencao> findByStatusOrderByDataInicioDesc(StatusManutencao status);

    List<Manutencao> findByStatusInAndDataAgendamentoBetweenOrderByDataAgendamentoAsc(
            Collection<StatusManutencao> status, LocalDate inicio, LocalDate fim);

    long countByPrioridadeAndStatusIn(Prioridade prioridade, Collection<StatusManutencao> status);

    long countByStatus(StatusManutencao status);

    List<Manutencao> findByIdUnidadeInOrderByDataInicioDesc(Collection<Integer> idsUnidade);

    long countByStatusInAndDataAgendamentoBetween(Collection<StatusManutencao> status, LocalDate inicio, LocalDate fim);
}
