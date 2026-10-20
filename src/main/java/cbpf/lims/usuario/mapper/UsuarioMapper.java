package cbpf.lims.usuario.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import cbpf.lims.shared.dto.SelectItem;
import cbpf.lims.usuario.dto.list.UsuarioItem;
import cbpf.lims.usuario.dto.request.UsuarioCreate;
import cbpf.lims.usuario.dto.request.UsuarioUpdate;
import cbpf.lims.usuario.dto.response.UsuarioDetalhe;
import cbpf.lims.usuario.dto.response.UsuarioLogado;
import cbpf.lims.usuario.entity.Usuario;

@Mapper(componentModel = "spring")
public interface UsuarioMapper {

    // Senha, perfil e status são definidos pelo Service
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "senhaHash", ignore = true)
    @Mapping(target = "perfil", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "dataCriacao", ignore = true)
    @Mapping(target = "dataAtualizacao", ignore = true)
    Usuario toEntity(UsuarioCreate dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "senhaHash", ignore = true)
    @Mapping(target = "perfil", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "dataCriacao", ignore = true)
    @Mapping(target = "dataAtualizacao", ignore = true)
    void atualizar(UsuarioUpdate dto, @MappingTarget Usuario usuario);

    @Mapping(target = "idPerfil", source = "perfil.id")
    @Mapping(target = "nomePerfil", source = "perfil.nomePerfil")
    @Mapping(target = "descricaoPerfil", source = "perfil.descricao")
    @Mapping(target = "nivelAcesso", source = "perfil.nivelAcesso")
    UsuarioDetalhe toDetalhe(Usuario usuario);

    @Mapping(target = "nomePerfil", source = "perfil.nomePerfil")
    UsuarioItem toItem(Usuario usuario);

    List<UsuarioItem> toItens(List<Usuario> usuarios);

    SelectItem toSelectItem(Usuario usuario);

    List<SelectItem> toSelectItens(List<Usuario> usuarios);

    @Mapping(target = "idPerfil", source = "perfil.id")
    @Mapping(target = "nomePerfil", source = "perfil.nomePerfil")
    UsuarioLogado toLogado(Usuario usuario);
}
