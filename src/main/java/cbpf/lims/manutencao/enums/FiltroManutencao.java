package cbpf.lims.manutencao.enums;

import java.util.Locale;

import cbpf.lims.shared.exception.RequisicaoInvalidaException;

// Valores do ?filtro= da listagem (doc 3.4: total, urgentes, proximos, andamento)
public enum FiltroManutencao {
    TOTAL, URGENTES, PROXIMOS, ANDAMENTO;

    // Aceita minúsculas, como no contrato da API; nulo ou vazio = TOTAL
    public static FiltroManutencao deTexto(String valor) {
        if (valor == null || valor.isBlank()) {
            return TOTAL;
        }
        try {
            return valueOf(valor.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new RequisicaoInvalidaException("Filtro inválido: use total, urgentes, proximos ou andamento");
        }
    }
}
