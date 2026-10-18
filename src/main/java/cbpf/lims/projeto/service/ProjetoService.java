package cbpf.lims.projeto.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cbpf.lims.projeto.dto.list.ProjetoItem;
import cbpf.lims.projeto.dto.request.ProjetoCreate;
import cbpf.lims.projeto.dto.request.ProjetoUpdate;
import cbpf.lims.projeto.dto.response.ProjetoDetalhe;
import cbpf.lims.projeto.entity.Projeto;
import cbpf.lims.projeto.mapper.ProjetoMapper;
import cbpf.lims.projeto.repository.ProjetoRepository;
import cbpf.lims.projeto.repository.ProjetoRepository.TotalUnidadesPorProjeto;
import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.shared.exception.RecursoNaoEncontradoException;
import cbpf.lims.shared.exception.RequisicaoInvalidaException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProjetoService {

    private final ProjetoRepository projetoRepository;
    private final ProjetoMapper projetoMapper;

    @Transactional
    public ProjetoDetalhe criar(ProjetoCreate dto) {
        validarPeriodo(dto.dataInicio(), dto.dataFim());
        Projeto projeto = projetoRepository.save(projetoMapper.toEntity(dto));
        return projetoMapper.toDetalhe(projeto, 0);
    }

    // Os totais vêm numa consulta só (agrupada), e não uma consulta por projeto
    @Transactional(readOnly = true)
    public List<ProjetoItem> listar() {
        Map<Integer, Long> totais = projetoRepository.contarUnidadesPorProjeto().stream()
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
        return projetoMapper.toDetalhe(projeto, projetoRepository.contarUnidadesVinculadas(id));
    }

    @Transactional
    public ProjetoDetalhe atualizar(Integer id, ProjetoUpdate dto) {
        Projeto projeto = buscarEntidade(id);
        validarPeriodo(dto.dataInicio(), dto.dataFim());
        projetoMapper.atualizar(dto, projeto);
        return projetoMapper.toDetalhe(projeto, projetoRepository.contarUnidadesVinculadas(id));
    }

    // As datas são opcionais; só quando as duas vêm preenchidas o fim não pode ser antes do início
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
