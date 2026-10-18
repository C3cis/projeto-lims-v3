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
@Table(name = "FORNECEDOR_05", catalog = "lims_equipamentos")
@Getter
@Setter
@NoArgsConstructor
public class Fornecedor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID_FORNECEDOR_05")
    private Integer id;

    @Column(name = "NOME_05", nullable = false, length = 100)
    private String nome;

    @Column(name = "TELEFONE_05", length = 20)
    private String telefone;

    @Column(name = "EMAIL_05", length = 150)
    private String email;

    @CreationTimestamp(source = SourceType.DB)
    @Column(name = "DATA_CRIACAO_05", nullable = false, updatable = false)
    private LocalDateTime dataCriacao;
}
