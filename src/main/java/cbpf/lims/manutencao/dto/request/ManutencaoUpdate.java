package cbpf.lims.manutencao.dto.request;

import cbpf.lims.manutencao.enums.TipoManutencao;
import cbpf.lims.shared.enums.Prioridade;
import java.time.LocalDate;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ManutencaoUpdate(
        @NotNull Integer idUsuarioResponsavel,
        @NotNull TipoManutencao tipo,
        @NotNull Prioridade prioridade,
        @NotBlank String descricao,
        @NotNull LocalDate dataAgendamento) {}
