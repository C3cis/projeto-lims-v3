package cbpf.lims.equipamento.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import cbpf.lims.equipamento.dto.list.apoio.LocalizacaoItem;
import cbpf.lims.equipamento.dto.request.apoio.LocalizacaoCreate;
import cbpf.lims.equipamento.dto.request.apoio.LocalizacaoUpdate;
import cbpf.lims.equipamento.dto.response.apoio.LocalizacaoDetalhe;
import cbpf.lims.equipamento.entity.Localizacao;
import cbpf.lims.shared.dto.SelectItem;

@Mapper(componentModel = "spring")
public interface LocalizacaoMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "dataCriacao", ignore = true)
    Localizacao toEntity(LocalizacaoCreate dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "dataCriacao", ignore = true)
    void atualizar(LocalizacaoUpdate dto, @MappingTarget Localizacao localizacao);

    LocalizacaoDetalhe toDetalhe(Localizacao localizacao);

    List<LocalizacaoItem> toItens(List<Localizacao> localizacoes);

    @Mapping(target = "nome", source = "nomeSetor")
    SelectItem toSelectItem(Localizacao localizacao);

    List<SelectItem> toSelectItens(List<Localizacao> localizacoes);
}
