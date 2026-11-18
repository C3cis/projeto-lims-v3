package cbpf.lims.equipamento.dto.request;

import java.time.LocalDate;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;

public record EquipamentoDisparo(
        @NotNull Integer idLocalizacao,
        @NotNull @Min(1) @Max(50) Integer quantidade,
        Integer idProjeto,
        @NotNull @PastOrPresent LocalDate dataAquisicao) {}
