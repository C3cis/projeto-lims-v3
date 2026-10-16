package cbpf.lims.projeto.dto.list;

import java.time.LocalDate;

public record ProjetoItem(
        Integer id,
        String nome,
        LocalDate dataInicio,
        LocalDate dataFim,
        long totalUnidades) {}
        