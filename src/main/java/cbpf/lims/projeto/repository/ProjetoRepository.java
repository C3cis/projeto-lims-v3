package cbpf.lims.projeto.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import cbpf.lims.projeto.entity.Projeto;

public interface ProjetoRepository extends JpaRepository<Projeto, Integer> {

    List<Projeto> findAllByOrderByNomeAsc();
}
