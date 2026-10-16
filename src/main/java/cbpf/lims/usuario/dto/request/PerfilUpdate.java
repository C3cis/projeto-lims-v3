package cbpf.lims.usuario.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PerfilUpdate(
        @NotBlank @Size(max = 50) String nomePerfil,
        @Size(max = 255) String descricao,
        @NotBlank @Size(max = 30) String nivelAcesso) {}
        