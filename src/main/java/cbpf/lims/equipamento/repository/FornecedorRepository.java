package cbpf.lims.equipamento.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import cbpf.lims.equipamento.entity.Fornecedor;

public interface FornecedorRepository extends JpaRepository<Fornecedor, Integer> {

    List<Fornecedor> findAllByOrderByNomeAsc();
}
