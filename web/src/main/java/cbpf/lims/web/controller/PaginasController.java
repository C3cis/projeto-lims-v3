package cbpf.lims.web.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

// Só entrega as páginas (templates). Os dados chegam depois, pelo JS de cada página, via /api.
@Controller
public class PaginasController {

    @GetMapping("/")
    public String inicio() {
        return "redirect:/painel";
    }

    @GetMapping("/login")
    public String login() {
        return "login";
    }

    @GetMapping("/painel")
    public String painel() {
        return "painel";
    }

    @GetMapping("/pedidos")
    public String pedidos() {
        return "pedidos";
    }

    @GetMapping("/manutencoes")
    public String manutencoes() {
        return "manutencoes";
    }

    @GetMapping("/equipamentos")
    public String equipamentos() {
        return "equipamentos";
    }

    @GetMapping("/funcionarios")
    public String funcionarios() {
        return "funcionarios";
    }

    @GetMapping("/relatorios")
    public String relatorios() {
        return "relatorios";
    }

    // Guia de componentes (desenvolvimento): fora do menu
    @GetMapping("/componentes")
    public String componentes() {
        return "componentes";
    }
}
