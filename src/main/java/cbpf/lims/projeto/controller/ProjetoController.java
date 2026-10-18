package cbpf.lims.projeto.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import cbpf.lims.projeto.dto.list.ProjetoItem;
import cbpf.lims.projeto.dto.request.ProjetoCreate;
import cbpf.lims.projeto.dto.request.ProjetoUpdate;
import cbpf.lims.projeto.dto.response.ProjetoDetalhe;
import cbpf.lims.projeto.dto.response.ProjetoUnidade;
import cbpf.lims.projeto.service.ProjetoService;
import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.shared.seguranca.PermitePerfis;
import cbpf.lims.usuario.enums.NivelAcesso;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/projetos")
@RequiredArgsConstructor
@Tag(name = "Projetos", description = "Cadastro de projetos que recebem unidades de equipamento")
public class ProjetoController {

    private final ProjetoService projetoService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PermitePerfis(NivelAcesso.OPERADOR)
    @Operation(summary = "Criar projeto (Operador ou Gerente; 400 se o fim for antes do início)")
    public ProjetoDetalhe criar(@RequestBody @Valid ProjetoCreate dto) {
        return projetoService.criar(dto);
    }

    @GetMapping
    @Operation(summary = "Listar projetos (tabela), com o total de unidades vinculadas")
    public List<ProjetoItem> listar() {
        return projetoService.listar();
    }

    @GetMapping("/select")
    @Operation(summary = "Listar projetos para o select (id e nome)")
    public List<SelectItem> listarSelect() {
        return projetoService.listarSelect();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar projeto por ID")
    public ProjetoDetalhe buscarPorId(@PathVariable Integer id) {
        return projetoService.buscarPorId(id);
    }

    @GetMapping("/{id}/unidades")
    @Operation(summary = "Listar as unidades vinculadas ao projeto")
    public List<ProjetoUnidade> listarUnidades(@PathVariable Integer id) {
        return projetoService.listarUnidades(id);
    }

    @PutMapping("/{id}")
    @PermitePerfis(NivelAcesso.OPERADOR)
    @Operation(summary = "Atualizar projeto (Operador ou Gerente; 400 se o fim for antes do início)")
    public ProjetoDetalhe atualizar(@PathVariable Integer id, @RequestBody @Valid ProjetoUpdate dto) {
        return projetoService.atualizar(id, dto);
    }
}
