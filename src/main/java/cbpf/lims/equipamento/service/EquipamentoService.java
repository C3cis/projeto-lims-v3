package cbpf.lims.equipamento.service;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cbpf.lims.equipamento.dto.list.EquipamentoItem;
import cbpf.lims.equipamento.dto.list.UnidadeItem;
import cbpf.lims.equipamento.dto.request.EquipamentoCreate;
import cbpf.lims.equipamento.dto.request.EquipamentoDisparo;
import cbpf.lims.equipamento.dto.request.EquipamentoUpdate;
import cbpf.lims.equipamento.dto.response.EquipamentoContagem;
import cbpf.lims.equipamento.dto.response.EquipamentoDetalhe;
import cbpf.lims.equipamento.entity.EquipamentoModelo;
import cbpf.lims.equipamento.entity.EquipamentoUnidade;
import cbpf.lims.equipamento.entity.Fornecedor;
import cbpf.lims.equipamento.entity.Localizacao;
import cbpf.lims.equipamento.enums.StatusEquipamento;
import cbpf.lims.equipamento.enums.StatusUnidade;
import cbpf.lims.equipamento.mapper.EquipamentoMapper;
import cbpf.lims.equipamento.mapper.EquipamentoUnidadeMapper;
import cbpf.lims.equipamento.repository.EquipamentoRepository;
import cbpf.lims.projeto.service.ProjetoService;
import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.shared.exception.RecursoNaoEncontradoException;
import cbpf.lims.shared.exception.RegraDeNegocioException;
import cbpf.lims.shared.seguranca.UsuarioAtual;
import cbpf.lims.usuario.service.UsuarioService;
import lombok.RequiredArgsConstructor;

// Dono de EQUIPAMENTO_MODELO_07 e orquestrador do cadastro e do disparo das unidades
@Service
@RequiredArgsConstructor
public class EquipamentoService {

    private final EquipamentoRepository equipamentoRepository;
    private final EquipamentoMapper equipamentoMapper;
    private final EquipamentoUnidadeMapper unidadeMapper;
    private final EquipamentoUnidadeService unidadeService;
    private final FornecedorService fornecedorService;
    private final LocalizacaoService localizacaoService;
    private final ProjetoService projetoService;
    private final UsuarioService usuarioService;
    private final UsuarioAtual usuarioAtual;

    // Uma transação só: modelo, N unidades com número de série e vínculos com o projeto
    @Transactional
    public EquipamentoDetalhe criar(EquipamentoCreate dto) {
        Fornecedor fornecedor = buscarFornecedor(dto.idFornecedor());
        Localizacao localizacao = localizacaoService.buscarEntidade(dto.idLocalizacao());
        verificarProjeto(dto.idProjeto());

        EquipamentoModelo modelo = equipamentoMapper.toEntity(dto);
        modelo.setFornecedor(fornecedor);
        modelo.setStatus(StatusEquipamento.ATIVO);
        // Na criação, quem criou também é o último editor (a auditoria nunca fica vazia)
        modelo.setIdUsuarioCriacao(usuarioAtual.getId());
        modelo.setIdUsuarioAtualizacao(usuarioAtual.getId());
        equipamentoRepository.save(modelo);

        gerarUnidades(modelo, dto.quantidade(), localizacao, dto.idProjeto(), dto.dataAquisicao());
        return montarDetalhe(modelo);
    }

    // Acrescenta unidades a um modelo existente (409 se o modelo estiver inativo)
    @Transactional
    public List<UnidadeItem> disparar(Integer id, EquipamentoDisparo dto) {
        EquipamentoModelo modelo = buscarEntidade(id);
        if (modelo.getStatus() == StatusEquipamento.INATIVO) {
            throw new RegraDeNegocioException("Modelo inativo não recebe novas unidades");
        }
        Localizacao localizacao = localizacaoService.buscarEntidade(dto.idLocalizacao());
        verificarProjeto(dto.idProjeto());
        return unidadeMapper.toItens(gerarUnidades(modelo, dto.quantidade(), localizacao, dto.idProjeto(), dto.dataAquisicao()));
    }

    @Transactional(readOnly = true)
    public List<EquipamentoItem> listar(String nome, String fabricante, String tipo, StatusUnidade status) {
        return unidadeService.listarTabelaGeral(nome, fabricante, tipo, status);
    }

    // Select de modelos (por exemplo, itens de pedido): só os ATIVOS
    @Transactional(readOnly = true)
    public List<SelectItem> listarSelect() {
        return equipamentoMapper.toSelectItens(equipamentoRepository.findByStatusOrderByNomeAsc(StatusEquipamento.ATIVO));
    }

    @Transactional(readOnly = true)
    public EquipamentoDetalhe buscarPorId(Integer id) {
        return montarDetalhe(buscarEntidade(id));
    }

    @Transactional(readOnly = true)
    public List<UnidadeItem> listarUnidades(Integer id) {
        buscarEntidade(id);
        return unidadeService.listarPorModelo(id);
    }

    @Transactional(readOnly = true)
    public EquipamentoContagem contar() {
        return new EquipamentoContagem(
                equipamentoRepository.count(),
                equipamentoRepository.countByStatus(StatusEquipamento.ATIVO),
                equipamentoRepository.countByStatus(StatusEquipamento.INATIVO));
    }

