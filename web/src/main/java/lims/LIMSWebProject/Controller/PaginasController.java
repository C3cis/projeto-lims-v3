package lims.LIMSWebProject.Controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PaginasController {
    @GetMapping("/paginas/pedidos.html")
    public String paginaPedidos() {
        return "paginas/pedidos";
    }

    @GetMapping("/paginas/funcionarios.html")
    public String paginaFuncionarios() {
        return "paginas/funcionarios";
    }

    @GetMapping("/paginas/equipamentos.html")
    public String paginaEquipamentos() {
        return "paginas/equipamentos";
    }

    @GetMapping("/paginas/manutencoes.html")
    public String paginaManutencoes() {
        return "paginas/manutencoes";
    }

    @GetMapping("/paginas/relatorios.html")
    public String paginaRelatorios() {
        return "paginas/relatorios";
    }
}