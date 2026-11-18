package cbpf.lims.manutencao.dto.request;

import cbpf.lims.manutencao.enums.TipoManutencao;
import cbpf.lims.shared.enums.Prioridade;
import java.time.LocalDate;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ManutencaoCreate(
        @NotNull Integer idUnidade,
        @NotNull Integer idUsuarioResponsavel,
        @NotNull TipoManutencao tipo,
        @NotNull Prioridade prioridade,
        @NotNull @FutureOrPresent LocalDate dataAgendamento,
        @NotBlank String descricao) {}
