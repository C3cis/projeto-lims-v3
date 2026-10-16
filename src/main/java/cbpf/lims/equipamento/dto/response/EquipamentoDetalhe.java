package cbpf.lims.equipamento.dto.response;

import cbpf.lims.equipamento.enums.StatusEquipamento;
import java.time.LocalDateTime;

public record EquipamentoDetalhe(
        Integer id,
        String nome,
        String modelo,
        String fabricante,
        String tipo,
        String descricao,
        Integer idFornecedor,
        String nomeFornecedor,
        StatusEquipamento status,
        long totalUnidades,
        LocalDateTime dataCriacao,
        String criadoPor,
        LocalDateTime dataAtualizacao,
        String atualizadoPor) {}
        