package cbpf.lims.equipamento.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EquipamentoUpdate(
        @NotBlank @Size(max = 100) String nome,
        @Size(max = 100) String modelo,
        @Size(max = 100) String fabricante,
        @Size(max = 50) String tipo,
        String descricao,
        Integer idFornecedor) {}
        