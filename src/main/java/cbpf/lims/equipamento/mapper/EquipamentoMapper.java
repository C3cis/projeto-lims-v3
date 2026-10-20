package cbpf.lims.equipamento.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import cbpf.lims.equipamento.dto.request.EquipamentoCreate;
import cbpf.lims.equipamento.dto.request.EquipamentoUpdate;
import cbpf.lims.equipamento.dto.response.EquipamentoDetalhe;
import cbpf.lims.equipamento.entity.EquipamentoModelo;
import cbpf.lims.shared.dto.SelectItem;

@Mapper(componentModel = "spring")
public interface EquipamentoMapper {

    // Fornecedor, status e auditoria são definidos pelo Service
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "fornecedor", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "dataCriacao", ignore = true)
    @Mapping(target = "idUsuarioCriacao", ignore = true)
    @Mapping(target = "dataAtualizacao", ignore = true)
    @Mapping(target = "idUsuarioAtualizacao", ignore = true)
    EquipamentoModelo toEntity(EquipamentoCreate dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "fornecedor", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "dataCriacao", ignore = true)
    @Mapping(target = "idUsuarioCriacao", ignore = true)
    @Mapping(target = "dataAtualizacao", ignore = true)
    @Mapping(target = "idUsuarioAtualizacao", ignore = true)
    void atualizar(EquipamentoUpdate dto, @MappingTarget EquipamentoModelo modelo);

    // Total de unidades e nomes da auditoria vêm de outras consultas
    @Mapping(target = "idFornecedor", source = "modelo.fornecedor.id")
    @Mapping(target = "nomeFornecedor", source = "modelo.fornecedor.nome")
    EquipamentoDetalhe toDetalhe(EquipamentoModelo modelo, long totalUnidades, String criadoPor, String atualizadoPor);

    // Select de modelos: "Fone de ouvido HD-200"
    @Mapping(target = "nome", source = "identificacao")
    SelectItem toSelectItem(EquipamentoModelo modelo);

    List<SelectItem> toSelectItens(List<EquipamentoModelo> modelos);
}
