package cbpf.lims.usuario.dto.list;

import cbpf.lims.usuario.enums.NivelAcesso;

public record PerfilItem(Integer id, String nomePerfil, String descricao, NivelAcesso nivelAcesso) {}
