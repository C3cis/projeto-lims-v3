package cbpf.lims.usuario.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.usuario.dto.list.PerfilItem;
import cbpf.lims.usuario.dto.request.PerfilCreate;
import cbpf.lims.usuario.dto.request.PerfilUpdate;
import cbpf.lims.usuario.dto.response.PerfilDetalhe;
import cbpf.lims.usuario.dto.response.PerfilLimitacoes;
import cbpf.lims.usuario.service.PerfilService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/perfis")
@RequiredArgsConstructor
@Tag(name = "Perfis", description = "Níveis de acesso dos usuários")
public class PerfilController {

    private final PerfilService perfilService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Criar perfil")
    public PerfilDetalhe criar(@RequestBody @Valid PerfilCreate dto) {
        return perfilService.criar(dto);
    }

    @GetMapping
    @Operation(summary = "Listar perfis (tabela)")
    public List<PerfilItem> listar() {
        return perfilService.listar();
    }

    @GetMapping("/select")
    @Operation(summary = "Listar perfis para o select (id e nome)")
    public List<SelectItem> listarSelect() {
        return perfilService.listarSelect();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar perfil por ID")
    public PerfilDetalhe buscarPorId(@PathVariable Integer id) {
        return perfilService.buscarPorId(id);
    }

    @GetMapping("/{id}/limitacoes")
    @Operation(summary = "Consultar as limitações do nível de acesso do perfil")
    public PerfilLimitacoes buscarLimitacoes(@PathVariable Integer id) {
        return perfilService.buscarLimitacoes(id);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar perfil")
    public PerfilDetalhe atualizar(@PathVariable Integer id, @RequestBody @Valid PerfilUpdate dto) {
        return perfilService.atualizar(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Excluir perfil (409 se houver usuário com o perfil)")
    public void excluir(@PathVariable Integer id) {
        perfilService.excluir(id);
    }
}
