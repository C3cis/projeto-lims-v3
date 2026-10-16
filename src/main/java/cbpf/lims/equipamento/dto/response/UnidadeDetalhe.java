package cbpf.lims.equipamento.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record UnidadeDetalhe(
        Integer id,
        String numeroSerie,
        Integer idEquipamento,
        String nomeModelo,
        Integer idLocalizacao,
        String nomeLocalizacao,
        LocalDate dataAquisicao,
        String status,
        LocalDateTime dataCriacao,
        String criadoPor,
        LocalDateTime dataAtualizacao,
        String atualizadoPor) {}
        