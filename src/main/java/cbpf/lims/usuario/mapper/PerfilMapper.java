package cbpf.lims.usuario.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.usuario.dto.list.PerfilItem;
import cbpf.lims.usuario.dto.request.PerfilCreate;
import cbpf.lims.usuario.dto.request.PerfilUpdate;
import cbpf.lims.usuario.dto.response.PerfilDetalhe;
import cbpf.lims.usuario.dto.response.PerfilLimitacoes;
import cbpf.lims.usuario.entity.Perfil;

@Mapper(componentModel = "spring")
public interface PerfilMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "dataCriacao", ignore = true)
    Perfil toEntity(PerfilCreate dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "dataCriacao", ignore = true)
    void atualizar(PerfilUpdate dto, @MappingTarget Perfil perfil);

    PerfilDetalhe toDetalhe(Perfil perfil);

    List<PerfilItem> toItens(List<Perfil> perfis);

    // Select do formulário de usuário mostra o nível: "Gerente (GERENTE)"
    @Mapping(target = "nome", expression = "java(perfil.getNomePerfil() + \" (\" + perfil.getNivelAcesso() + \")\")")
    SelectItem toSelectItem(Perfil perfil);

    List<SelectItem> toSelectItens(List<Perfil> perfis);

    @Mapping(target = "limitacoes", source = "nivelAcesso.limitacoes")
    PerfilLimitacoes toLimitacoes(Perfil perfil);
}
