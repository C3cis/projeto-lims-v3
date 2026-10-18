package cbpf.lims.equipamento.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cbpf.lims.equipamento.dto.list.apoio.LocalizacaoItem;
import cbpf.lims.equipamento.dto.request.apoio.LocalizacaoCreate;
import cbpf.lims.equipamento.dto.request.apoio.LocalizacaoUpdate;
import cbpf.lims.equipamento.dto.response.apoio.LocalizacaoDetalhe;
import cbpf.lims.equipamento.entity.Localizacao;
import cbpf.lims.equipamento.mapper.LocalizacaoMapper;
import cbpf.lims.equipamento.repository.LocalizacaoRepository;
import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.shared.exception.RecursoNaoEncontradoException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class LocalizacaoService {

    private final LocalizacaoRepository localizacaoRepository;
    private final LocalizacaoMapper localizacaoMapper;

    @Transactional
    public LocalizacaoDetalhe criar(LocalizacaoCreate dto) {
        Localizacao localizacao = localizacaoRepository.save(localizacaoMapper.toEntity(dto));
        return localizacaoMapper.toDetalhe(localizacao);
    }

    @Transactional(readOnly = true)
    public List<LocalizacaoItem> listar() {
        return localizacaoMapper.toItens(localizacaoRepository.findAllByOrderByNomeSetorAsc());
    }

    @Transactional(readOnly = true)
    public List<SelectItem> listarSelect() {
        return localizacaoMapper.toSelectItens(localizacaoRepository.findAllByOrderByNomeSetorAsc());
    }

    @Transactional(readOnly = true)
    public LocalizacaoDetalhe buscarPorId(Integer id) {
        return localizacaoMapper.toDetalhe(buscarEntidade(id));
    }

    @Transactional
    public LocalizacaoDetalhe atualizar(Integer id, LocalizacaoUpdate dto) {
        Localizacao localizacao = buscarEntidade(id);
        localizacaoMapper.atualizar(dto, localizacao);
        return localizacaoMapper.toDetalhe(localizacao);
    }

    // Também será usado pelo EquipamentoUnidadeService (mesmo domínio) para vincular a localização
    @Transactional(readOnly = true)
    public Localizacao buscarEntidade(Integer id) {
        return localizacaoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Localização não encontrada"));
    }
}
