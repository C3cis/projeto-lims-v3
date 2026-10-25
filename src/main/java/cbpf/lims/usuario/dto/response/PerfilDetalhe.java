package cbpf.lims.usuario.dto.response;

import cbpf.lims.usuario.enums.NivelAcesso;
import java.time.LocalDateTime;

public record PerfilDetalhe(
        Integer id,
        String nomePerfil,
        String descricao,
        NivelAcesso nivelAcesso,
        LocalDateTime dataCriacao) {}
