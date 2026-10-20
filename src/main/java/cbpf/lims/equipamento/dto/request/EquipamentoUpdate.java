package cbpf.lims.equipamento.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// Mesmos campos do cadastro, menos a quantidade (acrescentar unidades é pelo disparo).
// idLocalizacao passa para todas as unidades do modelo; idProjeto (opcional) vincula as que ainda não estão nele.
public record EquipamentoUpdate(
        @NotBlank @Size(max = 100) String nome,
        @Size(max = 100) String modelo,
        @Size(max = 100) String fabricante,
        @Size(max = 50) String tipo,
        String descricao,
        Integer idFornecedor,
        @NotNull Integer idLocalizacao,
        Integer idProjeto) {}
