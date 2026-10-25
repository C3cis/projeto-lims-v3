package cbpf.lims.equipamento.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import cbpf.lims.equipamento.dto.list.apoio.FornecedorItem;
import cbpf.lims.equipamento.dto.request.apoio.FornecedorCreate;
import cbpf.lims.equipamento.dto.request.apoio.FornecedorUpdate;
import cbpf.lims.equipamento.dto.response.apoio.FornecedorDetalhe;
import cbpf.lims.equipamento.entity.Fornecedor;
import cbpf.lims.shared.dto.SelectItem;

@Mapper(componentModel = "spring")
public interface FornecedorMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "dataCriacao", ignore = true)
    Fornecedor toEntity(FornecedorCreate dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "dataCriacao", ignore = true)
    void atualizar(FornecedorUpdate dto, @MappingTarget Fornecedor fornecedor);

    FornecedorDetalhe toDetalhe(Fornecedor fornecedor);

    List<FornecedorItem> toItens(List<Fornecedor> fornecedores);

    SelectItem toSelectItem(Fornecedor fornecedor);

    List<SelectItem> toSelectItens(List<Fornecedor> fornecedores);
}
