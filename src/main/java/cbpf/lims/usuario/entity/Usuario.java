package cbpf.lims.usuario.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SourceType;
import org.hibernate.annotations.UpdateTimestamp;

import cbpf.lims.usuario.enums.StatusUsuario;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "USUARIO_02", catalog = "lims_usuarios")
@Getter
@Setter
@NoArgsConstructor
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID_USUARIO_02")
    private Integer id;

    @Column(name = "NOME_02", nullable = false, length = 100)
    private String nome;

    @Column(name = "EMAIL_02", nullable = false, length = 150)
    private String email;

    // Só o hash BCrypt; a senha em texto nunca é gravada nem devolvida
    @Column(name = "SENHA_HASH_02", nullable = false, length = 255)
    private String senhaHash;

    // Mesmo schema (lims_usuarios): FK real e @ManyToOne
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ID_PERFIL_02", nullable = false)
    private Perfil perfil;

    @Enumerated(EnumType.STRING)
    @Column(name = "STATUS_02", nullable = false, length = 20)
    private StatusUsuario status;

    @CreationTimestamp(source = SourceType.DB)
    @Column(name = "DATA_CRIACAO_02", nullable = false, updatable = false)
    private LocalDateTime dataCriacao;

    @UpdateTimestamp(source = SourceType.DB)
    @Column(name = "DATA_ATUALIZACAO_02", nullable = false)
    private LocalDateTime dataAtualizacao;
}
