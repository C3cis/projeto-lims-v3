package cbpf.lims.equipamento.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import cbpf.lims.equipamento.dto.list.EquipamentoItem;
import cbpf.lims.equipamento.dto.list.UnidadeItem;
import cbpf.lims.equipamento.dto.response.UnidadeDetalhe;
import cbpf.lims.equipamento.entity.EquipamentoUnidade;

@Mapper(componentModel = "spring")
public interface EquipamentoUnidadeMapper {

    // Linha da tabela geral de equipamentos
    @Mapping(target = "idUnidade", source = "id")
    @Mapping(target = "idEquipamento", source = "equipamento.id")
    @Mapping(target = "nome", source = "equipamento.nome")
    @Mapping(target = "modelo", source = "equipamento.modelo")
    @Mapping(target = "fabricante", source = "equipamento.fabricante")
    @Mapping(target = "tipo", source = "equipamento.tipo")
    @Mapping(target = "nomeLocalizacao", source = "localizacao.nomeSetor")
    EquipamentoItem toEquipamentoItem(EquipamentoUnidade unidade);

    List<EquipamentoItem> toEquipamentoItens(List<EquipamentoUnidade> unidades);

    @Mapping(target = "nomeModelo", source = "equipamento.nome")
    @Mapping(target = "nomeLocalizacao", source = "localizacao.nomeSetor")
    UnidadeItem toItem(EquipamentoUnidade unidade);

    List<UnidadeItem> toItens(List<EquipamentoUnidade> unidades);

    @Mapping(target = "idEquipamento", source = "unidade.equipamento.id")
    @Mapping(target = "nomeModelo", source = "unidade.equipamento.nome")
    @Mapping(target = "idLocalizacao", source = "unidade.localizacao.id")
    @Mapping(target = "nomeLocalizacao", source = "unidade.localizacao.nomeSetor")
    UnidadeDetalhe toDetalhe(EquipamentoUnidade unidade, String criadoPor, String atualizadoPor);
}
