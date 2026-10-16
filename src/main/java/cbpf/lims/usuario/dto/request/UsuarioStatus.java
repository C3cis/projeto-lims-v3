package cbpf.lims.usuario.dto.request;

import cbpf.lims.usuario.enums.StatusUsuario;
import jakarta.validation.constraints.NotNull;

public record UsuarioStatus(@NotNull StatusUsuario status) {}