package cbpf.lims.equipamento.controller;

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

import cbpf.lims.equipamento.dto.list.apoio.FornecedorItem;
import cbpf.lims.equipamento.dto.request.apoio.FornecedorCreate;
import cbpf.lims.equipamento.dto.request.apoio.FornecedorUpdate;
import cbpf.lims.equipamento.dto.response.apoio.FornecedorDetalhe;
import cbpf.lims.equipamento.service.FornecedorService;
import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.shared.seguranca.PermitePerfis;
import cbpf.lims.usuario.enums.NivelAcesso;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/fornecedores")
@RequiredArgsConstructor
@Tag(name = "Fornecedores", description = "Cadastro de fornecedores dos equipamentos")
public class FornecedorController {

    private final FornecedorService fornecedorService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PermitePerfis(NivelAcesso.OPERADOR)
    @Operation(summary = "Criar fornecedor (Operador ou Gerente)")
    public FornecedorDetalhe criar(@RequestBody @Valid FornecedorCreate dto) {
        return fornecedorService.criar(dto);
    }

    @GetMapping
    @Operation(summary = "Listar fornecedores (tabela)")
    public List<FornecedorItem> listar() {
        return fornecedorService.listar();
    }

    @GetMapping("/select")
    @Operation(summary = "Listar fornecedores para o select (id e nome)")
    public List<SelectItem> listarSelect() {
        return fornecedorService.listarSelect();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar fornecedor por ID")
    public FornecedorDetalhe buscarPorId(@PathVariable Integer id) {
        return fornecedorService.buscarPorId(id);
    }

    @PutMapping("/{id}")
    @PermitePerfis(NivelAcesso.OPERADOR)
    @Operation(summary = "Atualizar fornecedor (Operador ou Gerente)")
    public FornecedorDetalhe atualizar(@PathVariable Integer id, @RequestBody @Valid FornecedorUpdate dto) {
        return fornecedorService.atualizar(id, dto);
    }
}
