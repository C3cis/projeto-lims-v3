package cbpf.lims.equipamento.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cbpf.lims.equipamento.dto.list.apoio.FornecedorItem;
import cbpf.lims.equipamento.dto.request.apoio.FornecedorCreate;
import cbpf.lims.equipamento.dto.request.apoio.FornecedorUpdate;
import cbpf.lims.equipamento.dto.response.apoio.FornecedorDetalhe;
import cbpf.lims.equipamento.entity.Fornecedor;
import cbpf.lims.equipamento.mapper.FornecedorMapper;
import cbpf.lims.equipamento.repository.FornecedorRepository;
import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.shared.exception.RecursoNaoEncontradoException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FornecedorService {

    private final FornecedorRepository fornecedorRepository;
    private final FornecedorMapper fornecedorMapper;

    @Transactional
    public FornecedorDetalhe criar(FornecedorCreate dto) {
        Fornecedor fornecedor = fornecedorRepository.save(fornecedorMapper.toEntity(dto));
        return fornecedorMapper.toDetalhe(fornecedor);
    }

    @Transactional(readOnly = true)
    public List<FornecedorItem> listar() {
        return fornecedorMapper.toItens(fornecedorRepository.findAllByOrderByNomeAsc());
    }

    @Transactional(readOnly = true)
    public List<SelectItem> listarSelect() {
        return fornecedorMapper.toSelectItens(fornecedorRepository.findAllByOrderByNomeAsc());
    }

    @Transactional(readOnly = true)
    public FornecedorDetalhe buscarPorId(Integer id) {
        return fornecedorMapper.toDetalhe(buscarEntidade(id));
    }

    @Transactional
    public FornecedorDetalhe atualizar(Integer id, FornecedorUpdate dto) {
        Fornecedor fornecedor = buscarEntidade(id);
        fornecedorMapper.atualizar(dto, fornecedor);
        return fornecedorMapper.toDetalhe(fornecedor);
    }

    // Também será usado pelo EquipamentoService (mesmo domínio) para vincular o fornecedor
    @Transactional(readOnly = true)
    public Fornecedor buscarEntidade(Integer id) {
        return fornecedorRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Fornecedor não encontrado"));
    }
}
