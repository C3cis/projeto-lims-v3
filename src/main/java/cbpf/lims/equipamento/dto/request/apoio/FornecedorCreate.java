package cbpf.lims.equipamento.dto.request.apoio;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FornecedorCreate(
        @NotBlank @Size(max = 100) String nome,
        @NotBlank @Size(max = 20) String telefone,
        @NotBlank @Email @Size(max = 150) String email) {}
        