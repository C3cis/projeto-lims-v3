package cbpf.lims.usuario.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// senha opcional: null = mantém a atual; se vier preenchida, mínimo 8 (o front envia null quando o campo está vazio)
public record UsuarioUpdate(
        @NotBlank @Size(max = 100) String nome,
        @NotBlank @Email @Size(max = 150) String email,
        @NotNull Integer idPerfil,
        @Size(min = 8, max = 72) String senha) {}