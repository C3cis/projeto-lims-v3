package cbpf.lims.pedido.controller;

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

import cbpf.lims.pedido.dto.list.PedidoLinha;
import cbpf.lims.pedido.dto.request.PedidoAprovacao;
import cbpf.lims.pedido.dto.request.PedidoCreate;
import cbpf.lims.pedido.dto.request.PedidoItemCreate;
import cbpf.lims.pedido.dto.request.PedidoResposta;
import cbpf.lims.pedido.dto.request.PedidoStatus;
import cbpf.lims.pedido.dto.request.PedidoUpdate;
import cbpf.lims.pedido.dto.response.PedidoDetalhe;
import cbpf.lims.pedido.dto.response.PedidoItemDetalhe;
import cbpf.lims.pedido.enums.StatusPedido;
import cbpf.lims.pedido.service.PedidoService;
import cbpf.lims.shared.seguranca.PermitePerfis;
import cbpf.lims.usuario.enums.NivelAcesso;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/pedidos")
@RequiredArgsConstructor
@Tag(name = "Pedidos", description = "Pedidos com itens: abertura, edição, aprovação e conclusão")
public class PedidoController {

    private final PedidoService pedidoService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PermitePerfis({NivelAcesso.SOLICITANTE, NivelAcesso.OPERADOR})
    @Operation(summary = "Abrir pedido com itens (Solicitante ou Operador): nasce PENDENTE")
    public PedidoDetalhe abrir(@RequestBody @Valid PedidoCreate dto) {
        return pedidoService.abrir(dto);
    }

    @GetMapping
    @Operation(summary = "Listar todos os pedidos, com filtro opcional de status")
    public List<PedidoLinha> listar(@RequestParam(required = false) StatusPedido status) {
        return pedidoService.listar(status);
    }

    @GetMapping("/meus")
    @PermitePerfis({NivelAcesso.SOLICITANTE, NivelAcesso.OPERADOR})
    @Operation(summary = "Listar os pedidos do usuário do X-Usuario-Id (Solicitante e Operador acompanham o status)")
    public List<PedidoLinha> listarMeus(@RequestParam(required = false) StatusPedido status) {
        return pedidoService.listarMeus(status);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar pedido com os itens")
    public PedidoDetalhe buscarPorId(@PathVariable Integer id) {
        return pedidoService.buscarPorId(id);
    }

    @PutMapping("/{id}")
    @PermitePerfis({NivelAcesso.SOLICITANTE, NivelAcesso.OPERADOR})
    @Operation(summary = "Editar pedido PENDENTE (dono ou Gerente): a lista de itens substitui a atual")
    public PedidoDetalhe atualizar(@PathVariable Integer id, @RequestBody @Valid PedidoUpdate dto) {
        return pedidoService.atualizar(id, dto);
    }

    @PostMapping("/{idPedido}/itens")
    @ResponseStatus(HttpStatus.CREATED)
    @PermitePerfis({NivelAcesso.SOLICITANTE, NivelAcesso.OPERADOR})
    @Operation(summary = "Acrescentar itens a um pedido PENDENTE (dono ou Gerente)")
    public List<PedidoItemDetalhe> adicionarItens(@PathVariable Integer idPedido,
            @RequestBody @NotEmpty List<@Valid PedidoItemCreate> itens) {
        return pedidoService.adicionarItens(idPedido, itens);
    }

    @PostMapping("/{id}/resposta")
    @PermitePerfis(NivelAcesso.GERENTE)
    @Operation(summary = "Responder o pedido sem mudar o status (Gerente)")
    public PedidoDetalhe responder(@PathVariable Integer id, @RequestBody @Valid PedidoResposta dto) {
        return pedidoService.responder(id, dto);
    }

    @PatchMapping("/{id}/aprovacao")
    @PermitePerfis(NivelAcesso.GERENTE)
    @Operation(summary = "Aprovar ou reprovar pedido PENDENTE (Gerente)")
    public PedidoDetalhe decidir(@PathVariable Integer id, @RequestBody @Valid PedidoAprovacao dto) {
        return pedidoService.decidir(id, dto);
    }

    @PatchMapping("/{id}/status")
    @PermitePerfis(NivelAcesso.GERENTE)
    @Operation(summary = "Concluir pedido APROVADO (Gerente): só aceita status CONCLUIDO")
    public PedidoDetalhe alterarStatus(@PathVariable Integer id, @RequestBody @Valid PedidoStatus dto) {
        return pedidoService.alterarStatus(id, dto);
    }
}
