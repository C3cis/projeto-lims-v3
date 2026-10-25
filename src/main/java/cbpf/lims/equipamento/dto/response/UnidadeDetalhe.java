package cbpf.lims.equipamento.dto.response;

import cbpf.lims.equipamento.enums.StatusUnidade;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record UnidadeDetalhe(
        Integer id,
        String numeroSerie,
        Integer idEquipamento,
        String equipamento,
        Integer idLocalizacao,
        String nomeLocalizacao,
        LocalDate dataAquisicao,
        StatusUnidade status,
        LocalDateTime dataCriacao,
        String criadoPor,
        LocalDateTime dataAtualizacao,
        String atualizadoPor) {}
        