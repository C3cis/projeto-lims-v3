package cbpf.lims.equipamento.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

// status vira enum quando os valores forem definidos
public record UnidadeUpdate(
        Integer idLocalizacao,
        LocalDate dataAquisicao,
        @NotBlank @Size(max = 30) String status) {}
        