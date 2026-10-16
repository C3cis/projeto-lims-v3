package cbpf.lims.equipamento.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LocalizacaoUpdate(
        @NotBlank @Size(max = 100) String nomeSetor,
        @Size(max = 255) String descricao) {}
        