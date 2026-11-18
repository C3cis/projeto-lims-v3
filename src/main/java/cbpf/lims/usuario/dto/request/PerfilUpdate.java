package cbpf.lims.usuario.dto.request;

import cbpf.lims.usuario.enums.NivelAcesso;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PerfilUpdate(
        @NotBlank @Size(max = 50) String nomePerfil,
        @NotBlank @Size(max = 255) String descricao,
        @NotNull NivelAcesso nivelAcesso) {}
