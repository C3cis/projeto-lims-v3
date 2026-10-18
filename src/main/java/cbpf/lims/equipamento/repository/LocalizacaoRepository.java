package cbpf.lims.equipamento.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import cbpf.lims.equipamento.entity.Localizacao;

public interface LocalizacaoRepository extends JpaRepository<Localizacao, Integer> {

    List<Localizacao> findAllByOrderByNomeSetorAsc();
}
