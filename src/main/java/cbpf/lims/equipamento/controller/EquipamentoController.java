package cbpf.lims.equipamento.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import cbpf.lims.equipamento.dto.list.EquipamentoItem;
import cbpf.lims.equipamento.dto.list.UnidadeItem;
import cbpf.lims.equipamento.dto.request.EquipamentoCreate;
import cbpf.lims.equipamento.dto.request.EquipamentoDisparo;
import cbpf.lims.equipamento.dto.request.EquipamentoUpdate;
import cbpf.lims.equipamento.dto.response.EquipamentoContagem;
import cbpf.lims.equipamento.dto.response.EquipamentoDetalhe;
import cbpf.lims.equipamento.enums.StatusUnidade;
import cbpf.lims.equipamento.service.EquipamentoService;
import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.shared.seguranca.PermitePerfis;
import cbpf.lims.usuario.enums.NivelAcesso;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/equipamentos")
@RequiredArgsConstructor
@Tag(name = "Equipamentos", description = "Modelos de equipamento e disparo das unidades")
public class EquipamentoController {

    private final EquipamentoService equipamentoService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PermitePerfis(NivelAcesso.OPERADOR)
    @Operation(summary = "Cadastrar modelo e criar de 1 a 50 unidades (opcionalmente vinculadas a um projeto)")
    public EquipamentoDetalhe criar(@RequestBody @Valid EquipamentoCreate dto) {
        return equipamentoService.criar(dto);
    }

    @GetMapping
    @Operation(summary = "Tabela geral: uma linha por unidade, com filtros opcionais (status da unidade)")
    public List<EquipamentoItem> listar(
            @RequestParam(required = false) String nome,
            @RequestParam(required = false) String fabricante,
            @RequestParam(required = false) String tipo,
            @RequestParam(required = false) StatusUnidade status) {
        return equipamentoService.listar(nome, fabricante, tipo, status);
    }

    @GetMapping("/select")
    @Operation(summary = "Listar modelos ATIVOS para o select (id e nome)")
    public List<SelectItem> listarSelect() {
        return equipamentoService.listarSelect();
    }

    @GetMapping("/contagem")
    @Operation(summary = "Contar modelos: total, ativos e inativos")
    public EquipamentoContagem contar() {
        return equipamentoService.contar();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar modelo por ID, com total de unidades e auditoria")
    public EquipamentoDetalhe buscarPorId(@PathVariable Integer id) {
        return equipamentoService.buscarPorId(id);
    }

    @GetMapping("/{id}/unidades")
    @Operation(summary = "Listar as unidades do modelo")
    public List<UnidadeItem> listarUnidades(@PathVariable Integer id) {
        return equipamentoService.listarUnidades(id);
    }

    @PutMapping("/{id}")
    @PermitePerfis(NivelAcesso.OPERADOR)
    @Operation(summary = "Atualizar modelo (Operador ou Gerente)")
    public EquipamentoDetalhe atualizar(@PathVariable Integer id, @RequestBody @Valid EquipamentoUpdate dto) {
        return equipamentoService.atualizar(id, dto);
    }

    @PatchMapping("/{id}/inativar")
    @PermitePerfis(NivelAcesso.OPERADOR)
    @Operation(summary = "Inativar modelo, sem apagar (Operador ou Gerente)")
    public EquipamentoDetalhe inativar(@PathVariable Integer id) {
        return equipamentoService.inativar(id);
    }

    @PostMapping("/{id}/unidades/disparo")
    @ResponseStatus(HttpStatus.CREATED)
    @PermitePerfis(NivelAcesso.OPERADOR)
    @Operation(summary = "Criar mais unidades do modelo (1 a 50; 409 se o modelo estiver inativo)")
    public List<UnidadeItem> disparar(@PathVariable Integer id, @RequestBody @Valid EquipamentoDisparo dto) {
        return equipamentoService.disparar(id, dto);
    }
}
