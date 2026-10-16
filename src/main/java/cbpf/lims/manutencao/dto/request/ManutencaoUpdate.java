package cbpf.lims.manutencao.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ManutencaoUpdate(
        Integer idUsuarioResponsavel,
        @NotBlank @Size(max = 30) String tipo,
        @NotBlank @Size(max = 20) String prioridade,
        String descricao,
        LocalDate dataProximaPreventiva) {}
        