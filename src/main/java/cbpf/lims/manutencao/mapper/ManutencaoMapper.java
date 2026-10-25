package cbpf.lims.manutencao.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import cbpf.lims.manutencao.dto.list.ManutencaoItem;
import cbpf.lims.manutencao.dto.request.ManutencaoCreate;
import cbpf.lims.manutencao.dto.request.ManutencaoUpdate;
import cbpf.lims.manutencao.dto.response.ManutencaoDetalhe;
import cbpf.lims.manutencao.entity.Manutencao;

@Mapper(componentModel = "spring")
public interface ManutencaoMapper {

    // Status, datas, notas e auditoria são definidos pelo Service
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "dataInicio", ignore = true)
    @Mapping(target = "dataFim", ignore = true)
    @Mapping(target = "dataProximaPreventiva", ignore = true)
    @Mapping(target = "notasTecnicas", ignore = true)
    @Mapping(target = "dataCriacao", ignore = true)
    @Mapping(target = "idUsuarioCriacao", ignore = true)
    @Mapping(target = "dataAtualizacao", ignore = true)
    @Mapping(target = "idUsuarioAtualizacao", ignore = true)
    Manutencao toEntity(ManutencaoCreate dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "idUnidade", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "dataInicio", ignore = true)
    @Mapping(target = "dataFim", ignore = true)
    @Mapping(target = "notasTecnicas", ignore = true)
    @Mapping(target = "dataCriacao", ignore = true)
    @Mapping(target = "idUsuarioCriacao", ignore = true)
    @Mapping(target = "dataAtualizacao", ignore = true)
    @Mapping(target = "idUsuarioAtualizacao", ignore = true)
    void atualizar(ManutencaoUpdate dto, @MappingTarget Manutencao manutencao);

    // Dados da unidade e nomes vêm de outros domínios (EquipamentoUnidadeService e UsuarioService)
    ManutencaoItem toItem(Manutencao manutencao, String numeroSerie, String equipamento, String nomeResponsavel);

    ManutencaoDetalhe toDetalhe(Manutencao manutencao, String numeroSerie, String equipamento,
            String nomeResponsavel, String criadoPor, String atualizadoPor);
}
