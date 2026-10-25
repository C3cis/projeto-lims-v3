package cbpf.lims.pedido.entity;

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

@Entity
@Table(name = "PEDIDO_ITEM_13", catalog = "lims_pedidos")
@Getter
@Setter
@NoArgsConstructor
public class PedidoItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID_ITEM_13")
    private Integer id;

    // Mesmo schema: FK real e @ManyToOne
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ID_PEDIDO_13", nullable = false)
    private Pedido pedido;

    // EQUIPAMENTO_MODELO_07 (lims_equipamentos): só o ID, validado pelo EquipamentoService
    @Column(name = "ID_EQUIPAMENTO_13")
    private Integer idEquipamento;

    @Column(name = "DESCRICAO_ITEM_13", length = 255)
    private String descricaoItem;

    @Column(name = "QUANTIDADE_13", nullable = false)
    private Integer quantidade;

    @Column(name = "OBSERVACAO_13", length = 255)
    private String observacao;
}
