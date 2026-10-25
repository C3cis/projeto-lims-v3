package cbpf.lims.projeto.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import cbpf.lims.projeto.dto.list.ProjetoItem;
import cbpf.lims.projeto.dto.request.ProjetoCreate;
import cbpf.lims.projeto.dto.request.ProjetoUpdate;
import cbpf.lims.projeto.dto.response.ProjetoDetalhe;
import cbpf.lims.projeto.dto.response.ProjetoUnidade;
import cbpf.lims.projeto.dto.response.UnidadeProjeto;
import cbpf.lims.projeto.entity.Projeto;
import cbpf.lims.projeto.entity.ProjetoEquipamento;
import cbpf.lims.shared.dto.SelectItem;

@Mapper(componentModel = "spring")
public interface ProjetoMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "dataCriacao", ignore = true)
    Projeto toEntity(ProjetoCreate dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "dataCriacao", ignore = true)
    void atualizar(ProjetoUpdate dto, @MappingTarget Projeto projeto);

    // O total vem de outra consulta e entra como segundo parâmetro (mesmo nome do campo no DTO)
    ProjetoDetalhe toDetalhe(Projeto projeto, long totalUnidades);

    ProjetoItem toItem(Projeto projeto, long totalUnidades);

    List<SelectItem> toSelectItens(List<Projeto> projetos);

    SelectItem toSelectItem(Projeto projeto);

    @Mapping(target = "idVinculo", source = "id")
    @Mapping(target = "idUnidade", source = "unidade.id")
    @Mapping(target = "numeroSerie", source = "unidade.numeroSerie")
    @Mapping(target = "equipamento", source = "unidade.equipamento.identificacao")
    ProjetoUnidade toUnidade(ProjetoEquipamento vinculo);

    List<ProjetoUnidade> toUnidades(List<ProjetoEquipamento> vinculos);

    @Mapping(target = "idUnidade", source = "unidade.id")
    @Mapping(target = "idProjeto", source = "projeto.id")
    @Mapping(target = "nomeProjeto", source = "projeto.nome")
    UnidadeProjeto toUnidadeProjeto(ProjetoEquipamento vinculo);

    List<UnidadeProjeto> toUnidadesProjeto(List<ProjetoEquipamento> vinculos);
}
