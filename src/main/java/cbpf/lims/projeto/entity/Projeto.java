package cbpf.lims.projeto.entity;

import java.time.LocalDate;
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

// Sem auditoria de usuário: PROJETO_06 guarda só a data de criação
@Entity
@Table(name = "PROJETO_06", catalog = "lims_equipamentos")
@Getter
@Setter
@NoArgsConstructor
public class Projeto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID_PROJETO_06")
    private Integer id;

    @Column(name = "NOME_06", nullable = false, length = 100)
    private String nome;

    @Column(name = "DESCRICAO_06")
    private String descricao;

    @Column(name = "DATA_INICIO_06")
    private LocalDate dataInicio;

    @Column(name = "DATA_FIM_06")
    private LocalDate dataFim;

    @CreationTimestamp(source = SourceType.DB)
    @Column(name = "DATA_CRIACAO_06", nullable = false, updatable = false)
    private LocalDateTime dataCriacao;
}
