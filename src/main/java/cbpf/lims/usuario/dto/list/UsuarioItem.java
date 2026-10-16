package cbpf.lims.usuario.dto.list;

import cbpf.lims.usuario.enums.StatusUsuario;

public record UsuarioItem(
        Integer id,
        String nome,
        String email,
        String nomePerfil,
        StatusUsuario status) {}
        