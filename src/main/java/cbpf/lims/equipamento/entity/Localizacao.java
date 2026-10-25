package cbpf.lims.equipamento.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SourceType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "LOCALIZACAO_04", catalog = "lims_equipamentos")
@Getter
@Setter
@NoArgsConstructor
public class Localizacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID_LOCALIZACAO_04")
    private Integer id;

    @Column(name = "NOME_SETOR_04", nullable = false, length = 100)
    private String nomeSetor;

    @Column(name = "DESCRICAO_04", length = 255)
    private String descricao;

    @CreationTimestamp(source = SourceType.DB)
    @Column(name = "DATA_CRIACAO_04", nullable = false, updatable = false)
    private LocalDateTime dataCriacao;
}
