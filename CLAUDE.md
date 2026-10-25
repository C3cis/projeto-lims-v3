# LIMS CBPF (backend)

Spring Boot 4.1.1 (Spring 7, Hibernate 7.4, Jackson 3), Java 25, Maven (`./mvnw`), MySQL 8 local, porta 8080.
Pacote base `cbpf.lims`. Um projeto só, organizado por domínio; o web (outro Spring Boot, porta 8081) consome por REST em `/api`.
Fontes da verdade: briefing (seção "Atualizações de 18/10/2026" vale mais), doc principal (contratos na 3.4) e o banco (`lims_schema_v2.sql`).

## Regras de ouro

- Camadas: Controller recebe e responde; Service tem regra de negócio e `@Transactional` (leitura com `readOnly = true`); Repository só acessa o banco.
- Entity nunca sai pela API. Controller recebe e devolve os records de `dto/` (request, response, list), convertidos por MapStruct (`@Mapper(componentModel = "spring")`) dentro do Service.
- DTOs e enums já existentes são a fonte: não recriar nem renomear. Nomes sem sufixo Request/Response (`PerfilCreate`, `PerfilDetalhe`, `PerfilItem`).
- Injeção por construtor (`@RequiredArgsConstructor`, campos `private final`). Nada de `@Autowired` em campo.
- Entity com `@Getter`/`@Setter`/`@NoArgsConstructor`, nunca `@Data`. Status sempre enum com `@Enumerated(EnumType.STRING)`.
- `@Table(name, catalog)` e `@Column(name)` explícitos, copiados do banco. Nunca inventar coluna, status ou rota: perguntar.
- Erros só por exceção: `RecursoNaoEncontradoException` (404) e `RegraDeNegocioException` (409), tratadas no `shared/exception/GlobalExceptionHandler`. Formato `{"erro": "mensagem"}`.
- Nunca: `ddl-auto` diferente de `none`, `System.out.println`, `catch` que engole exceção, strings soltas para status, commitar o `.env`.
- Entregar um passo por vez e parar para a usuária revisar; explicar o papel de cada classe.

## Comandos

| Tarefa | Comando |
|---|---|
| Compilar | `./mvnw clean compile` |
| Subir | `./mvnw spring-boot:run` |
| Testes | `./mvnw test` |
| Saúde | `http://localhost:8080/actuator/health` |
| Swagger | `http://localhost:8080/swagger-ui.html` |
| MySQL | `mysql -u root -p` |

- O `.env` (`DB_USER`, `DB_PASSWORD`) é lido da pasta onde o comando roda. `Access denied ... using password: NO` = `.env` não encontrado.
- A URL do banco aponta para o servidor, sem schema; o schema vem do `catalog` de cada `@Table` (testado: gera `lims_usuarios.PERFIL_01`).
- `PhysicalNamingStrategyStandardImpl` é obrigatório (mantém `NUMERO_SERIE_09` como está).
- Ordem dos annotation processors no pom: Lombok, lombok-mapstruct-binding, mapstruct-processor, configuration-processor.
- Mudança de estrutura do banco vai para script em `docs/sql/` e é aplicada à mão.
- Não use `delete`/`update` JPQL em lote (`@Modifying @Query`): o Hibernate gera o DELETE com apelido do MySQL, que falha com "No database selected" porque a URL não fixa schema. Use os métodos derivados (`deleteByPedidoId`) ou altere as entidades.
- Só o Maven compila (`java.autobuild.enabled: false` no VS Code): o compilador do editor gera construtores do Lombok inválidos no Java 25 e derrubava a aplicação. Depois de editar, `./mvnw compile` faz o DevTools reiniciar.

## Pacotes

```text
cbpf.lims/
  usuario/      entity, repository, dto, mapper, service, controller (Perfil, Usuario)
  equipamento/  EquipamentoModelo, EquipamentoUnidade, Localizacao, Fornecedor (DTOs de apoio em dto/*/apoio)
  projeto/      Projeto, ProjetoEquipamento
  manutencao/   Manutencao
  pedido/       Pedido, PedidoItem
  relatorio/    RelatorioService (só leitura, sem tabela)
  shared/       exception, seguranca (@PermitePerfis, X-Usuario-Id), config, dto/SelectItem, enums/Prioridade
docs/sql/       scripts aplicados à mão
postman/collections/   uma coleção por domínio, no formato local do Postman (um .request.yaml por rota)
```

