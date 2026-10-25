package cbpf.lims.manutencao.dto.response;

import cbpf.lims.manutencao.enums.StatusManutencao;
import cbpf.lims.manutencao.enums.TipoManutencao;
import cbpf.lims.shared.enums.Prioridade;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record ManutencaoDetalhe(
        Integer id,
        Integer idUnidade,
        String numeroSerie,
        String equipamento,
        Integer idUsuarioResponsavel,
        String nomeResponsavel,
        TipoManutencao tipo,
        Prioridade prioridade,
        StatusManutencao status,
        String descricao,
        String notasTecnicas,
        LocalDateTime dataInicio,
        LocalDateTime dataFim,
        LocalDate dataProximaPreventiva,
        LocalDateTime dataCriacao,
        String criadoPor,
        LocalDateTime dataAtualizacao,
        String atualizadoPor) {}
