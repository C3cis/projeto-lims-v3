package cbpf.lims.usuario.service;

import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.shared.exception.RecursoNaoEncontradoException;
import cbpf.lims.shared.exception.RegraDeNegocioException;
import cbpf.lims.usuario.dto.list.PerfilItem;
import cbpf.lims.usuario.dto.request.PerfilCreate;
import cbpf.lims.usuario.dto.request.PerfilUpdate;
import cbpf.lims.usuario.dto.response.PerfilDetalhe;
import cbpf.lims.usuario.dto.response.PerfilLimitacoes;
import cbpf.lims.usuario.entity.Perfil;
import cbpf.lims.usuario.mapper.PerfilMapper;
import cbpf.lims.usuario.repository.PerfilRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PerfilService {

    private final PerfilRepository perfilRepository;
    private final PerfilMapper perfilMapper;

    @Transactional
    public PerfilDetalhe criar(PerfilCreate dto) {
        if (perfilRepository.existsByNomePerfil(dto.nomePerfil())) {
            throw new RegraDeNegocioException("Já existe um perfil com o nome " + dto.nomePerfil());
        }
        Perfil perfil = perfilRepository.save(perfilMapper.toEntity(dto));
        return perfilMapper.toDetalhe(perfil);
    }

    @Transactional(readOnly = true)
    public List<PerfilItem> listar() {
        return perfilMapper.toItens(perfilRepository.findAllByOrderByNomePerfilAsc());
    }

    @Transactional(readOnly = true)
    public List<SelectItem> listarSelect() {
        return perfilMapper.toSelectItens(perfilRepository.findAllByOrderByNomePerfilAsc());
    }

    @Transactional(readOnly = true)
    public PerfilDetalhe buscarPorId(Integer id) {
        return perfilMapper.toDetalhe(buscarEntidade(id));
    }

    @Transactional(readOnly = true)
    public PerfilLimitacoes buscarLimitacoes(Integer id) {
        return perfilMapper.toLimitacoes(buscarEntidade(id));
    }

    @Transactional
    public PerfilDetalhe atualizar(Integer id, PerfilUpdate dto) {
        Perfil perfil = buscarEntidade(id);
        if (perfilRepository.existsByNomePerfilAndIdNot(dto.nomePerfil(), id)) {
            throw new RegraDeNegocioException("Já existe um perfil com o nome " + dto.nomePerfil());
        }
        perfilMapper.atualizar(dto, perfil);
        return perfilMapper.toDetalhe(perfil);
    }

    // A FK de USUARIO_02.ID_PERFIL_02 é quem impede excluir um perfil em uso.
    // O flush força o DELETE agora, para a violação virar 409 aqui dentro.
    @Transactional
    public void excluir(Integer id) {
        Perfil perfil = buscarEntidade(id);
        try {
            perfilRepository.delete(perfil);
            perfilRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new RegraDeNegocioException("Perfil em uso por usuários e não pode ser excluído");
        }
    }

    // Também será usado pelo UsuarioService (mesmo domínio) para vincular o perfil ao usuário
    @Transactional(readOnly = true)
    public Perfil buscarEntidade(Integer id) {
        return perfilRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Perfil não encontrado"));
    }
}
