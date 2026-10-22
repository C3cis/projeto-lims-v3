package cbpf.lims.equipamento.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cbpf.lims.equipamento.component.GeradorNumeroSerie;
import cbpf.lims.equipamento.dto.list.EquipamentoItem;
import cbpf.lims.equipamento.dto.list.UnidadeItem;
import cbpf.lims.equipamento.dto.request.UnidadeUpdate;
import cbpf.lims.equipamento.dto.response.UnidadeDetalhe;
import cbpf.lims.equipamento.entity.EquipamentoModelo;
import cbpf.lims.equipamento.entity.EquipamentoUnidade;
import cbpf.lims.equipamento.entity.Localizacao;
import cbpf.lims.equipamento.enums.StatusUnidade;
import cbpf.lims.equipamento.mapper.EquipamentoUnidadeMapper;
import cbpf.lims.equipamento.repository.EquipamentoUnidadeRepository.TotalUnidadesPorModelo;
import cbpf.lims.equipamento.repository.EquipamentoUnidadeRepository;
import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.shared.exception.RecursoNaoEncontradoException;
import cbpf.lims.shared.seguranca.UsuarioAtual;
import cbpf.lims.usuario.service.UsuarioService;
import lombok.RequiredArgsConstructor;

// Dono de EQUIPAMENTO_UNIDADE_09. Não chama o EquipamentoService (quem chama é ele).
@Service
@RequiredArgsConstructor
public class EquipamentoUnidadeService {

    private final EquipamentoUnidadeRepository unidadeRepository;
    private final EquipamentoUnidadeMapper unidadeMapper;
    private final GeradorNumeroSerie geradorNumeroSerie;
    private final LocalizacaoService localizacaoService;
    private final UsuarioService usuarioService;
    private final UsuarioAtual usuarioAtual;

    // Chamado pelo EquipamentoService no cadastro e no disparo, dentro da transação dele:
    // se uma unidade falhar, nenhuma fica salva. Sem data de aquisição informada, vale a data do cadastro.
    @Transactional
    public List<EquipamentoUnidade> criarUnidades(EquipamentoModelo modelo, int quantidade, Localizacao localizacao,
            LocalDate dataAquisicao) {
        LocalDate aquisicao = dataAquisicao != null ? dataAquisicao : LocalDate.now();
        List<EquipamentoUnidade> criadas = new ArrayList<>(quantidade);
        for (int i = 0; i < quantidade; i++) {
            EquipamentoUnidade unidade = new EquipamentoUnidade();
            unidade.setEquipamento(modelo);
            unidade.setLocalizacao(localizacao);
            unidade.setDataAquisicao(aquisicao);
            unidade.setStatus(StatusUnidade.DISPONIVEL);
            // Na criação, quem criou também é o último editor (a auditoria nunca fica vazia)
            unidade.setIdUsuarioCriacao(usuarioAtual.getId());
            unidade.setIdUsuarioAtualizacao(usuarioAtual.getId());
            // Com IDENTITY o INSERT acontece no save: a partir daqui o ID e a data de criação existem
            unidadeRepository.save(unidade);
            unidade.setNumeroSerie(geradorNumeroSerie.gerar(
                    modelo.getNome(), unidade.getDataCriacao().getYear(), unidade.getId()));
            criadas.add(unidade);
        }
        return criadas;
    }

    // Atualização do modelo: a localização informada passa para todas as unidades dele
    @Transactional
    public List<EquipamentoUnidade> moverTodasParaLocalizacao(Integer idModelo, Localizacao localizacao) {
        List<EquipamentoUnidade> unidades = unidadeRepository.findByEquipamentoIdOrderByIdAsc(idModelo);
        unidades.forEach(unidade -> {
            unidade.setLocalizacao(localizacao);
            unidade.setIdUsuarioAtualizacao(usuarioAtual.getId());
        });
        return unidades;
    }

    // Select de unidades (ex.: formulário de manutenção): "FO-2604 · Fone de ouvido HD-200"
    @Transactional(readOnly = true)
    public List<SelectItem> listarSelect() {
        return unidadeMapper.toSelectItens(unidadeRepository.findAllByOrderByIdAsc());
    }

    @Transactional(readOnly = true)
    public List<EquipamentoItem> listarTabelaGeral(String nome, String fabricante, String tipo, StatusUnidade status) {
        return unidadeMapper.toEquipamentoItens(unidadeRepository.buscarTabelaGeral(nome, fabricante, tipo, status));
    }

