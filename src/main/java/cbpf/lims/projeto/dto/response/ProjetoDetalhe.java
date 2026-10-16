package cbpf.lims.projeto.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record ProjetoDetalhe(
        Integer id,
        String nome,
        String descricao,
        LocalDate dataInicio,
        LocalDate dataFim,
        LocalDateTime dataCriacao,
        long totalUnidades) {}
        