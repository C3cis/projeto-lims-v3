package cbpf.lims.manutencao.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record ManutencaoDetalhe(
        Integer id,
        Integer idUnidade,
        String numeroSerie,
        String nomeModelo,
        Integer idUsuarioResponsavel,
        String nomeResponsavel,
        String tipo,
        String prioridade,
        String status,
        String descricao,
        String notasTecnicas,
        LocalDateTime dataInicio,
        LocalDateTime dataFim,
        LocalDate dataProximaPreventiva,
        LocalDateTime dataCriacao,
        String criadoPor,
        LocalDateTime dataAtualizacao,
        String atualizadoPor) {}
        