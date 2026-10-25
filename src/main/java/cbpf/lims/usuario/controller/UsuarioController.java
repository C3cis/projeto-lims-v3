package cbpf.lims.usuario.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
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

import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.shared.seguranca.PermitePerfis;
import cbpf.lims.usuario.dto.list.UsuarioItem;
import cbpf.lims.usuario.dto.request.Login;
import cbpf.lims.usuario.dto.request.UsuarioCreate;
import cbpf.lims.usuario.dto.request.UsuarioStatus;
import cbpf.lims.usuario.dto.request.UsuarioUpdate;
import cbpf.lims.usuario.dto.response.UsuarioContagem;
import cbpf.lims.usuario.dto.response.UsuarioDetalhe;
import cbpf.lims.usuario.dto.response.UsuarioLogado;
import cbpf.lims.usuario.enums.NivelAcesso;
import cbpf.lims.usuario.enums.StatusUsuario;
import cbpf.lims.usuario.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
@Tag(name = "Usuários", description = "Cadastro, login e status dos funcionários")
public class UsuarioController {

    private final UsuarioService usuarioService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PermitePerfis(NivelAcesso.GERENTE)
    @Operation(summary = "Criar usuário, só Gerente (404 se o perfil não existir, 409 se o e-mail já existir)")
    public UsuarioDetalhe criar(@RequestBody @Valid UsuarioCreate dto) {
        return usuarioService.criar(dto);
    }

    @GetMapping
    @Operation(summary = "Listar usuários (tabela), com filtros opcionais")
    public List<UsuarioItem> listar(
            @RequestParam(required = false) String nome,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) StatusUsuario status) {
        return usuarioService.listar(nome, email, status);
    }

    @GetMapping("/select")
    @Operation(summary = "Listar usuários ATIVOS para o select (id e nome)")
    public List<SelectItem> listarSelect() {
        return usuarioService.listarSelect();
    }

    @GetMapping("/contagem")
    @Operation(summary = "Contar usuários por status")
    public UsuarioContagem contar() {
        return usuarioService.contar();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar usuário por ID")
    public UsuarioDetalhe buscarPorId(@PathVariable Integer id) {
        return usuarioService.buscarPorId(id);
    }

    @PostMapping("/login")
    @Operation(summary = "Validar login (401 se a credencial for inválida ou o usuário não estiver ATIVO)")
    public UsuarioLogado login(@RequestBody @Valid Login dto) {
        return usuarioService.login(dto);
    }

    @PutMapping("/{id}")
    @PermitePerfis(NivelAcesso.GERENTE)
    @Operation(summary = "Atualizar usuário, só Gerente (senha nula mantém a atual)")
    public UsuarioDetalhe atualizar(@PathVariable Integer id, @RequestBody @Valid UsuarioUpdate dto) {
        return usuarioService.atualizar(id, dto);
    }

    @PatchMapping("/{id}/status")
    @PermitePerfis(NivelAcesso.GERENTE)
    @Operation(summary = "Alterar status (ATIVO, FERIAS ou INATIVO), só Gerente")
    public UsuarioDetalhe alterarStatus(@PathVariable Integer id, @RequestBody @Valid UsuarioStatus dto) {
        return usuarioService.alterarStatus(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PermitePerfis(NivelAcesso.GERENTE)
    @Operation(summary = "Excluir usuário, só Gerente")
    public void excluir(@PathVariable Integer id) {
        usuarioService.excluir(id);
    }
}
