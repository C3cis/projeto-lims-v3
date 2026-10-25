package cbpf.lims.equipamento.dto.response.apoio;

import java.time.LocalDateTime;

public record FornecedorDetalhe(
        Integer id,
        String nome,
        String telefone,
        String email,
        LocalDateTime dataCriacao) {}
        