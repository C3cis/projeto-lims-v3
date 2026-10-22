// Cadastrar um modelo cria também as unidades (mínimo 1) na mesma transação, todas na localização informada.
// Para acrescentar unidades depois, use EquipamentoDisparo.
// dataAquisicao vale para todas as unidades criadas; sem ela, fica a data do cadastro.
package cbpf.lims.equipamento.dto.request;

import java.time.LocalDate;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

public record EquipamentoCreate(
        @NotBlank @Size(max = 100) String nome,
        @Size(max = 100) String modelo,
        @Size(max = 100) String fabricante,
        @Size(max = 50) String tipo,
        String descricao,
        Integer idFornecedor,
        @NotNull Integer idLocalizacao,
        @NotNull @Min(1) @Max(50) Integer quantidade,
        Integer idProjeto,
        @PastOrPresent LocalDate dataAquisicao) {}
