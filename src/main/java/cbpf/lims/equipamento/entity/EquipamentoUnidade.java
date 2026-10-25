package cbpf.lims.equipamento.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SourceType;
import org.hibernate.annotations.UpdateTimestamp;

import cbpf.lims.equipamento.enums.StatusUnidade;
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
@Table(name = "EQUIPAMENTO_UNIDADE_09", catalog = "lims_equipamentos")
@Getter
@Setter
@NoArgsConstructor
public class EquipamentoUnidade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID_UNIDADE_09")
    private Integer id;

    // Montado depois do primeiro save, porque usa o ID (por isso a coluna aceita NULL)
    @Column(name = "NUMERO_SERIE_09", length = 100)
    private String numeroSerie;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ID_EQUIPAMENTO_09", nullable = false)
    private EquipamentoModelo equipamento;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_LOCALIZACAO_09")
    private Localizacao localizacao;

    @Column(name = "DATA_AQUISICAO_09")
    private LocalDate dataAquisicao;

    @Enumerated(EnumType.STRING)
    @Column(name = "STATUS_09", nullable = false, length = 30)
    private StatusUnidade status;

    @CreationTimestamp(source = SourceType.DB)
    @Column(name = "DATA_CRIACAO_09", nullable = false, updatable = false)
    private LocalDateTime dataCriacao;

    @Column(name = "ID_USUARIO_CRIACAO_09", updatable = false)
    private Integer idUsuarioCriacao;

    @UpdateTimestamp(source = SourceType.DB)
    @Column(name = "DATA_ATUALIZACAO_09", nullable = false)
    private LocalDateTime dataAtualizacao;

    @Column(name = "ID_USUARIO_ATUALIZACAO_09")
    private Integer idUsuarioAtualizacao;

    // Identificação legível da unidade: "FO-2604 · Fone de ouvido HD-200" (não é coluna)
    public String getIdentificacao() {
        return numeroSerie + " · " + equipamento.getIdentificacao();
    }
}
