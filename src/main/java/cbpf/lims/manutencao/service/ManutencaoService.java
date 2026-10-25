package cbpf.lims.manutencao.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Collection;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cbpf.lims.equipamento.dto.list.UnidadeItem;
import cbpf.lims.equipamento.dto.response.UnidadeDetalhe;
import cbpf.lims.equipamento.enums.StatusUnidade;
import cbpf.lims.equipamento.service.EquipamentoUnidadeService;
import cbpf.lims.manutencao.dto.list.ManutencaoItem;
import cbpf.lims.manutencao.dto.request.ManutencaoCreate;
import cbpf.lims.manutencao.dto.request.ManutencaoEncerrar;
import cbpf.lims.manutencao.dto.request.ManutencaoUpdate;
import cbpf.lims.manutencao.dto.response.ManutencaoContagem;
import cbpf.lims.manutencao.dto.response.ManutencaoDetalhe;
import cbpf.lims.manutencao.entity.Manutencao;
import cbpf.lims.manutencao.enums.FiltroManutencao;
import cbpf.lims.manutencao.enums.StatusManutencao;
import cbpf.lims.manutencao.mapper.ManutencaoMapper;
import cbpf.lims.manutencao.repository.ManutencaoRepository;
import cbpf.lims.shared.enums.Prioridade;
import cbpf.lims.shared.exception.RecursoNaoEncontradoException;
import cbpf.lims.shared.exception.RegraDeNegocioException;
import cbpf.lims.shared.seguranca.UsuarioAtual;
import cbpf.lims.usuario.dto.response.UsuarioDetalhe;
import cbpf.lims.usuario.enums.StatusUsuario;
import cbpf.lims.usuario.service.UsuarioService;
import lombok.RequiredArgsConstructor;

// Dono de MANUTENCAO_11. Unidade e usuários são conferidos pelos Services donos, nunca pelos repositories deles.
@Service
@RequiredArgsConstructor
public class ManutencaoService {

    // "Próximas preventivas": de hoje até daqui a 30 dias (decisão de 18/10)
    public static final int JANELA_PREVENTIVAS_DIAS = 30;

    private static final Set<StatusManutencao> EM_ABERTO = EnumSet.of(StatusManutencao.ABERTA, StatusManutencao.EM_ANDAMENTO);
    private static final Set<StatusUnidade> UNIDADE_INDISPONIVEL = EnumSet.of(StatusUnidade.EM_MANUTENCAO, StatusUnidade.RECICLADA);

    private final ManutencaoRepository manutencaoRepository;
    private final ManutencaoMapper manutencaoMapper;
    private final EquipamentoUnidadeService unidadeService;
    private final UsuarioService usuarioService;
    private final UsuarioAtual usuarioAtual;

    // Abre o chamado e passa a unidade para EM_MANUTENCAO na mesma transação
    @Transactional
    public ManutencaoDetalhe abrir(ManutencaoCreate dto) {
        UnidadeDetalhe unidade = unidadeService.buscarPorId(dto.idUnidade());
        if (UNIDADE_INDISPONIVEL.contains(unidade.status())) {
            throw new RegraDeNegocioException("A unidade " + unidade.numeroSerie() + " está " + unidade.status()
                    + " e não pode receber um novo chamado");
        }
        validarResponsavel(dto.idUsuarioResponsavel());

        Manutencao manutencao = manutencaoMapper.toEntity(dto);
        manutencao.setStatus(StatusManutencao.ABERTA);
        manutencao.setDataInicio(agora());
        // Na criação, quem abriu também é o último editor (a auditoria nunca fica vazia)
        manutencao.setIdUsuarioCriacao(usuarioAtual.getId());
        manutencao.setIdUsuarioAtualizacao(usuarioAtual.getId());
        manutencaoRepository.save(manutencao);

        unidadeService.alterarStatus(dto.idUnidade(), StatusUnidade.EM_MANUTENCAO);
        return montarDetalhe(manutencao);
    }

