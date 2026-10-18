package cbpf.lims.usuario.service;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.shared.exception.CredenciaisInvalidasException;
import cbpf.lims.shared.exception.RecursoNaoEncontradoException;
import cbpf.lims.shared.exception.RegraDeNegocioException;
import cbpf.lims.usuario.dto.list.UsuarioItem;
import cbpf.lims.usuario.dto.request.Login;
import cbpf.lims.usuario.dto.request.UsuarioCreate;
import cbpf.lims.usuario.dto.request.UsuarioStatus;
import cbpf.lims.usuario.dto.request.UsuarioUpdate;
import cbpf.lims.usuario.dto.response.UsuarioContagem;
import cbpf.lims.usuario.dto.response.UsuarioDetalhe;
import cbpf.lims.usuario.dto.response.UsuarioLogado;
import cbpf.lims.usuario.entity.Perfil;
import cbpf.lims.usuario.entity.Usuario;
import cbpf.lims.usuario.enums.NivelAcesso;
import cbpf.lims.usuario.enums.StatusUsuario;
import cbpf.lims.usuario.mapper.UsuarioMapper;
import cbpf.lims.usuario.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    // Texto exibido na auditoria quando o usuário que fez a ação foi excluído
    public static final String EX_FUNCIONARIO = "Edição por Ex-Funcionário";

    private final UsuarioRepository usuarioRepository;
    private final UsuarioMapper usuarioMapper;
    private final PerfilService perfilService;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public UsuarioDetalhe criar(UsuarioCreate dto) {
        Perfil perfil = perfilService.buscarEntidade(dto.idPerfil());
        if (usuarioRepository.existsByEmail(dto.email())) {
            throw new RegraDeNegocioException("Já existe um usuário com o e-mail " + dto.email());
        }
        Usuario usuario = usuarioMapper.toEntity(dto);
        usuario.setSenhaHash(passwordEncoder.encode(dto.senha()));
        usuario.setPerfil(perfil);
        usuario.setStatus(StatusUsuario.ATIVO);
        return usuarioMapper.toDetalhe(usuarioRepository.save(usuario));
    }

    @Transactional(readOnly = true)
    public List<UsuarioItem> listar(String nome, String email, StatusUsuario status) {
        return usuarioMapper.toItens(usuarioRepository.buscarComFiltros(nome, email, status));
    }

    // Selects de usuário (por exemplo, responsável da manutenção) mostram só quem está ATIVO
    @Transactional(readOnly = true)
    public List<SelectItem> listarSelect() {
        return usuarioMapper.toSelectItens(usuarioRepository.findByStatusOrderByNomeAsc(StatusUsuario.ATIVO));
    }

    @Transactional(readOnly = true)
    public UsuarioDetalhe buscarPorId(Integer id) {
        return usuarioMapper.toDetalhe(buscarEntidade(id));
    }

    @Transactional(readOnly = true)
    public UsuarioContagem contar() {
        return new UsuarioContagem(
                usuarioRepository.count(),
                usuarioRepository.countByStatus(StatusUsuario.ATIVO),
                usuarioRepository.countByStatus(StatusUsuario.FERIAS),
                usuarioRepository.countByStatus(StatusUsuario.INATIVO));
    }

    // Senha nula mantém a atual
    @Transactional
    public UsuarioDetalhe atualizar(Integer id, UsuarioUpdate dto) {
        Usuario usuario = buscarEntidade(id);
        Perfil perfil = perfilService.buscarEntidade(dto.idPerfil());
        if (usuarioRepository.existsByEmailAndIdNot(dto.email(), id)) {
            throw new RegraDeNegocioException("Já existe um usuário com o e-mail " + dto.email());
        }
        usuarioMapper.atualizar(dto, usuario);
        usuario.setPerfil(perfil);
        if (dto.senha() != null) {
            usuario.setSenhaHash(passwordEncoder.encode(dto.senha()));
        }
        // saveAndFlush grava agora, para a resposta já trazer a DATA_ATUALIZACAO_02 do banco
        return usuarioMapper.toDetalhe(usuarioRepository.saveAndFlush(usuario));
    }

    @Transactional
    public UsuarioDetalhe alterarStatus(Integer id, UsuarioStatus dto) {
        Usuario usuario = buscarEntidade(id);
        usuario.setStatus(dto.status());
        return usuarioMapper.toDetalhe(usuarioRepository.saveAndFlush(usuario));
    }

    // Outros schemas guardam só o ID do usuário (sem FK): os registros antigos ficam
    // com o ID e a tela mostra "Edição por Ex-Funcionário"
    @Transactional
    public void excluir(Integer id) {
        usuarioRepository.delete(buscarEntidade(id));
    }

    // Mesma mensagem para e-mail inexistente e senha errada, para não revelar quais e-mails existem
    @Transactional(readOnly = true)
    public UsuarioLogado login(Login dto) {
        Usuario usuario = usuarioRepository.findByEmail(dto.email())
                .filter(encontrado -> passwordEncoder.matches(dto.senha(), encontrado.getSenhaHash()))
                .orElseThrow(() -> new CredenciaisInvalidasException("E-mail ou senha inválidos"));
        if (usuario.getStatus() != StatusUsuario.ATIVO) {
            throw new CredenciaisInvalidasException("Usuário sem acesso ativo");
        }
        return usuarioMapper.toLogado(usuario);
    }

    // Usado pela verificação de perfil (shared/seguranca): vazio se o usuário não existir ou não estiver ATIVO
    @Transactional(readOnly = true)
    public Optional<NivelAcesso> buscarNivelAcessoSeAtivo(Integer id) {
        return usuarioRepository.findById(id)
                .filter(usuario -> usuario.getStatus() == StatusUsuario.ATIVO)
                .map(usuario -> usuario.getPerfil().getNivelAcesso());
    }

    // Auditoria de outros domínios (que guardam só o ID): nulo se não houver ID; ex-funcionário se o usuário foi excluído
    @Transactional(readOnly = true)
    public String buscarNomeParaAuditoria(Integer id) {
        if (id == null) {
            return null;
        }
        return usuarioRepository.findById(id)
                .map(Usuario::getNome)
                .orElse(EX_FUNCIONARIO);
    }

    // Nomes de vários usuários numa consulta só (listagens de outros domínios); excluído = ex-funcionário
    @Transactional(readOnly = true)
    public Map<Integer, String> buscarNomesParaExibicao(Collection<Integer> ids) {
        List<Integer> idsValidos = ids.stream().filter(Objects::nonNull).distinct().toList();
        Map<Integer, String> nomes = usuarioRepository.findAllById(idsValidos).stream()
                .collect(Collectors.toMap(Usuario::getId, Usuario::getNome));
        idsValidos.forEach(id -> nomes.putIfAbsent(id, EX_FUNCIONARIO));
        return nomes;
    }

    private Usuario buscarEntidade(Integer id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário não encontrado"));
    }
}
