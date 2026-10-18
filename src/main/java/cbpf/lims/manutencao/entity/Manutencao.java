package cbpf.lims.manutencao.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SourceType;
import org.hibernate.annotations.UpdateTimestamp;

import cbpf.lims.manutencao.enums.StatusManutencao;
import cbpf.lims.manutencao.enums.TipoManutencao;
import cbpf.lims.shared.enums.Prioridade;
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

// Schema próprio (lims_manutencao): unidade e usuários vivem em outros schemas,
// então são só IDs (sem FK e sem @ManyToOne), validados pelos Services donos
@Entity
@Table(name = "MANUTENCAO_11", catalog = "lims_manutencao")
@Getter
@Setter
@NoArgsConstructor
public class Manutencao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID_MANUTENCAO_11")
    private Integer id;

    // EQUIPAMENTO_UNIDADE_09 (lims_equipamentos), validado pelo EquipamentoUnidadeService
    @Column(name = "ID_UNIDADE_11", nullable = false)
    private Integer idUnidade;

    // USUARIO_02 (lims_usuarios), validado pelo UsuarioService
    @Column(name = "ID_USUARIO_RESPONSAVEL_11")
    private Integer idUsuarioResponsavel;

    @Enumerated(EnumType.STRING)
    @Column(name = "TIPO_11", nullable = false, length = 30)
    private TipoManutencao tipo;

    @Column(name = "DATA_INICIO_11")
    private LocalDateTime dataInicio;

    @Column(name = "DATA_FIM_11")
    private LocalDateTime dataFim;

    @Column(name = "DATA_PROXIMA_PREVENTIVA_11")
    private LocalDate dataProximaPreventiva;

    @Enumerated(EnumType.STRING)
    @Column(name = "STATUS_11", nullable = false, length = 30)
    private StatusManutencao status;

    @Enumerated(EnumType.STRING)
    @Column(name = "PRIORIDADE_11", nullable = false, length = 20)
    private Prioridade prioridade;

    @Column(name = "DESCRICAO_11")
    private String descricao;

    @Column(name = "NOTAS_TECNICAS_11")
    private String notasTecnicas;

    @CreationTimestamp(source = SourceType.DB)
    @Column(name = "DATA_CRIACAO_11", nullable = false, updatable = false)
    private LocalDateTime dataCriacao;

    @Column(name = "ID_USUARIO_CRIACAO_11", updatable = false)
    private Integer idUsuarioCriacao;

    @UpdateTimestamp(source = SourceType.DB)
    @Column(name = "DATA_ATUALIZACAO_11", nullable = false)
    private LocalDateTime dataAtualizacao;

    @Column(name = "ID_USUARIO_ATUALIZACAO_11")
    private Integer idUsuarioAtualizacao;
}
