package cbpf.lims.equipamento.dto.response.apoio;

import java.time.LocalDateTime;

public record LocalizacaoDetalhe(
        Integer id,
        String nomeSetor,
        String descricao,
        LocalDateTime dataCriacao) {}
        