    @Transactional(readOnly = true)
    public List<UnidadeItem> listarPorModelo(Integer idModelo) {
        return unidadeMapper.toItens(unidadeRepository.findByEquipamentoIdOrderByIdAsc(idModelo));
    }

    @Transactional(readOnly = true)
    public long contarPorModelo(Integer idModelo) {
        return unidadeRepository.countByEquipamentoId(idModelo);
    }

    @Transactional(readOnly = true)
    public UnidadeDetalhe buscarPorId(Integer id) {
        return montarDetalhe(buscarComDetalhes(id));
    }

    // Localização nula tira a unidade do setor
    @Transactional
    public UnidadeDetalhe atualizar(Integer id, UnidadeUpdate dto) {
        EquipamentoUnidade unidade = buscarComDetalhes(id);
        Localizacao localizacao = dto.idLocalizacao() == null
                ? null
                : localizacaoService.buscarEntidade(dto.idLocalizacao());
        unidade.setLocalizacao(localizacao);
        unidade.setDataAquisicao(dto.dataAquisicao());
        unidade.setStatus(dto.status());
        unidade.setIdUsuarioAtualizacao(usuarioAtual.getId());
        return montarDetalhe(unidadeRepository.saveAndFlush(unidade));
    }

    // Usado por outros domínios (Manutenção), dentro da transação de quem chama
    @Transactional
    public void alterarStatus(Integer id, StatusUnidade status) {
        EquipamentoUnidade unidade = unidadeRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Unidade não encontrada"));
        unidade.setStatus(status);
        unidade.setIdUsuarioAtualizacao(usuarioAtual.getId());
    }

    // Número de série e modelo de várias unidades numa consulta só (listagens de outros domínios)
    @Transactional(readOnly = true)
    public Map<Integer, UnidadeItem> buscarResumos(Collection<Integer> ids) {
        return unidadeMapper.toItens(unidadeRepository.findByIdIn(ids)).stream()
                .collect(Collectors.toMap(UnidadeItem::id, Function.identity()));
    }

    // Relatório: unidades do modelo com localização e auditoria (nomes buscados de uma vez)
    @Transactional(readOnly = true)
    public List<UnidadeDetalhe> listarDetalhesPorModelo(Integer idModelo) {
        List<EquipamentoUnidade> unidades = unidadeRepository.findByEquipamentoIdOrderByIdAsc(idModelo);
        Map<Integer, String> nomes = usuarioService.buscarNomesParaExibicao(unidades.stream()
                .flatMap(unidade -> Stream.of(unidade.getIdUsuarioCriacao(), unidade.getIdUsuarioAtualizacao()))
                .toList());
        return unidades.stream()
                .map(unidade -> unidadeMapper.toDetalhe(unidade,
                        nomes.get(unidade.getIdUsuarioCriacao()), nomes.get(ultimoEditor(unidade))))
                .toList();
    }

    // Total de unidades de vários modelos numa consulta só
    @Transactional(readOnly = true)
    public Map<Integer, Long> contarPorModelos(Collection<Integer> idsModelo) {
        if (idsModelo.isEmpty()) {
            return Map.of();
        }
        return unidadeRepository.contarPorModelos(idsModelo).stream()
                .collect(Collectors.toMap(TotalUnidadesPorModelo::getIdEquipamento, TotalUnidadesPorModelo::getTotal));
    }

    private UnidadeDetalhe montarDetalhe(EquipamentoUnidade unidade) {
        return unidadeMapper.toDetalhe(unidade,
                usuarioService.buscarNomeParaAuditoria(unidade.getIdUsuarioCriacao()),
                usuarioService.buscarNomeParaAuditoria(ultimoEditor(unidade)));
    }

    // Registros antigos, criados antes de a criação preencher o último editor, mostram quem criou
    private Integer ultimoEditor(EquipamentoUnidade unidade) {
        return unidade.getIdUsuarioAtualizacao() != null ? unidade.getIdUsuarioAtualizacao() : unidade.getIdUsuarioCriacao();
    }

    private EquipamentoUnidade buscarComDetalhes(Integer id) {
        return unidadeRepository.findComDetalhesById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Unidade não encontrada"));
    }
}
