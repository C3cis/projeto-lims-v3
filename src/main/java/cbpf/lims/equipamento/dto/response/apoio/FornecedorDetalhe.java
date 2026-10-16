package cbpf.lims.equipamento.dto.response;

import java.time.LocalDateTime;

public record FornecedorDetalhe(
        Integer id,
        String nome,
        String telefone,
        String email,
        LocalDateTime dataCriacao) {}
        