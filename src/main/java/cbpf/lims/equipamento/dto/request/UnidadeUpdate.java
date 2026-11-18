package cbpf.lims.equipamento.dto.request;

import cbpf.lims.equipamento.enums.StatusUnidade;
import java.time.LocalDate;
import jakarta.validation.constraints.NotNull;

public record UnidadeUpdate(
        @NotNull Integer idLocalizacao,
        @NotNull LocalDate dataAquisicao,
        @NotNull StatusUnidade status) {}
