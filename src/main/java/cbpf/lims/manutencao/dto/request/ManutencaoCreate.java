package cbpf.lims.manutencao.dto.request;

import cbpf.lims.manutencao.enums.TipoManutencao;
import cbpf.lims.shared.enums.Prioridade;
import jakarta.validation.constraints.NotNull;

public record ManutencaoCreate(
        @NotNull Integer idUnidade,
        Integer idUsuarioResponsavel,
        @NotNull TipoManutencao tipo,
        @NotNull Prioridade prioridade,
        String descricao) {}
