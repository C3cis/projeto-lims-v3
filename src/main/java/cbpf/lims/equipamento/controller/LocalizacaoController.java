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

import cbpf.lims.equipamento.dto.list.apoio.LocalizacaoItem;
import cbpf.lims.equipamento.dto.request.apoio.LocalizacaoCreate;
import cbpf.lims.equipamento.dto.request.apoio.LocalizacaoUpdate;
import cbpf.lims.equipamento.dto.response.apoio.LocalizacaoDetalhe;
import cbpf.lims.equipamento.service.LocalizacaoService;
import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.shared.seguranca.PermitePerfis;
import cbpf.lims.usuario.enums.NivelAcesso;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/localizacoes")
@RequiredArgsConstructor
@Tag(name = "Localizações", description = "Cadastro de setores onde ficam as unidades")
public class LocalizacaoController {

    private final LocalizacaoService localizacaoService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PermitePerfis(NivelAcesso.OPERADOR)
    @Operation(summary = "Criar localização (Operador ou Gerente)")
    public LocalizacaoDetalhe criar(@RequestBody @Valid LocalizacaoCreate dto) {
        return localizacaoService.criar(dto);
    }

    @GetMapping
    @Operation(summary = "Listar localizações (tabela)")
    public List<LocalizacaoItem> listar() {
        return localizacaoService.listar();
    }

    @GetMapping("/select")
    @Operation(summary = "Listar localizações para o select (id e nome)")
    public List<SelectItem> listarSelect() {
        return localizacaoService.listarSelect();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar localização por ID")
    public LocalizacaoDetalhe buscarPorId(@PathVariable Integer id) {
        return localizacaoService.buscarPorId(id);
    }

    @PutMapping("/{id}")
    @PermitePerfis(NivelAcesso.OPERADOR)
    @Operation(summary = "Atualizar localização (Operador ou Gerente)")
    public LocalizacaoDetalhe atualizar(@PathVariable Integer id, @RequestBody @Valid LocalizacaoUpdate dto) {
        return localizacaoService.atualizar(id, dto);
    }
}
