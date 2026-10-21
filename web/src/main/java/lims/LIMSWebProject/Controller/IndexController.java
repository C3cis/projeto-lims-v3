package lims.LIMSWebProject.Controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class IndexController {
    @GetMapping({"/", "/login", "/login.html"})
    public String login() {
        return "login";
    }

    @GetMapping("/index.html")
    public String paginaInicial() {
        // O Spring Boot vai procurar automaticamente pelo arquivo index.html dentro de templates
        return "index";
    }
}