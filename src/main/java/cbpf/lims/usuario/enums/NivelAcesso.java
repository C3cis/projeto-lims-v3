package cbpf.lims.usuario.enums;

import java.util.List;

// As permissões de cada nível ficam no código (não há tabela de permissões no banco)
public enum NivelAcesso {

    OPERADOR(List.of(
            "Executar trabalhos",
            "Atualizar status",
            "Registrar materiais e equipamentos")),
    TECNICO(List.of(
            "Registrar manutenções",
            "Atualizar manutenções")),
    GERENTE(List.of(
            "Acessar relatórios",
            "Aprovar pedidos")),
    SOLICITANTE(List.of(
            "Cadastrar pedidos",
            "Acompanhar o status dos pedidos"));

    private final List<String> limitacoes;

    NivelAcesso(List<String> limitacoes) {
        this.limitacoes = limitacoes;
    }

    public List<String> getLimitacoes() {
        return limitacoes;
    }
}
