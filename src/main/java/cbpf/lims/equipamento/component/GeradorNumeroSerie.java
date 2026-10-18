package cbpf.lims.equipamento.component;

import java.text.Normalizer;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.springframework.stereotype.Component;

// Número de série da unidade: 2 iniciais do modelo + "-" + ano com 2 dígitos + ID com no mínimo 2 dígitos.
// Exemplo: "Fone de ouvido", 2026, ID 1 -> FO-2601
@Component
public class GeradorNumeroSerie {

    private static final Set<String> PALAVRAS_IGNORADAS = Set.of("DE", "DA", "DO");

    public String gerar(String nomeModelo, int ano, int idUnidade) {
        return iniciais(nomeModelo) + "-" + String.format("%02d", ano % 100) + String.format("%02d", idUnidade);
    }

    // Iniciais das duas primeiras palavras (ignorando de/da/do); com uma palavra só, as duas primeiras letras
    private String iniciais(String nomeModelo) {
        List<String> palavras = Arrays.stream(normalizar(nomeModelo).split("\\s+"))
                .map(palavra -> palavra.replaceAll("[^A-Z0-9]", ""))
                .filter(palavra -> !palavra.isEmpty())
                .toList();
        List<String> significativas = palavras.stream()
                .filter(palavra -> !PALAVRAS_IGNORADAS.contains(palavra))
                .toList();
        // Nome formado só por de/da/do: usa as palavras como vieram
        List<String> base = significativas.isEmpty() ? palavras : significativas;

        if (base.size() >= 2) {
            return "" + base.get(0).charAt(0) + base.get(1).charAt(0);
        }
        String unica = base.get(0);
        return unica.substring(0, Math.min(2, unica.length()));
    }

    // Remove acentos e passa para maiúsculas: "Água" -> "AGUA"
    private String normalizar(String texto) {
        return Normalizer.normalize(texto.trim(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toUpperCase(Locale.ROOT);
    }
}