    @Transactional
    public ManutencaoDetalhe iniciar(Integer id) {
        Manutencao manutencao = buscarEntidade(id);
        if (manutencao.getStatus() != StatusManutencao.ABERTA) {
            throw new RegraDeNegocioException("Só um chamado ABERTA pode ser iniciado (status atual: " + manutencao.getStatus() + ")");
        }
        manutencao.setStatus(StatusManutencao.EM_ANDAMENTO);
        return salvarComAuditoria(manutencao);
    }

    // Conclui o chamado e devolve a unidade para DISPONIVEL na mesma transação
    @Transactional
    public ManutencaoDetalhe encerrar(Integer id, ManutencaoEncerrar dto) {
        Manutencao manutencao = buscarEmAberto(id);
        manutencao.setStatus(StatusManutencao.CONCLUIDA);
        manutencao.setNotasTecnicas(dto.notasTecnicas());
        manutencao.setDataFim(agora());
        unidadeService.alterarStatus(manutencao.getIdUnidade(), StatusUnidade.DISPONIVEL);
        return salvarComAuditoria(manutencao);
    }

    // Cancela o chamado e devolve a unidade para DISPONIVEL na mesma transação
    @Transactional
    public ManutencaoDetalhe cancelar(Integer id) {
        Manutencao manutencao = buscarEmAberto(id);
        manutencao.setStatus(StatusManutencao.CANCELADA);
        manutencao.setDataFim(agora());
        unidadeService.alterarStatus(manutencao.getIdUnidade(), StatusUnidade.DISPONIVEL);
        return salvarComAuditoria(manutencao);
    }

    // Vale em qualquer status: é ao concluir uma preventiva que se marca a próxima
    @Transactional
    public ManutencaoDetalhe atualizar(Integer id, ManutencaoUpdate dto) {
        Manutencao manutencao = buscarEntidade(id);
        validarResponsavel(dto.idUsuarioResponsavel());
        manutencaoMapper.atualizar(dto, manutencao);
        return salvarComAuditoria(manutencao);
    }

    @Transactional(readOnly = true)
    public ManutencaoDetalhe buscarPorId(Integer id) {
        return montarDetalhe(buscarEntidade(id));
    }

    @Transactional(readOnly = true)
    public List<ManutencaoItem> listar(String filtro) {
        List<Manutencao> manutencoes = switch (FiltroManutencao.deTexto(filtro)) {
            case TOTAL -> manutencaoRepository.findAllByOrderByDataInicioDesc();
            case URGENTES -> manutencaoRepository.findByPrioridadeAndStatusInOrderByDataInicioDesc(Prioridade.URGENTE, EM_ABERTO);
            case ANDAMENTO -> manutencaoRepository.findByStatusOrderByDataInicioDesc(StatusManutencao.EM_ANDAMENTO);
            case PROXIMOS -> buscarProximasPreventivas();
        };
        return montarItens(manutencoes);
    }

    @Transactional(readOnly = true)
    public List<ManutencaoItem> listarProximasPreventivas() {
        return montarItens(buscarProximasPreventivas());
    }

    @Transactional(readOnly = true)
    public ManutencaoContagem contar() {
        LocalDate hoje = LocalDate.now();
        return new ManutencaoContagem(
                manutencaoRepository.count(),
                manutencaoRepository.countByPrioridadeAndStatusIn(Prioridade.URGENTE, EM_ABERTO),
                manutencaoRepository.countByStatus(StatusManutencao.EM_ANDAMENTO),
                manutencaoRepository.countByDataProximaPreventivaBetween(hoje, hoje.plusDays(JANELA_PREVENTIVAS_DIAS)));
    }

    // Relatório: chamados de várias unidades, com unidade e nomes buscados de uma vez
    @Transactional(readOnly = true)
    public List<ManutencaoDetalhe> listarDetalhesPorUnidades(Collection<Integer> idsUnidade) {
        if (idsUnidade.isEmpty()) {
            return List.of();
        }
        List<Manutencao> manutencoes = manutencaoRepository.findByIdUnidadeInOrderByDataInicioDesc(idsUnidade);
        Map<Integer, UnidadeItem> unidades = unidadeService.buscarResumos(idsUnidade);
        Map<Integer, String> nomes = usuarioService.buscarNomesParaExibicao(manutencoes.stream()
                .flatMap(m -> Stream.of(m.getIdUsuarioResponsavel(), m.getIdUsuarioCriacao(), m.getIdUsuarioAtualizacao()))
                .toList());
        return manutencoes.stream()
                .map(manutencao -> {
                    UnidadeItem unidade = unidades.get(manutencao.getIdUnidade());
                    return manutencaoMapper.toDetalhe(manutencao,
                            unidade == null ? null : unidade.numeroSerie(),
                            unidade == null ? null : unidade.equipamento(),
                            nomes.get(manutencao.getIdUsuarioResponsavel()),
                            nomes.get(manutencao.getIdUsuarioCriacao()),
                            nomes.get(ultimoEditor(manutencao)));
                })
                .toList();
    }

