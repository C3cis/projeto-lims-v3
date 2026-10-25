package cbpf.lims.pedido.service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Stream;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cbpf.lims.pedido.dto.list.PedidoLinha;
import cbpf.lims.pedido.dto.request.PedidoAprovacao;
import cbpf.lims.pedido.dto.request.PedidoCreate;
import cbpf.lims.pedido.dto.request.PedidoItemCreate;
import cbpf.lims.pedido.dto.request.PedidoResposta;
import cbpf.lims.pedido.dto.request.PedidoStatus;
import cbpf.lims.pedido.dto.request.PedidoUpdate;
import cbpf.lims.pedido.dto.response.PedidoDetalhe;
import cbpf.lims.pedido.dto.response.PedidoItemDetalhe;
import cbpf.lims.pedido.entity.Pedido;
import cbpf.lims.pedido.enums.StatusPedido;
import cbpf.lims.pedido.mapper.PedidoMapper;
import cbpf.lims.pedido.repository.PedidoRepository;
import cbpf.lims.shared.exception.AcessoNegadoException;
import cbpf.lims.shared.exception.RecursoNaoEncontradoException;
import cbpf.lims.shared.exception.RegraDeNegocioException;
import cbpf.lims.shared.exception.RequisicaoInvalidaException;
import cbpf.lims.shared.seguranca.UsuarioAtual;
import cbpf.lims.usuario.service.UsuarioService;
import lombok.RequiredArgsConstructor;

