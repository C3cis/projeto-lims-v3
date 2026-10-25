package cbpf.lims.projeto.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SourceType;

import cbpf.lims.equipamento.entity.EquipamentoUnidade;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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

// Vínculo projeto x unidade (PROJETO_EQUIPAMENTO_10, dono: ProjetoService). Mesmo schema: @ManyToOne nos dois lados.
@Entity
@Table(name = "PROJETO_EQUIPAMENTO_10", catalog = "lims_equipamentos")
@Getter
@Setter
@NoArgsConstructor
public class ProjetoEquipamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID_VINCULO_10")
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ID_PROJETO_10", nullable = false)
    private Projeto projeto;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ID_UNIDADE_10", nullable = false)
    private EquipamentoUnidade unidade;

    @CreationTimestamp(source = SourceType.DB)
    @Column(name = "DATA_VINCULACAO_10", nullable = false, updatable = false)
    private LocalDateTime dataVinculacao;
}
