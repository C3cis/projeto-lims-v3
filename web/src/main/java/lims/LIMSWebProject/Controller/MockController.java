package lims.LIMSWebProject.Controller;

import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;

@RestController
@RequestMapping("/api")
public class MockController {

    private final ResourceLoader resourceLoader;

    public MockController(ResourceLoader resourceLoader) {
        this.resourceLoader = resourceLoader;
    }

    @GetMapping(value = "/funcionarios", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> listarFuncionarios() {
        try {
            Resource resource = resourceLoader.getResource("classpath:static/dados-teste.json");

            if (!resource.exists()) {
                return ResponseEntity.status(404).body("{\"funcionarios\": []}");
            }

            String conteudoJson = Files.readString(resource.getFile().toPath(), StandardCharsets.UTF_8);
            return ResponseEntity.ok(conteudoJson);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("{\"funcionarios\": []}");
        }
    }
}