- Controller só chama o Service do próprio domínio. Service de outro domínio é chamado via Service, nunca via Repository.
- `shared` não depende de domínio, com uma exceção decidida: `shared/seguranca` usa `UsuarioService` e `NivelAcesso`. Sem dependência circular: se A chama B, B não chama A (ProjetoService não chama EquipamentoService; EquipamentoUnidadeService não chama EquipamentoService; PerfilService não chama UsuarioService).
- Rotas: `GET /api/{recurso}` = lista completa (`*Item`); `GET /api/{recurso}/select` = `SelectItem`.

## Banco e chaves estrangeiras

| Schema | Tabelas |
|---|---|
| `lims_usuarios` | `PERFIL_01`, `USUARIO_02` |
| `lims_equipamentos` | `EQUIPAMENTO_MODELO_07`, `EQUIPAMENTO_UNIDADE_09`, `LOCALIZACAO_04`, `FORNECEDOR_05`, `PROJETO_06`, `PROJETO_EQUIPAMENTO_10` |
| `lims_manutencao` | `MANUTENCAO_11` |
| `lims_pedidos` | `PEDIDO_12`, `PEDIDO_ITEM_13` |

`lims_dev` não faz parte do projeto.

- Mesmo schema: FK real e `@ManyToOne(fetch = FetchType.LAZY)`.
- Entre schemas: sem FK e sem `@ManyToOne`; só `Integer` com o ID, validado pelo Service dono da tabela.
- Sem exclusão física de registro referenciado: usuário inativa por `STATUS_02`, modelo por `STATUS_07`. Perfil é excluído (409 se houver usuário; a FK é a barreira).
- Auditoria guarda só o ID do usuário (vem do `X-Usuario-Id`, nunca do corpo). Usuário não encontrado ao exibir = "Edição por Ex-Funcionário".
- `open-in-view=false`: converter para DTO dentro da transação do Service.

## Decisões registradas

