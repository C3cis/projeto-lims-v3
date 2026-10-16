package cbpf.lims.manutencao.dto.request;

import jakarta.validation.constraints.NotBlank;

public record ManutencaoEncerrar(@NotBlank String notasTecnicas) {}
