package cbpf.lims.manutencao.dto.list;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record ManutencaoItem(
        Integer id,
        String numeroSerie,
        String nomeModelo,
        String tipo,
        String prioridade,
        String status,
        String nomeResponsavel,
        LocalDateTime dataInicio,
        LocalDate dataProximaPreventiva) {}
        