- `NivelAcesso` é enum (OPERADOR, TECNICO, GERENTE, SOLICITANTE) e guarda a lista de limitações de cada nível.
- Só o Gerente cadastra, edita, muda o status e exclui usuário (`POST`, `PUT`, `PATCH /status` e `DELETE` de `/api/usuarios` com `@PermitePerfis(GERENTE)`). Consultas, login e as rotas de Perfil seguem abertas por enquanto.
- Acessos de desenvolvimento, um por nível (Gerente, Operador, Técnico, Solicitante): `docs/sql/03_gerente_inicial.sql`, aplicado depois dos perfis; e-mails e senha no comentário do script, no banco só o hash BCrypt. Banco do zero: `00_limpar_dados.sql` → `02` → `03` → `04_dados_exemplo.sql` (o 04 conta com os acessos nos IDs 1 a 4). `05_agendamento_manutencao.sql` renomeia `DATA_PROXIMA_PREVENTIVA_11` para `DATA_AGENDAMENTO_11` (só em banco criado antes da mudança).
- Perfis iniciais: `docs/sql/02_perfis_iniciais.sql` (INSERT IGNORE, aplicado à mão).
- Datas de criação via `@CreationTimestamp(source = SourceType.DB)`.
- Segurança: `@PermitePerfis(...)` no método do Controller; o `PerfilInterceptor` lê o `X-Usuario-Id` (ausente ou não numérico = 400; usuário inexistente ou não ATIVO = 403; perfil fora da lista = 403) e guarda o ID em `UsuarioAtual` (`@RequestScope`) para a auditoria.
- GERENTE é o administrador: passa em qualquer rota com `@PermitePerfis`.
- Fornecedor, Localização e Projeto: escrita por Operador ou Gerente; sem DELETE (são referenciados).
- Projeto: datas opcionais; se as duas vierem, fim antes do início = 400. Vínculo com unidades só no cadastro e no disparo do equipamento (`idProjeto`); consulta em `GET /api/projetos/{id}/unidades`.
- Equipamento: cadastrar o modelo cria de 1 a 50 unidades na mesma transação (`EquipamentoService` orquestra; `EquipamentoUnidadeService` cria e gera o número de série com o `GeradorNumeroSerie`; `ProjetoService` vincula). Escritas de modelo e unidade: Operador ou Gerente. Disparo em modelo INATIVO = 409. Select de modelos só ATIVOS. Cadastro e disparo aceitam `dataAquisicao` (opcional, não pode ser futura; sem ela vale a data do cadastro) para todas as unidades criadas.
- Tabela geral (`GET /api/equipamentos`): uma linha por unidade, filtros nome, fabricante, tipo e status da unidade; mostra unidades de modelos inativos.
- Manutenção (lims_manutencao, só IDs de unidade e usuários): abrir (Técnico) grava `dataInicio` e passa a unidade para EM_MANUTENCAO; `PATCH .../iniciar` (Técnico) leva ABERTA a EM_ANDAMENTO; encerrar (Operador, com notas) e cancelar (Técnico) valem para ABERTA/EM_ANDAMENTO (senão 409), gravam `dataFim` e devolvem a unidade para DISPONIVEL. Unidade EM_MANUTENCAO ou RECICLADA não recebe chamado (409). Responsável precisa existir (404) e estar ATIVO (409). PUT vale em qualquer status.
- Agendamento (`dataAgendamento`, coluna `DATA_AGENDAMENTO_11`): dia marcado para o chamado, obrigatório nos três tipos. Ao abrir, hoje ou futuro (`@FutureOrPresent`); no PUT também obrigatório, e só pode ir para o passado se não mudar (400).
- Filtros de manutenção (`?filtro=`): total, urgentes (URGENTE ainda em aberto), andamento (EM_ANDAMENTO), proximos (em aberto, agendados nos próximos 30 dias). Mesma regra em `/preventivas/proximas` e `/contagem`.
- Pedido: Solicitante ou Operador abre (nasce PENDENTE, `idUsuario` = X-Usuario-Id). Só o dono ou um Gerente edita (PUT substitui os itens; `POST /{id}/itens` acrescenta), e só PENDENTE (403/409). `/aprovacao` (Gerente): PENDENTE → APROVADO ou REPROVADO. `/meus` vale para Solicitante e Operador. `/status` (Gerente): só CONCLUIDO, a partir de APROVADO (outro valor = 400). `/resposta` (Gerente) grava a observação sem mudar o status. `DecisaoPedido` sem EM_ANALISE. `PedidoLinha` e `PedidoDetalhe` trazem o `idUsuario` do dono (o web decide o botão Editar). A lista traz `totalItens` e os `itens` (`PedidoItemDetalhe`), buscados de uma vez por `listarDetalhesPorPedidos`.
- Itens: EQUIPAMENTO exige `idEquipamento`, USO_GERAL exige `descricaoItem` (400). Equipamento precisa existir (404) e estar ATIVO (409). Os itens são gravados pelo `PedidoItemService` (dono de PEDIDO_ITEM_13), sem cascata JPA.
- `UsuarioAtual` também guarda o `nivelAcesso` (`isGerente()`), preenchido pelo interceptor.
- Relatórios (só Gerente; substituem os três resumos do doc 3.4): `GET /api/relatorios/equipamentos` lista cards dos modelos (ativos e inativos; filtros nome, fabricante, tipo, status) e `GET /api/relatorios/equipamentos/{id}` gera o relatório do modelo: modelo (fornecedor, auditoria), unidades (localização, auditoria, projetos, manutenções) e pedidos que citam o modelo. O `RelatorioService` só lê e só chama Services; número de consultas fixo por relatório.
- Identificação legível do equipamento: campo `equipamento` = nome + modelo ("Fone de ouvido HD-200"), vindo de `EquipamentoModelo.getIdentificacao()` (getter calculado, não é coluna); unidade = "FO-2604 · Fone de ouvido HD-200" (`EquipamentoUnidade.getIdentificacao()`). Usado em unidades, manutenções, projetos, itens de pedido e nos selects (`/api/equipamentos/select`, `/api/unidades/select`).
- Localização é obrigatória no cadastro, no disparo e na atualização do modelo; as unidades nascem nela. Atualizar o modelo aceita os campos do cadastro (menos quantidade): a localização passa para todas as unidades e o `idProjeto` (opcional) vincula as que ainda não estão no projeto. O "+" da tela cria pela rota própria (`POST /api/localizacoes`, fornecedores, projetos) e usa o ID devolvido.
- Auditoria nunca vazia: na criação, quem cria também é o último editor; registros antigos sem editor mostram quem criou. Responsável da manutenção é obrigatório.
- Detalhe do usuário traz o perfil completo (`descricaoPerfil`, `nivelAcesso`); select de perfis mostra o nível ("Gerente (GERENTE)").
- Listagens que mostram dados de outros domínios buscam tudo de uma vez (`EquipamentoUnidadeService.buscarResumos`, `UsuarioService.buscarNomesParaExibicao`), nunca uma chamada por linha.
- Auditoria: `idUsuarioCriacao`/`idUsuarioAtualizacao` vêm do `UsuarioAtual`; o nome sai de `UsuarioService.buscarNomeParaAuditoria` ("Edição por Ex-Funcionário" se o usuário foi excluído).
- Login responde 401 (`CredenciaisInvalidasException`); `/api/usuarios/select` lista só ATIVOS.

## Ciclo por entidade

Entity → Repository → DTO (já existem) → Mapper → Service → Controller (`@Valid`, `@Tag`, `@Operation`) → Postman (sucesso, 400, 404, 409, 403) → commit.
