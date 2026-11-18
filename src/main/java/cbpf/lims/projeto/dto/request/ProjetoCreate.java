package cbpf.lims.projeto.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ProjetoCreate(
        @NotBlank @Size(max = 100) String nome,
        @NotBlank String descricao,
        @NotNull LocalDate dataInicio,
        @NotNull LocalDate dataFim) {}
        