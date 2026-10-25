package cbpf.lims.relatorio.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import cbpf.lims.equipamento.enums.StatusEquipamento;
import cbpf.lims.relatorio.dto.RelatorioEquipamento;
import cbpf.lims.relatorio.dto.RelatorioEquipamentoCard;
import cbpf.lims.relatorio.service.RelatorioService;
import cbpf.lims.shared.seguranca.PermitePerfis;
import cbpf.lims.usuario.enums.NivelAcesso;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/relatorios")
@RequiredArgsConstructor
@Tag(name = "Relatórios", description = "Relatório por modelo de equipamento (só Gerente)")
public class RelatorioController {

    private final RelatorioService relatorioService;

    @GetMapping("/equipamentos")
    @PermitePerfis(NivelAcesso.GERENTE)
    @Operation(summary = "Cards dos modelos (ativos e inativos), com filtros opcionais")
    public List<RelatorioEquipamentoCard> listarEquipamentos(
            @RequestParam(required = false) String nome,
            @RequestParam(required = false) String fabricante,
            @RequestParam(required = false) String tipo,
            @RequestParam(required = false) StatusEquipamento status) {
        return relatorioService.listarEquipamentos(nome, fabricante, tipo, status);
    }

    @GetMapping("/equipamentos/{id}")
    @PermitePerfis(NivelAcesso.GERENTE)
    @Operation(summary = "Relatório do modelo: unidades, localização, projetos, manutenções, pedidos e auditoria")
    public RelatorioEquipamento gerarRelatorioEquipamento(@PathVariable Integer id) {
        return relatorioService.gerarRelatorioEquipamento(id);
    }
}
