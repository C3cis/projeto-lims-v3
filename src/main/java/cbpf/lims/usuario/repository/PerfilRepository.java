package cbpf.lims.usuario.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import cbpf.lims.usuario.entity.Perfil;

public interface PerfilRepository extends JpaRepository<Perfil, Integer> {

    List<Perfil> findAllByOrderByNomePerfilAsc();

    boolean existsByNomePerfil(String nomePerfil);

    // Na edição, o próprio perfil não conta como nome repetido
    boolean existsByNomePerfilAndIdNot(String nomePerfil, Integer id);
}
