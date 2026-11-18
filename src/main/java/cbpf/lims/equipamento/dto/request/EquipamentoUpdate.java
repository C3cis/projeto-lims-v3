package cbpf.lims.equipamento.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// idLocalizacao passa para todas as unidades do modelo; idProjeto (opcional) vincula as que ainda não estão nele.
public record EquipamentoUpdate(
        @NotBlank @Size(max = 100) String nome,
        @NotBlank @Size(max = 100) String modelo,
        @NotBlank @Size(max = 100) String fabricante,
        @NotBlank @Size(max = 50) String tipo,
        @NotBlank String descricao,
        @NotNull Integer idFornecedor,
        @NotNull Integer idLocalizacao,
        Integer idProjeto) {}
