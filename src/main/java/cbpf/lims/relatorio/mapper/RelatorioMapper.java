package cbpf.lims.relatorio.mapper;

import java.util.List;

import org.mapstruct.Mapper;

import cbpf.lims.equipamento.dto.response.EquipamentoDetalhe;
import cbpf.lims.relatorio.dto.RelatorioEquipamentoCard;

@Mapper(componentModel = "spring")
public interface RelatorioMapper {

    RelatorioEquipamentoCard toCard(EquipamentoDetalhe equipamento);

    List<RelatorioEquipamentoCard> toCards(List<EquipamentoDetalhe> equipamentos);
}
