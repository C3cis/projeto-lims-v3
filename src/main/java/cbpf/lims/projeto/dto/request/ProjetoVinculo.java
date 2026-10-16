package cbpf.lims.projeto.dto.request;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record ProjetoVinculo(@NotEmpty List<Integer> idsUnidade) {}