    // Mesmos campos do cadastro: a localização passa para todas as unidades e o projeto (se vier)
    // vincula as que ainda não estão nele. A quantidade não muda aqui (é pelo disparo).
    @Transactional
    public EquipamentoDetalhe atualizar(Integer id, EquipamentoUpdate dto) {
        EquipamentoModelo modelo = buscarEntidade(id);
        Fornecedor fornecedor = buscarFornecedor(dto.idFornecedor());
        Localizacao localizacao = localizacaoService.buscarEntidade(dto.idLocalizacao());
        verificarProjeto(dto.idProjeto());

        equipamentoMapper.atualizar(dto, modelo);
        modelo.setFornecedor(fornecedor);
        modelo.setIdUsuarioAtualizacao(usuarioAtual.getId());

        List<EquipamentoUnidade> unidades = unidadeService.moverTodasParaLocalizacao(id, localizacao);
        if (dto.idProjeto() != null) {
            projetoService.vincularUnidades(dto.idProjeto(), unidades);
        }
        // saveAndFlush grava agora, para a resposta já trazer a DATA_ATUALIZACAO_07 do banco
        return montarDetalhe(equipamentoRepository.saveAndFlush(modelo));
    }

    // Inativa sem apagar: as unidades continuam no banco
    @Transactional
    public EquipamentoDetalhe inativar(Integer id) {
        EquipamentoModelo modelo = buscarEntidade(id);
        modelo.setStatus(StatusEquipamento.INATIVO);
        modelo.setIdUsuarioAtualizacao(usuarioAtual.getId());
        return montarDetalhe(equipamentoRepository.saveAndFlush(modelo));
    }

    // Relatório: modelos com filtros, com total de unidades e auditoria buscados de uma vez
    @Transactional(readOnly = true)
    public List<EquipamentoDetalhe> listarDetalhes(String nome, String fabricante, String tipo, StatusEquipamento status) {
        List<EquipamentoModelo> modelos = equipamentoRepository.buscarComFiltros(nome, fabricante, tipo, status);
        Map<Integer, Long> totais = unidadeService.contarPorModelos(modelos.stream().map(EquipamentoModelo::getId).toList());
        Map<Integer, String> nomes = usuarioService.buscarNomesParaExibicao(modelos.stream()
                .flatMap(modelo -> Stream.of(modelo.getIdUsuarioCriacao(), modelo.getIdUsuarioAtualizacao()))
                .toList());
        return modelos.stream()
                .map(modelo -> equipamentoMapper.toDetalhe(modelo,
                        totais.getOrDefault(modelo.getId(), 0L),
                        nomes.get(modelo.getIdUsuarioCriacao()),
                        nomes.get(ultimoEditor(modelo))))
                .toList();
    }

    // Usado pelo PedidoItemService: cada modelo precisa existir (404) e estar ATIVO (409)
    @Transactional(readOnly = true)
    public void verificarAtivos(Collection<Integer> ids) {
        Map<Integer, EquipamentoModelo> encontrados = equipamentoRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(EquipamentoModelo::getId, modelo -> modelo));
        for (Integer id : ids) {
            EquipamentoModelo modelo = encontrados.get(id);
            if (modelo == null) {
                throw new RecursoNaoEncontradoException("Equipamento " + id + " não encontrado");
            }
            if (modelo.getStatus() == StatusEquipamento.INATIVO) {
                throw new RegraDeNegocioException("O equipamento " + modelo.getNome() + " está inativo");
            }
        }
    }

    // Identificação ("Fone de ouvido HD-200") de vários modelos numa consulta só (itens de pedido)
    @Transactional(readOnly = true)
    public Map<Integer, String> buscarIdentificacoes(Collection<Integer> ids) {
        return equipamentoRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(EquipamentoModelo::getId, EquipamentoModelo::getIdentificacao));
    }

    private List<EquipamentoUnidade> gerarUnidades(EquipamentoModelo modelo, int quantidade, Localizacao localizacao,
            Integer idProjeto, LocalDate dataAquisicao) {
        List<EquipamentoUnidade> unidades = unidadeService.criarUnidades(modelo, quantidade, localizacao, dataAquisicao);
        if (idProjeto != null) {
            projetoService.vincularUnidades(idProjeto, unidades);
        }
        return unidades;
    }

    // Confere o projeto antes de criar qualquer unidade (404 se não existir)
    private void verificarProjeto(Integer idProjeto) {
        if (idProjeto != null) {
            projetoService.verificarExistencia(idProjeto);
        }
    }

    private Fornecedor buscarFornecedor(Integer idFornecedor) {
        return idFornecedor == null ? null : fornecedorService.buscarEntidade(idFornecedor);
    }

    private EquipamentoDetalhe montarDetalhe(EquipamentoModelo modelo) {
        return equipamentoMapper.toDetalhe(modelo,
                unidadeService.contarPorModelo(modelo.getId()),
                usuarioService.buscarNomeParaAuditoria(modelo.getIdUsuarioCriacao()),
                usuarioService.buscarNomeParaAuditoria(ultimoEditor(modelo)));
    }

    // Registros antigos, criados antes de a criação preencher o último editor, mostram quem criou
    private Integer ultimoEditor(EquipamentoModelo modelo) {
        return modelo.getIdUsuarioAtualizacao() != null ? modelo.getIdUsuarioAtualizacao() : modelo.getIdUsuarioCriacao();
    }

    private EquipamentoModelo buscarEntidade(Integer id) {
        return equipamentoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Equipamento não encontrado"));
    }
}
