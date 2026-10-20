package cbpf.lims.manutencao.dto.list;

import cbpf.lims.manutencao.enums.StatusManutencao;
import cbpf.lims.manutencao.enums.TipoManutencao;
import cbpf.lims.shared.enums.Prioridade;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record ManutencaoItem(
        Integer id,
        String numeroSerie,
        String equipamento,
        TipoManutencao tipo,
        Prioridade prioridade,
        StatusManutencao status,
        String nomeResponsavel,
        LocalDateTime dataInicio,
        LocalDate dataProximaPreventiva) {}