    private List<Manutencao> buscarProximasPreventivas() {
        LocalDate hoje = LocalDate.now();
        return manutencaoRepository.findByDataProximaPreventivaBetweenOrderByDataProximaPreventivaAsc(
                hoje, hoje.plusDays(JANELA_PREVENTIVAS_DIAS));
    }

    // Responsável é obrigatório (DTO): precisa existir (404) e estar ATIVO (409)
    private void validarResponsavel(Integer idResponsavel) {
        UsuarioDetalhe responsavel = usuarioService.buscarPorId(idResponsavel);
        if (responsavel.status() != StatusUsuario.ATIVO) {
            throw new RegraDeNegocioException("O responsável " + responsavel.nome() + " não está ATIVO");
        }
    }

    private ManutencaoDetalhe salvarComAuditoria(Manutencao manutencao) {
        manutencao.setIdUsuarioAtualizacao(usuarioAtual.getId());
        // saveAndFlush grava agora, para a resposta já trazer a DATA_ATUALIZACAO_11 do banco
        return montarDetalhe(manutencaoRepository.saveAndFlush(manutencao));
    }

    // Unidades e nomes buscados uma vez por requisição, e não uma vez por linha
    private List<ManutencaoItem> montarItens(List<Manutencao> manutencoes) {
        Map<Integer, UnidadeItem> unidades = unidadeService.buscarResumos(
                manutencoes.stream().map(Manutencao::getIdUnidade).toList());
        Map<Integer, String> nomes = usuarioService.buscarNomesParaExibicao(
                manutencoes.stream().map(Manutencao::getIdUsuarioResponsavel).toList());
        return manutencoes.stream()
                .map(manutencao -> {
                    UnidadeItem unidade = unidades.get(manutencao.getIdUnidade());
                    return manutencaoMapper.toItem(manutencao,
                            unidade == null ? null : unidade.numeroSerie(),
                            unidade == null ? null : unidade.equipamento(),
                            nomes.get(manutencao.getIdUsuarioResponsavel()));
                })
                .toList();
    }

    private ManutencaoDetalhe montarDetalhe(Manutencao manutencao) {
        UnidadeDetalhe unidade = unidadeService.buscarPorId(manutencao.getIdUnidade());
        return manutencaoMapper.toDetalhe(manutencao, unidade.numeroSerie(), unidade.equipamento(),
                usuarioService.buscarNomeParaAuditoria(manutencao.getIdUsuarioResponsavel()),
                usuarioService.buscarNomeParaAuditoria(manutencao.getIdUsuarioCriacao()),
                usuarioService.buscarNomeParaAuditoria(ultimoEditor(manutencao)));
    }

    // Registros antigos, criados antes de a abertura preencher o último editor, mostram quem abriu
    private Integer ultimoEditor(Manutencao manutencao) {
        return manutencao.getIdUsuarioAtualizacao() != null ? manutencao.getIdUsuarioAtualizacao() : manutencao.getIdUsuarioCriacao();
    }

    // As colunas DATETIME guardam só segundos (e arredondam o resto): truncar evita que a resposta e o banco discordem
    private LocalDateTime agora() {
        return LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS);
    }

    private Manutencao buscarEmAberto(Integer id) {
        Manutencao manutencao = buscarEntidade(id);
        if (!EM_ABERTO.contains(manutencao.getStatus())) {
            throw new RegraDeNegocioException("O chamado já está " + manutencao.getStatus());
        }
        return manutencao;
    }

    private Manutencao buscarEntidade(Integer id) {
        return manutencaoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Chamado de manutenção não encontrado"));
    }
}