// Dono de PEDIDO_12. Ciclo: PENDENTE -> APROVADO ou REPROVADO (Gerente, /aprovacao) -> CONCLUIDO (Operador, /status)
@Service
@RequiredArgsConstructor
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final PedidoMapper pedidoMapper;
    private final PedidoItemService itemService;
    private final UsuarioService usuarioService;
    private final UsuarioAtual usuarioAtual;

    // Pedido e itens numa transação só: se um item falhar, nada é gravado
    @Transactional
    public PedidoDetalhe abrir(PedidoCreate dto) {
        Pedido pedido = pedidoMapper.toEntity(dto);
        pedido.setIdUsuario(usuarioAtual.getId());
        pedido.setStatus(StatusPedido.PENDENTE);
        pedidoRepository.save(pedido);
        itemService.criarItens(pedido, dto.itens());
        return montarDetalhe(pedido);
    }

    // Edição completa (a lista de itens substitui a atual): só o dono ou um Gerente, e só PENDENTE
    @Transactional
    public PedidoDetalhe atualizar(Integer id, PedidoUpdate dto) {
        Pedido pedido = buscarEditavel(id);
        pedidoMapper.atualizar(dto, pedido);
        itemService.substituirItens(pedido, dto.itens());
        return montarDetalhe(pedido);
    }

    // Acrescenta itens: mesmas regras da edição
    @Transactional
    public List<PedidoItemDetalhe> adicionarItens(Integer id, List<PedidoItemCreate> itens) {
        Pedido pedido = buscarEditavel(id);
        itemService.criarItens(pedido, itens);
        return itemService.listarDetalhes(id);
    }

    // Resposta do Gerente sem mudar o status
    @Transactional
    public PedidoDetalhe responder(Integer id, PedidoResposta dto) {
        Pedido pedido = buscarEntidade(id);
        pedido.setObservacaoStatus(dto.observacao());
        registrarQuemRespondeu(pedido);
        return montarDetalhe(pedido);
    }

    @Transactional
    public PedidoDetalhe decidir(Integer id, PedidoAprovacao dto) {
        Pedido pedido = buscarEntidade(id);
        if (pedido.getStatus() != StatusPedido.PENDENTE) {
            throw new RegraDeNegocioException("Só um pedido PENDENTE pode ser aprovado ou reprovado (status atual: "
                    + pedido.getStatus() + ")");
        }
        pedido.setStatus(StatusPedido.valueOf(dto.decisao().name()));
        if (dto.observacao() != null) {
            pedido.setObservacaoStatus(dto.observacao());
        }
        registrarQuemRespondeu(pedido);
        return montarDetalhe(pedido);
    }

    // O /status só conclui: aprovar e reprovar são exclusivos da /aprovacao (Gerente)
    @Transactional
    public PedidoDetalhe alterarStatus(Integer id, PedidoStatus dto) {
        if (dto.status() != StatusPedido.CONCLUIDO) {
            throw new RequisicaoInvalidaException("O /status só aceita CONCLUIDO; para aprovar ou reprovar use a /aprovacao");
        }
        Pedido pedido = buscarEntidade(id);
        if (pedido.getStatus() != StatusPedido.APROVADO) {
            throw new RegraDeNegocioException("Só um pedido APROVADO pode ser concluído (status atual: " + pedido.getStatus() + ")");
        }
        pedido.setStatus(StatusPedido.CONCLUIDO);
        pedido.setDataConclusao(agora());
        if (dto.observacao() != null) {
            pedido.setObservacaoStatus(dto.observacao());
        }
        registrarQuemRespondeu(pedido);
        return montarDetalhe(pedido);
    }

    @Transactional(readOnly = true)
    public List<PedidoLinha> listar(StatusPedido status) {
        return montarLinhas(pedidoRepository.buscar(status, null));
    }

    // Pedidos de quem está no X-Usuario-Id
    @Transactional(readOnly = true)
    public List<PedidoLinha> listarMeus(StatusPedido status) {
        return montarLinhas(pedidoRepository.buscar(status, usuarioAtual.getId()));
    }

    @Transactional(readOnly = true)
    public PedidoDetalhe buscarPorId(Integer id) {
        return montarDetalhe(buscarEntidade(id));
    }

    // Relatório: pedidos que citam o modelo de equipamento, do mais recente para o mais antigo
    @Transactional(readOnly = true)
    public List<PedidoDetalhe> listarDetalhesPorEquipamento(Integer idEquipamento) {
        List<Integer> ids = itemService.buscarIdsPedidoPorEquipamento(idEquipamento);
        List<Pedido> pedidos = pedidoRepository.findAllById(ids).stream()
                .sorted(Comparator.comparing(Pedido::getDataPedido).thenComparing(Pedido::getId).reversed())
                .toList();
        // Itens e nomes de todos os pedidos de uma vez, e não por pedido
        Map<Integer, List<PedidoItemDetalhe>> itens = itemService.listarDetalhesPorPedidos(ids);
        Map<Integer, String> nomes = usuarioService.buscarNomesParaExibicao(pedidos.stream()
                .flatMap(pedido -> Stream.of(pedido.getIdUsuario(), pedido.getIdUsuarioStatus()))
                .toList());
        return pedidos.stream()
                .map(pedido -> pedidoMapper.toDetalhe(pedido,
                        nomes.get(pedido.getIdUsuario()),
                        nomes.get(pedido.getIdUsuarioStatus()),
                        itens.getOrDefault(pedido.getId(), List.of())))
                .toList();
    }

    private Pedido buscarEditavel(Integer id) {
        Pedido pedido = buscarEntidade(id);
        if (!usuarioAtual.isGerente() && !Objects.equals(pedido.getIdUsuario(), usuarioAtual.getId())) {
            throw new AcessoNegadoException("Só quem abriu o pedido ou um Gerente pode editá-lo");
        }
        if (pedido.getStatus() != StatusPedido.PENDENTE) {
            throw new RegraDeNegocioException("Só pedidos PENDENTES podem ser editados (status atual: " + pedido.getStatus() + ")");
        }
        return pedido;
    }

    private void registrarQuemRespondeu(Pedido pedido) {
        pedido.setIdUsuarioStatus(usuarioAtual.getId());
        pedido.setDataAtualizacaoStatus(agora());
    }

    // Totais e nomes buscados uma vez por requisição, e não uma vez por linha
    private List<PedidoLinha> montarLinhas(List<Pedido> pedidos) {
        Map<Integer, Long> totais = itemService.contarPorPedido(pedidos.stream().map(Pedido::getId).toList());
        Map<Integer, String> nomes = usuarioService.buscarNomesParaExibicao(pedidos.stream().map(Pedido::getIdUsuario).toList());
        return pedidos.stream()
                .map(pedido -> pedidoMapper.toLinha(pedido,
                        nomes.get(pedido.getIdUsuario()),
                        totais.getOrDefault(pedido.getId(), 0L)))
                .toList();
    }

    private PedidoDetalhe montarDetalhe(Pedido pedido) {
        return pedidoMapper.toDetalhe(pedido,
                usuarioService.buscarNomeParaAuditoria(pedido.getIdUsuario()),
                usuarioService.buscarNomeParaAuditoria(pedido.getIdUsuarioStatus()),
                itemService.listarDetalhes(pedido.getId()));
    }

    // As colunas DATETIME guardam só segundos (e arredondam o resto): truncar evita que a resposta e o banco discordem
    private LocalDateTime agora() {
        return LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS);
    }

    private Pedido buscarEntidade(Integer id) {
        return pedidoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido não encontrado"));
    }
}
