package cbpf.lims.equipamento.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import cbpf.lims.equipamento.dto.list.EquipamentoItem;
import cbpf.lims.equipamento.dto.list.UnidadeItem;
import cbpf.lims.equipamento.dto.response.UnidadeDetalhe;
import cbpf.lims.equipamento.entity.EquipamentoUnidade;
import cbpf.lims.shared.dto.SelectItem;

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

    @Mapping(target = "equipamento", source = "equipamento.identificacao")
    @Mapping(target = "nomeLocalizacao", source = "localizacao.nomeSetor")
    UnidadeItem toItem(EquipamentoUnidade unidade);

    List<UnidadeItem> toItens(List<EquipamentoUnidade> unidades);

    // Select de unidades (ex.: formulário de manutenção): "FO-2604 · Fone de ouvido HD-200"
    @Mapping(target = "nome", source = "identificacao")
    SelectItem toSelectItem(EquipamentoUnidade unidade);

    List<SelectItem> toSelectItens(List<EquipamentoUnidade> unidades);

    @Mapping(target = "idEquipamento", source = "unidade.equipamento.id")
    @Mapping(target = "equipamento", source = "unidade.equipamento.identificacao")
    @Mapping(target = "idLocalizacao", source = "unidade.localizacao.id")
    @Mapping(target = "nomeLocalizacao", source = "unidade.localizacao.nomeSetor")
    UnidadeDetalhe toDetalhe(EquipamentoUnidade unidade, String criadoPor, String atualizadoPor);
}
