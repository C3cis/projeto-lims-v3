package cbpf.lims.equipamento.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import cbpf.lims.equipamento.entity.EquipamentoModelo;
import cbpf.lims.equipamento.enums.StatusEquipamento;

public interface EquipamentoRepository extends JpaRepository<EquipamentoModelo, Integer> {

    List<EquipamentoModelo> findByStatusOrderByNomeAsc(StatusEquipamento status);

    long countByStatus(StatusEquipamento status);
}
