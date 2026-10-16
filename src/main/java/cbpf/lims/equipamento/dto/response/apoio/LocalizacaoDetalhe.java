package cbpf.lims.equipamento.dto.response;

import java.time.LocalDateTime;

public record LocalizacaoDetalhe(
        Integer id,
        String nomeSetor,
        String descricao,
        LocalDateTime dataCriacao) {}
        