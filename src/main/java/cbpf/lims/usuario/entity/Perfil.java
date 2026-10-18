package cbpf.lims.usuario.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SourceType;

import cbpf.lims.usuario.enums.NivelAcesso;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "PERFIL_01", catalog = "lims_usuarios")
@Getter
@Setter
@NoArgsConstructor
public class Perfil {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID_PERFIL_01")
    private Integer id;

    @Column(name = "NOME_PERFIL_01", nullable = false, length = 50)
    private String nomePerfil;

    @Column(name = "DESCRICAO_01", length = 255)
    private String descricao;

    @Enumerated(EnumType.STRING)
    @Column(name = "NIVEL_ACESSO_01", nullable = false, length = 30)
    private NivelAcesso nivelAcesso;

    @CreationTimestamp(source = SourceType.DB)
    @Column(name = "DATA_CRIACAO_01", nullable = false, updatable = false)
    private LocalDateTime dataCriacao;
}
