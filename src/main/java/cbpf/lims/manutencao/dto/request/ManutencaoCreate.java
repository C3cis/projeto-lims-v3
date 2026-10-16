package cbpf.lims.manutencao.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ManutencaoCreate(
        @NotNull Integer idUnidade,
        Integer idUsuarioResponsavel,
        @NotBlank @Size(max = 30) String tipo,
        @NotBlank @Size(max = 20) String prioridade,
        String descricao) {}
        