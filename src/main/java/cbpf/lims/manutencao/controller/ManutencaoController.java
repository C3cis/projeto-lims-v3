package cbpf.lims.manutencao.controller;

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

import cbpf.lims.manutencao.dto.list.ManutencaoItem;
import cbpf.lims.manutencao.dto.request.ManutencaoCreate;
import cbpf.lims.manutencao.dto.request.ManutencaoEncerrar;
import cbpf.lims.manutencao.dto.request.ManutencaoUpdate;
import cbpf.lims.manutencao.dto.response.ManutencaoContagem;
import cbpf.lims.manutencao.dto.response.ManutencaoDetalhe;
import cbpf.lims.manutencao.service.ManutencaoService;
import cbpf.lims.shared.seguranca.PermitePerfis;
import cbpf.lims.usuario.enums.NivelAcesso;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/manutencoes")
@RequiredArgsConstructor
@Tag(name = "Manutenções", description = "Chamados de manutenção das unidades")
public class ManutencaoController {

    private final ManutencaoService manutencaoService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PermitePerfis(NivelAcesso.TECNICO)
    @Operation(summary = "Abrir chamado (Técnico): a unidade passa para EM_MANUTENCAO")
    public ManutencaoDetalhe abrir(@RequestBody @Valid ManutencaoCreate dto) {
        return manutencaoService.abrir(dto);
    }

    @GetMapping
    @Operation(summary = "Listar chamados; filtro: total (padrão), urgentes, proximos ou andamento")
    public List<ManutencaoItem> listar(@RequestParam(required = false) String filtro) {
        return manutencaoService.listar(filtro);
    }

    @GetMapping("/preventivas/proximas")
    @Operation(summary = "Chamados em aberto agendados para os próximos 30 dias")
    public List<ManutencaoItem> listarProximosAgendamentos() {
        return manutencaoService.listarProximosAgendamentos();
    }

    @GetMapping("/contagem")
    @Operation(summary = "Contar chamados: total, urgentes, em andamento e próximas preventivas")
    public ManutencaoContagem contar() {
        return manutencaoService.contar();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar chamado por ID")
    public ManutencaoDetalhe buscarPorId(@PathVariable Integer id) {
        return manutencaoService.buscarPorId(id);
    }

    @PutMapping("/{id}")
    @PermitePerfis(NivelAcesso.TECNICO)
    @Operation(summary = "Atualizar chamado (Técnico)")
    public ManutencaoDetalhe atualizar(@PathVariable Integer id, @RequestBody @Valid ManutencaoUpdate dto) {
        return manutencaoService.atualizar(id, dto);
    }

    @PatchMapping("/{id}/iniciar")
    @PermitePerfis(NivelAcesso.TECNICO)
    @Operation(summary = "Iniciar chamado ABERTA (Técnico): passa para EM_ANDAMENTO")
    public ManutencaoDetalhe iniciar(@PathVariable Integer id) {
        return manutencaoService.iniciar(id);
    }

    @PatchMapping("/{id}/encerrar")
    @PermitePerfis(NivelAcesso.OPERADOR)
    @Operation(summary = "Encerrar chamado (Operador): CONCLUIDA e a unidade volta para DISPONIVEL")
    public ManutencaoDetalhe encerrar(@PathVariable Integer id, @RequestBody @Valid ManutencaoEncerrar dto) {
        return manutencaoService.encerrar(id, dto);
    }

    @PatchMapping("/{id}/cancelar")
    @PermitePerfis(NivelAcesso.TECNICO)
    @Operation(summary = "Cancelar chamado (Técnico): CANCELADA e a unidade volta para DISPONIVEL")
    public ManutencaoDetalhe cancelar(@PathVariable Integer id) {
        return manutencaoService.cancelar(id);
    }
}
