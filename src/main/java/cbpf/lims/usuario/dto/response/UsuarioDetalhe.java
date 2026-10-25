package cbpf.lims.usuario.dto.response;

import cbpf.lims.usuario.enums.NivelAcesso;
import cbpf.lims.usuario.enums.StatusUsuario;
import java.time.LocalDateTime;

public record UsuarioDetalhe(
        Integer id,
        String nome,
        String email,
        Integer idPerfil,
        String nomePerfil,
        String descricaoPerfil,
        NivelAcesso nivelAcesso,
        StatusUsuario status,
        LocalDateTime dataCriacao,
        LocalDateTime dataAtualizacao) {}
        