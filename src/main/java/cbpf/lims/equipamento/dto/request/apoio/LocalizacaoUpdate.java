package cbpf.lims.equipamento.dto.request.apoio;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LocalizacaoUpdate(
        @NotBlank @Size(max = 100) String nomeSetor,
        @NotBlank @Size(max = 255) String descricao) {}
        