package cbpf.lims.usuario.dto.response;

import java.time.LocalDateTime;

public record PerfilDetalhe(
        Integer id,
        String nomePerfil,
        String descricao,
        String nivelAcesso,
        LocalDateTime dataCriacao) {}
        