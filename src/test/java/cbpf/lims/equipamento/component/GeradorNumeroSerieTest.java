package cbpf.lims.equipamento.component;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class GeradorNumeroSerieTest {

    private final GeradorNumeroSerie gerador = new GeradorNumeroSerie();

    @Test
    void exemploDoBriefing() {
        assertThat(gerador.gerar("Fone de ouvido", 2026, 1)).isEqualTo("FO-2601");
    }

    @Test
    void nomeComUmaPalavraUsaAsDuasPrimeirasLetras() {
        assertThat(gerador.gerar("Osciloscópio", 2026, 5)).isEqualTo("OS-2605");
    }

    @Test
    void ignoraDeDaDo() {
        assertThat(gerador.gerar("Fonte da Bancada", 2026, 7)).isEqualTo("FB-2607");
        assertThat(gerador.gerar("Medidor do Laser", 2026, 8)).isEqualTo("ML-2608");
    }

    @Test
    void removeAcentosEUsaMaiusculas() {
        assertThat(gerador.gerar("água destilada", 2026, 3)).isEqualTo("AD-2603");
        assertThat(gerador.gerar("Éter", 2026, 4)).isEqualTo("ET-2604");
    }

    @Test
    void idComUmDigitoGanhaZeroAEsquerda() {
        assertThat(gerador.gerar("Microscópio Óptico", 2026, 9)).isEqualTo("MO-2609");
    }

    @Test
    void idComTresDigitosContinuaIgual() {
        assertThat(gerador.gerar("Microscópio Óptico", 2026, 123)).isEqualTo("MO-26123");
    }

    @Test
    void anoUsaOsDoisUltimosDigitos() {
        assertThat(gerador.gerar("Fone de ouvido", 2030, 12)).isEqualTo("FO-3012");
    }

    @Test
    void espacosExtrasNaoAtrapalham() {
        assertThat(gerador.gerar("  Fone   de   ouvido  ", 2026, 1)).isEqualTo("FO-2601");
    }
}
