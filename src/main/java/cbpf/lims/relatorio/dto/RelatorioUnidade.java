package cbpf.lims.relatorio.dto;

import cbpf.lims.equipamento.dto.response.UnidadeDetalhe;
import cbpf.lims.manutencao.dto.response.ManutencaoDetalhe;
import cbpf.lims.projeto.dto.response.UnidadeProjeto;
import java.util.List;

public record RelatorioUnidade(
        UnidadeDetalhe unidade,
        List<UnidadeProjeto> projetos,
        List<ManutencaoDetalhe> manutencoes) {}
