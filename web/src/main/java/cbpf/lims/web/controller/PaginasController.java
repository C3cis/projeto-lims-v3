package cbpf.lims.web.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

// Só entrega as páginas (templates). Os dados chegam depois, pelo JS de cada página, via /api.
// Enquanto uma tela não é refeita, a rota mostra o template "em-construcao" com o menu já marcando a página.
@Controller
public class PaginasController {

    @GetMapping("/")
    public String inicio() {
        return "redirect:/painel";
    }

    // Template antigo até o login ser refeito (Passo 2)
    @GetMapping("/login")
    public String login() {
        return "login";
    }

    @GetMapping("/painel")
    public String painel(Model model) {
        return emConstrucao(model, "painel", "Meu Painel", "O que precisa de atenção no laboratório agora");
    }

    @GetMapping("/pedidos")
    public String pedidos(Model model) {
        return emConstrucao(model, "pedidos", "Pedidos", "Solicitações de equipamentos e materiais de uso geral");
    }

    @GetMapping("/manutencoes")
    public String manutencoes(Model model) {
        return emConstrucao(model, "manutencoes", "Manutenções", "Chamados abertos, em andamento e preventivas");
    }

    @GetMapping("/equipamentos")
    public String equipamentos(Model model) {
        return emConstrucao(model, "equipamentos", "Equipamentos", "Inventário de unidades por modelo, localização e status");
    }

    @GetMapping("/funcionarios")
    public String funcionarios(Model model) {
        return emConstrucao(model, "funcionarios", "Funcionários", "Pessoas com acesso ao sistema e seus níveis");
    }

    @GetMapping("/relatorios")
    public String relatorios(Model model) {
        return emConstrucao(model, "relatorios", "Relatórios", "Ficha completa de cada modelo de equipamento");
    }

    // Guia de componentes (desenvolvimento): fora do menu
    @GetMapping("/componentes")
    public String componentes() {
        return "componentes";
    }

    private String emConstrucao(Model model, String pagina, String titulo, String subtitulo) {
        model.addAttribute("pagina", pagina);
        model.addAttribute("titulo", titulo);
        model.addAttribute("subtitulo", subtitulo);
        return "em-construcao";
    }
}
