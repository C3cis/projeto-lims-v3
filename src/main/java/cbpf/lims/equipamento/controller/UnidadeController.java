package cbpf.lims.equipamento.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import cbpf.lims.equipamento.dto.request.UnidadeUpdate;
import cbpf.lims.equipamento.dto.response.UnidadeDetalhe;
import cbpf.lims.equipamento.service.EquipamentoUnidadeService;
import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.shared.seguranca.PermitePerfis;
import cbpf.lims.usuario.enums.NivelAcesso;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/unidades")
@RequiredArgsConstructor
@Tag(name = "Unidades", description = "Dados individuais de cada unidade de equipamento")
public class UnidadeController {

    private final EquipamentoUnidadeService unidadeService;

    @GetMapping("/select")
    @Operation(summary = "Listar unidades para o select (\"FO-2604 · Fone de ouvido HD-200\")")
    public List<SelectItem> listarSelect() {
        return unidadeService.listarSelect();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar unidade por ID")
    public UnidadeDetalhe buscarPorId(@PathVariable Integer id) {
        return unidadeService.buscarPorId(id);
    }

    @PutMapping("/{id}")
    @PermitePerfis(NivelAcesso.OPERADOR)
    @Operation(summary = "Atualizar localização, data de aquisição e status da unidade (Operador ou Gerente)")
    public UnidadeDetalhe atualizar(@PathVariable Integer id, @RequestBody @Valid UnidadeUpdate dto) {
        return unidadeService.atualizar(id, dto);
    }
}
