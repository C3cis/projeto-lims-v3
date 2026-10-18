package cbpf.lims.pedido.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SourceType;

import cbpf.lims.pedido.enums.StatusPedido;
import cbpf.lims.pedido.enums.TipoPedido;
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

// Os itens ficam em PEDIDO_ITEM_13 e são gravados pelo PedidoItemService (dono daquela tabela)
@Entity
@Table(name = "PEDIDO_12", catalog = "lims_pedidos")
@Getter
@Setter
@NoArgsConstructor
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID_PEDIDO_12")
    private Integer id;

    // Solicitante: USUARIO_02 (lims_usuarios), só o ID
    @Column(name = "ID_USUARIO_12", updatable = false)
    private Integer idUsuario;

    @Enumerated(EnumType.STRING)
    @Column(name = "TIPO_PEDIDO_12", nullable = false, length = 30)
    private TipoPedido tipoPedido;

    @Column(name = "DESCRICAO_12")
    private String descricao;

    @CreationTimestamp(source = SourceType.DB)
    @Column(name = "DATA_PEDIDO_12", nullable = false, updatable = false)
    private LocalDateTime dataPedido;

    @Enumerated(EnumType.STRING)
    @Column(name = "STATUS_12", nullable = false, length = 30)
    private StatusPedido status;

    @Enumerated(EnumType.STRING)
    @Column(name = "PRIORIDADE_12", nullable = false, length = 20)
    private Prioridade prioridade;

    // Resposta do pedido (decisão de 18/10: guardada aqui e exposta como observacaoStatus)
    @Column(name = "OBSERVACAO_STATUS_12")
    private String observacaoStatus;

    // Quem respondeu, aprovou, reprovou ou concluiu: USUARIO_02, só o ID
    @Column(name = "ID_USUARIO_STATUS_12")
    private Integer idUsuarioStatus;

    @Column(name = "DATA_ATUALIZACAO_STATUS_12")
    private LocalDateTime dataAtualizacaoStatus;

    @Column(name = "DATA_CONCLUSAO_12")
    private LocalDateTime dataConclusao;
}
