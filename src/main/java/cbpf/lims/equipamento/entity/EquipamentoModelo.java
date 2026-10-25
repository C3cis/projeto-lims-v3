package cbpf.lims.equipamento.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SourceType;
import org.hibernate.annotations.UpdateTimestamp;

import cbpf.lims.equipamento.enums.StatusEquipamento;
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
@Table(name = "EQUIPAMENTO_MODELO_07", catalog = "lims_equipamentos")
@Getter
@Setter
@NoArgsConstructor
public class EquipamentoModelo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID_EQUIPAMENTO_07")
    private Integer id;

    @Column(name = "NOME_07", nullable = false, length = 100)
    private String nome;

    @Column(name = "MODELO_07", length = 100)
    private String modelo;

    @Column(name = "FABRICANTE_07", length = 100)
    private String fabricante;

    // Texto livre (decisão de 18/10)
    @Column(name = "TIPO_07", length = 50)
    private String tipo;

    @Column(name = "DESCRICAO_07")
    private String descricao;

    // Mesmo schema: FK real e @ManyToOne (opcional)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_FORNECEDOR_07")
    private Fornecedor fornecedor;

    @Enumerated(EnumType.STRING)
    @Column(name = "STATUS_07", nullable = false, length = 20)
    private StatusEquipamento status;

    @CreationTimestamp(source = SourceType.DB)
    @Column(name = "DATA_CRIACAO_07", nullable = false, updatable = false)
    private LocalDateTime dataCriacao;

    // Auditoria: USUARIO_02 está em outro schema, então só o ID (sem FK)
    @Column(name = "ID_USUARIO_CRIACAO_07", updatable = false)
    private Integer idUsuarioCriacao;

    @UpdateTimestamp(source = SourceType.DB)
    @Column(name = "DATA_ATUALIZACAO_07", nullable = false)
    private LocalDateTime dataAtualizacao;

    @Column(name = "ID_USUARIO_ATUALIZACAO_07")
    private Integer idUsuarioAtualizacao;

    // Identificação legível nas telas: nome + modelo ("Fone de ouvido HD-200"); sem modelo, só o nome.
    // Não é coluna: o mapeamento JPA é pelos campos, então este getter é ignorado pelo Hibernate.
    public String getIdentificacao() {
        return modelo == null || modelo.isBlank() ? nome : nome + " " + modelo;
    }
}
