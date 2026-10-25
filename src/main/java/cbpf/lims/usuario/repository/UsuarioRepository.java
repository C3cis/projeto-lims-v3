package cbpf.lims.usuario.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import cbpf.lims.usuario.entity.Usuario;
import cbpf.lims.usuario.enums.StatusUsuario;

public interface UsuarioRepository extends JpaRepository<Usuario, Integer> {

    boolean existsByEmail(String email);

    boolean existsByEmailAndIdNot(String email, Integer id);

    Optional<Usuario> findByEmail(String email);

    List<Usuario> findByStatusOrderByNomeAsc(StatusUsuario status);

    long countByStatus(StatusUsuario status);

    @Query("""
            select u from Usuario u
            join fetch u.perfil
            where (:nome is null or lower(u.nome) like lower(concat('%', :nome, '%')))
              and (:email is null or lower(u.email) like lower(concat('%', :email, '%')))
              and (:status is null or u.status = :status)
            order by u.nome
            """)
    List<Usuario> buscarComFiltros(String nome, String email, StatusUsuario status);
}
