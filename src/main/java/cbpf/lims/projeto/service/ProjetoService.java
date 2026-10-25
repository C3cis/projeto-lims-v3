package cbpf.lims.projeto.service;

import java.time.LocalDate;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cbpf.lims.equipamento.entity.EquipamentoUnidade;
import cbpf.lims.projeto.dto.list.ProjetoItem;
import cbpf.lims.projeto.dto.request.ProjetoCreate;
import cbpf.lims.projeto.dto.request.ProjetoUpdate;
import cbpf.lims.projeto.dto.response.ProjetoDetalhe;
import cbpf.lims.projeto.dto.response.ProjetoUnidade;
import cbpf.lims.projeto.dto.response.UnidadeProjeto;
import cbpf.lims.projeto.entity.Projeto;
import cbpf.lims.projeto.entity.ProjetoEquipamento;
import cbpf.lims.projeto.mapper.ProjetoMapper;
import cbpf.lims.projeto.repository.ProjetoEquipamentoRepository.ProjetoPorModelo;
import cbpf.lims.projeto.repository.ProjetoEquipamentoRepository.TotalUnidadesPorProjeto;
import cbpf.lims.projeto.repository.ProjetoEquipamentoRepository;
import cbpf.lims.projeto.repository.ProjetoRepository;
import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.shared.exception.RecursoNaoEncontradoException;
import cbpf.lims.shared.exception.RequisicaoInvalidaException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProjetoService {

    private final ProjetoRepository projetoRepository;
    private final ProjetoEquipamentoRepository vinculoRepository;
    private final ProjetoMapper projetoMapper;

    @Transactional
    public ProjetoDetalhe criar(ProjetoCreate dto) {
        validarPeriodo(dto.dataInicio(), dto.dataFim());
        Projeto projeto = projetoRepository.save(projetoMapper.toEntity(dto));
        return projetoMapper.toDetalhe(projeto, 0);
    }

    @Transactional(readOnly = true)
    public List<ProjetoItem> listar() {
        Map<Integer, Long> totais = vinculoRepository.contarUnidadesPorProjeto().stream()
                .collect(Collectors.toMap(TotalUnidadesPorProjeto::getIdProjeto, TotalUnidadesPorProjeto::getTotal));
        return projetoRepository.findAllByOrderByNomeAsc().stream()
                .map(projeto -> projetoMapper.toItem(projeto, totais.getOrDefault(projeto.getId(), 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<SelectItem> listarSelect() {
        return projetoMapper.toSelectItens(projetoRepository.findAllByOrderByNomeAsc());
    }

    @Transactional(readOnly = true)
    public ProjetoDetalhe buscarPorId(Integer id) {
        Projeto projeto = buscarEntidade(id);
        return projetoMapper.toDetalhe(projeto, vinculoRepository.countByProjetoId(id));
    }

    @Transactional(readOnly = true)
    public List<ProjetoUnidade> listarUnidades(Integer id) {
        buscarEntidade(id);
        return projetoMapper.toUnidades(vinculoRepository.findByProjetoIdOrderByIdAsc(id));
    }

    @Transactional
    public ProjetoDetalhe atualizar(Integer id, ProjetoUpdate dto) {
        Projeto projeto = buscarEntidade(id);
        validarPeriodo(dto.dataInicio(), dto.dataFim());
        projetoMapper.atualizar(dto, projeto);
        return projetoMapper.toDetalhe(projeto, vinculoRepository.countByProjetoId(id));
    }

    @Transactional(readOnly = true)
    public List<UnidadeProjeto> listarProjetosDasUnidades(Collection<Integer> idsUnidade) {
        if (idsUnidade.isEmpty()) {
            return List.of();
        }
        return projetoMapper.toUnidadesProjeto(vinculoRepository.findByUnidadeIdIn(idsUnidade));
    }

    // Nomes dos projetos que têm alguma unidade de cada modelo, numa consulta só (cartões do relatório)
    @Transactional(readOnly = true)
    public Map<Integer, List<String>> buscarNomesPorModelos(Collection<Integer> idsModelo) {
        if (idsModelo.isEmpty()) {
            return Map.of();
        }
        return vinculoRepository.buscarProjetosPorModelos(idsModelo).stream()
                .collect(Collectors.groupingBy(ProjetoPorModelo::getIdModelo,
                        Collectors.mapping(ProjetoPorModelo::getNomeProjeto, Collectors.toList())));
    }

    @Transactional(readOnly = true)
    public void verificarExistencia(Integer id) {
        buscarEntidade(id);
    }

    // Usado pelo EquipamentoService (cadastro, disparo e atualização), dentro da transação dele.
    // Unidades que já estão no projeto são puladas (o par projeto + unidade é único no banco).
    @Transactional
    public void vincularUnidades(Integer idProjeto, List<EquipamentoUnidade> unidades) {
        Projeto projeto = buscarEntidade(idProjeto);
        Set<Integer> jaVinculadas = new HashSet<>(vinculoRepository.buscarIdsUnidadeVinculadas(idProjeto));
        List<ProjetoEquipamento> vinculos = unidades.stream()
                .filter(unidade -> !jaVinculadas.contains(unidade.getId()))
                .map(unidade -> {
                    ProjetoEquipamento vinculo = new ProjetoEquipamento();
                    vinculo.setProjeto(projeto);
                    vinculo.setUnidade(unidade);
                    return vinculo;
                })
                .toList();
        vinculoRepository.saveAll(vinculos);
    }

    private void validarPeriodo(LocalDate dataInicio, LocalDate dataFim) {
        if (dataInicio != null && dataFim != null && dataFim.isBefore(dataInicio)) {
            throw new RequisicaoInvalidaException("A data de fim não pode ser anterior à data de início");
        }
    }

    private Projeto buscarEntidade(Integer id) {
        return projetoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Projeto não encontrado"));
    }
}
