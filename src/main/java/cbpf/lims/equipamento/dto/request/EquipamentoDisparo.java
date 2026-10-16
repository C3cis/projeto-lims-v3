package cbpf.lims.equipamento.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

// @Max da quantidade ainda a definir
public record EquipamentoDisparo(
        @NotNull @Min(1) Integer quantidade,
        Integer idProjeto) {}
        