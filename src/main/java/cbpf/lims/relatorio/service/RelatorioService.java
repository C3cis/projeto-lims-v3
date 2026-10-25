package cbpf.lims.relatorio.service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cbpf.lims.equipamento.dto.response.EquipamentoDetalhe;
import cbpf.lims.equipamento.dto.response.UnidadeDetalhe;
import cbpf.lims.equipamento.enums.StatusEquipamento;
import cbpf.lims.equipamento.service.EquipamentoService;
import cbpf.lims.equipamento.service.EquipamentoUnidadeService;
import cbpf.lims.manutencao.dto.response.ManutencaoDetalhe;
import cbpf.lims.manutencao.service.ManutencaoService;
import cbpf.lims.pedido.service.PedidoService;
import cbpf.lims.projeto.dto.response.UnidadeProjeto;
import cbpf.lims.projeto.service.ProjetoService;
import cbpf.lims.relatorio.dto.RelatorioEquipamento;
import cbpf.lims.relatorio.dto.RelatorioEquipamentoCard;
import cbpf.lims.relatorio.dto.RelatorioUnidade;
import cbpf.lims.relatorio.mapper.RelatorioMapper;
import lombok.RequiredArgsConstructor;

// Somente leitura e sem tabela própria: junta o que cada Service dono devolve.
// Ninguém chama o RelatorioService, então ele pode depender de todos sem criar ciclo.
@Service
@RequiredArgsConstructor
public class RelatorioService {

    private final EquipamentoService equipamentoService;
    private final EquipamentoUnidadeService unidadeService;
    private final ProjetoService projetoService;
    private final ManutencaoService manutencaoService;
    private final PedidoService pedidoService;
    private final RelatorioMapper relatorioMapper;

    @Transactional(readOnly = true)
    public List<RelatorioEquipamentoCard> listarEquipamentos(String nome, String fabricante, String tipo,
            StatusEquipamento status) {
        List<EquipamentoDetalhe> equipamentos = equipamentoService.listarDetalhes(nome, fabricante, tipo, status);
        Map<Integer, List<String>> projetos = projetoService.buscarNomesPorModelos(equipamentos.stream().map(EquipamentoDetalhe::id).toList());
        return equipamentos.stream()
                .map(equipamento -> relatorioMapper.toCard(equipamento, projetos.getOrDefault(equipamento.id(), List.of())))
                .toList();
    }

    @Transactional(readOnly = true)
    public RelatorioEquipamento gerarRelatorioEquipamento(Integer idEquipamento) {
        EquipamentoDetalhe equipamento = equipamentoService.buscarPorId(idEquipamento);
        List<UnidadeDetalhe> unidades = unidadeService.listarDetalhesPorModelo(idEquipamento);
        List<Integer> idsUnidade = unidades.stream().map(UnidadeDetalhe::id).toList();

        Map<Integer, List<UnidadeProjeto>> projetosPorUnidade = projetoService.listarProjetosDasUnidades(idsUnidade).stream()
                .collect(Collectors.groupingBy(UnidadeProjeto::idUnidade));
        Map<Integer, List<ManutencaoDetalhe>> manutencoesPorUnidade = manutencaoService.listarDetalhesPorUnidades(idsUnidade).stream()
                .collect(Collectors.groupingBy(ManutencaoDetalhe::idUnidade));

        List<RelatorioUnidade> relatorioUnidades = unidades.stream()
                .map(unidade -> new RelatorioUnidade(unidade,
                        projetosPorUnidade.getOrDefault(unidade.id(), List.of()),
                        manutencoesPorUnidade.getOrDefault(unidade.id(), List.of())))
                .toList();

        return new RelatorioEquipamento(
                LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS),
                equipamento,
                relatorioUnidades,
                pedidoService.listarDetalhesPorEquipamento(idEquipamento));
    }
}
