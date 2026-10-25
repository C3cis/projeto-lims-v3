# LIMS CBPF (web)

Interface web do LIMS. Spring Boot 4.1.1, Java 25 (mesma versão do backend), Maven (`./mvnw` dentro de `web/`), Thymeleaf + HTML/CSS/JS puro, porta 8081.
Projeto separado do backend (pasta pai, porta 8080), no mesmo repositório. O web não acessa banco: tudo vem da API REST do backend em `/api`.

## Fontes da verdade

- **Dados e regras:** os DTOs e enums do backend (`../src/main/java/cbpf/lims/*/dto`, `*/enums`) e as decisões do `../CLAUDE.md`. O `name` de cada input é o nome do campo no DTO (`idUnidade`, `idUsuarioResponsavel`, `tipoPedido`...).
- **Visual:** `docs/design-system/` (`README.md` primeiro, `tokens.css`, `bundle.css`, `bundle.js`, `telas/*.html` + `telas/*.md`, `o-que-mostrar.md`). Os números dos mockups são ilustrativos.
- Quando o design pede um dado que o backend não tem: não inventar. Deixar o elemento pronto com estado vazio e anotar em "Lacunas no backend".

## Regras de ouro

- Controllers do web só servem páginas (`@Controller` devolvendo template) e o repasse de `/api/**` para o backend. Sem regra de negócio no web.
- Layout comum em `templates/fragments/layout.html` (`th:fragment` para head, menu e cabeçalho; `th:replace` nas páginas).
- Cores, espaçamentos, raios e fontes só por variáveis de `tokens.css`. Nada de cor ou tamanho solto.
- JS em módulos ES pequenos, um por página (`js/pages/pedidos.js`), mais `js/api.js`, `js/icons.js`, `js/utils/` (funções de apoio) e `js/componentes/` (peças de tela). Sem JS inline no HTML, sem bibliotecas JS externas, sem build de front. Recursos de front só como WebJar (dependência Maven servida pelo Spring em `/webjars/**`, sem internet em tempo de execução): hoje só os ícones `lucide-static`.
- Dado vindo da API entra no DOM por `textContent` ou elementos criados, nunca por `innerHTML` com template string.
- Uma única função de `fetch` (`js/api.js`): envia `X-Usuario-Id` e lê o erro do backend no formato `{"erro": "..."}`.
- Modais e painel lateral com `<dialog>` nativo (Esc fecha, foco preso, botão fechar com `aria-label`).
- Acessibilidade: contraste 4.5:1 (o cinza `#8a94a6` do design não passa; usar `--ink-muted`), foco visível, `label` ligado ao input, botão de ícone com `aria-label`.
- Campo vazio mostra "Não informado" (nunca "—"). Datas em `dd/mm/aaaa · hh:mm`, sem segundos.
- Listas são `<table>` tradicionais com o visual do design (cabeçalho `surface-100`, borda fina, chips, ações em botões de ícone), mantendo faixa de contagem, abas com contador e busca.
- Menu e ações por perfil seguem o `NivelAcesso` (OPERADOR, TECNICO, GERENTE, SOLICITANTE); o backend continua sendo a barreira (403).
- Entregar um passo por vez e parar para a usuária revisar; explicar o papel de cada arquivo.

## Comandos

| Tarefa | Comando (dentro de `web/`) |
|---|---|
| Compilar | `./mvnw clean compile` |
| Subir | `./mvnw spring-boot:run` |
| Testes | `./mvnw test` |
| Abrir | `http://localhost:8081` (guia de componentes em `/componentes`) |

- Templates e estáticos são servidos de `target/classes`: depois de editar, `./mvnw compile` copia e o DevTools reinicia.
- Backend em outro endereço: variável `LIMS_API_URL` (padrão `http://localhost:8080`). Backend fora do ar = 502 `{"erro": ...}` do próprio web.
- `.claude/launch.json` (na raiz do repositório) tem as configurações `web` e `backend` para o preview.
- Testar cada nível de acesso: contas em `../docs/sql/03_gerente_inicial.sql` (uma por nível); dados de exemplo em `../docs/sql/04_dados_exemplo.sql`.

## Estrutura

```text
src/main/java/cbpf/lims/web/
  controller/PaginasController    rotas das páginas (/login, /painel, /pedidos, /manutencoes, /equipamentos, /funcionarios, /relatorios, /componentes)
  controller/ApiProxyController   repassa /api/** ao backend (método, query, corpo, Content-Type/Accept/X-Usuario-Id)
src/main/resources/
  templates/fragments/layout.html head, pular, menu(ativo), topo(titulo, subtitulo, acoes), scripts
  templates/                      uma página por tela; componentes.html (guia, fora do menu)
  static/css/                     tokens.css (design + complementos no fim), base.css (elementos, layout, menu, cabeçalho),
                                  componentes/*.css (pessoa, botoes, cards, barra-ferramentas, tabela, chips, formularios,
                                  dialogos, estados), paginas/*.css (painel, relatorios, login), responsivo.css, impressao.css
  static/js/                      api.js, sessao.js, guarda.js, icons.js, layout.js, cadastro-rapido.js, pages/*.js
    utils/                        dom.js (el), texto.js (Não informado, iniciais, normalizar), datas.js, rotulos.js (enums)
    componentes/                  chips.js, estados.js, dialogos.js, barra-ferramentas.js, formularios.js, avisos.js
  (WebJar lucide-static)          /webjars/lucide-static/sprite.svg: ícones usados pelo icons.js
  static/imagens/                 logos (CBPF, LIMS)
docs/design-system/               referência visual (não é servida)
```

- JS de apoio: `js/utils/` só transforma dados (montar elemento, texto, datas, rótulos dos enums); `js/componentes/` monta peças de tela e tem o mesmo nome do CSS correspondente (`componentes/dialogos.js` ↔ `css/componentes/dialogos.css`). Cada página importa direto do arquivo de que precisa (não há mais `ui.js`).
- CSS: um arquivo por componente em `css/componentes/` e por página em `css/paginas/`; estilo novo vai para o arquivo do componente ou da página (ou um novo, ligado no `head` do `layout.html`). A ordem dos `<link>` no `layout.html` importa (empate de regras: vale a última): tokens, base, componentes, páginas, responsivo, impressão.
- Ícones: Lucide do WebJar `lucide-static` (versão no `pom.xml`; o `webjars-locator-lite` deixa a URL sem versão). As telas usam nomes curtos (`<i data-i="edit">`, `icone('edit')`) e o mapa `LUCIDE` do `js/icons.js` traduz para o nome do Lucide (`edit` → `pencil`). Ícone novo: escolher em lucide.dev e acrescentar no mapa. Dependência nova no `pom.xml` exige parar e subir o web (o DevTools não recarrega jars).
- Ações do cabeçalho: o `<div class="act" id="acoes">` fica dentro do `<header th:replace=...>`, senão aparece duas vezes.
- Sessão em `localStorage` (`lims.sessao`: id, nome, nomePerfil, nivelAcesso). Login = `POST /api/usuarios/login` + `GET /api/usuarios/{id}` para o `nivelAcesso`.
- Menu: Funcionários e Relatórios só para GERENTE (`data-niveis`); o resto para todos.
- Status: ponto `pendente` (âmbar), `andamento` (azul), `ok` (verde), `off` (cinza), `neg` (vermelho, só REPROVADO). Mapa em `js/componentes/chips.js` (`CLASSE_STATUS`).
- Formulário: seção = `<section class="lb-fsec"><h3>`; grupo de rádios (controle segmentado) = `<fieldset class="lb-field"><legend>` + `.lb-seg`.

## Design × backend (decidido)

- Pedido: tipos `EQUIPAMENTO`/`USO_GERAL`; status `PENDENTE`, `APROVADO`, `REPROVADO`, `CONCLUIDO` (abas por eles); item USO_GERAL usa `descricaoItem`; item tem `observacao`. Sem regra de 10 caracteres na descrição. Ações por perfil: aprovar/reprovar e responder (Gerente), concluir (Gerente).
- Pedidos (tela): o Técnico não acessa (fora do menu, `guarda.js` manda para o painel, e o bloco de pedidos do painel some para ele). Solicitante e Operador abrem pedido; Editar só para o dono (`idUsuario`) ou Gerente. Solicitante e Operador listam só os seus (`/meus`), o Gerente `/api/pedidos`; concluir é do Gerente; abas, busca (ID, solicitante, itens) e filtro de tipo são no navegador. Coluna Itens = etiquetas cinza (`.lb-etiqueta`: nome + modelo do equipamento ou a descrição do uso geral, "×N" se quantidade > 1), só o primeiro e depois "+N" (os outros no title), numa linha só; `.lb-item` é do formulário. Título do detalhe = "Pedido de <tipo>" (a descrição vai numa seção). Sem projeto e sem `POST /{id}/itens` na tela (o PUT já substitui os itens). Ações num modal único (`ACOES` em pedidos.js); a observação só é obrigatória na resposta.
- Equipamentos (tela): lista por unidade com abas pelo status da unidade; o painel mostra o modelo da unidade clicada com abas Dados, Unidades, Manutenções (lista total filtrada pelas séries) e Pedidos (só Gerente, via relatório). Editar modelo sempre; Adicionar unidades e Inativar só em modelo ATIVO (o backend barra o disparo e não tem reativar). Na edição de unidade, `EM_MANUTENCAO` fica travado (quem muda é o chamado). O "+" de localização, fornecedor e projeto usa `js/cadastro-rapido.js`; `confirmar()` de `js/componentes/dialogos.js` substitui o `window.confirm`.
- Manutenções (tela): sem acesso para o Solicitante (fora do menu; `guarda.js` manda para o painel, e o bloco "Próximos agendamentos" do painel some para ele; "Fora de operação" e a aba do equipamento continuam). lista de `?filtro=` do backend (select "Todos / Urgentes / Agendados em 30 dias") com abas por status, busca e tipo no navegador. Formulário de abrir: unidade agrupada por modelo, só DISPONIVEL/EM_USO (vem de `GET /api/equipamentos`, porque `/api/unidades/select` não tem status); responsável = usuários ativos, começa em quem está logado. Agendamento (`dataAgendamento`, calendário) obrigatório nos três tipos, mínimo hoje ao abrir; na edição fica livre (o backend só barra mudar para o passado). Colunas "Abertura" (`dataInicio`) e "Agendamento" (`seloAgendamento`: ABERTA = dias que faltam ou "Vencida há N dias"; EM_ANDAMENTO = "Vencimento em N dias" ou "Venceu há N dias"; CONCLUIDA/CANCELADA = "Encerrado"), também no detalhe e no painel. Tipo com cor suave própria (`chipTipoManutencao`, `.lb-type--preventiva/corretiva/preditiva`), também em equipamentos e relatórios. Edição: unidade fixa. Encerrar num modal com notas obrigatórias; cancelar com `confirmar()`. "Abrir equipamento" leva a `/equipamentos?unidade=N`.
- Funcionários (tela): tabela (não cards) com abas por status e `/contagem`; selo de perfil pelo nível de `/api/perfis`; filtro por perfil. Só Gerente escreve: cadastrar (senha 8+ com confirmação no web), editar (senha vazia mantém), status (ATIVO/FERIAS/INATIVO pela linha e pelo painel) e excluir (apaga; registros antigos viram "Edição por Ex-Funcionário"). A linha "(você)" não oferece status nem excluir. Painel mostra as limitações do nível (`/api/perfis/{id}/limitacoes`).
- Diálogos: todo fechamento passa por `fecharDialogo()` (Esc, `[data-fechar]`, clique fora), que dispara `lb-fechado` (constante `FECHADO` de `js/componentes/dialogos.js`). Não usar o evento nativo `close`: o Chrome do preview não entrega e o `confirmar()` ficava sem resposta.
- Prioridade tem 4 valores (`BAIXA`, `MEDIA`, `ALTA`, `URGENTE`) em pedido e manutenção.
- Equipamentos: uma linha por unidade (`EquipamentoItem`). Série é gerada pelo backend; "Quantidade" (1 a 50) só no cadastro; "Projeto" opcional; "Adicionar unidades" usa o disparo. Edição de unidade: localização, data de aquisição, status.
- Manutenção: sem campos de data de início e status no cadastro (o backend preenche); tipos `PREVENTIVA`, `CORRETIVA`, `PREDITIVA`; responsável obrigatório (sem "Não atribuído"); ações Iniciar, Encerrar (notas técnicas), Cancelar. Faixa usa `/contagem` (total, urgentes, andamento, proximos).
- Funcionários: tabela (não cards), abas por status (`ATIVO`, `FERIAS`, `INATIVO`) com `/contagem`.
- Login sem "Manter conectado" e "Esqueci minha senha"; sem botões de acesso rápido (exigiriam senha no código da página). Erros do backend (401) aparecem como vieram, num aviso acima dos campos.
- Páginas protegidas por `js/guarda.js` (script clássico no `<head>` do fragmento): sem sessão vai para `/login?voltar=<página>`; o login só aceita `voltar` interno.
- Relatórios (tela, só Gerente): o relatório do backend é por modelo; primeiro cartões dos modelos (abas ativo/inativo, busca, tipo), depois a ficha (dados, faixa, unidades com projetos, manutenções, pedidos com a quantidade do modelo, registro). Período (30/90/365 dias), CSV por tabela (`;` + BOM, descrição única em `COLUNAS` para tela e CSV) e "Imprimir ou salvar PDF" (`window.print` + `@media print`) são feitos no navegador. Outro nível recebe 403 e a tela explica. Link aceito: `/relatorios?id=N`.
- Painel: faixa (chamados abertos, urgentes em aberto, pedidos aguardando, % de unidades operacionais sem as RECICLADAS), "Próximos agendamentos" no lugar da agenda da semana (chamados em aberto pela `dataAgendamento`, vencidos + próximos 30 dias), 3 pedidos mais urgentes (Solicitante vê `/meus`) e unidades EM_MANUTENCAO com o chamado aberto. Contadores do menu: pedidos PENDENTES (Gerente) e urgentes (Técnico/Operador).
- Links que as telas precisam atender: `/pedidos?acao=novo`, `/pedidos?id=N`, `/pedidos?status=PENDENTE`, `/manutencoes?acao=nova`, `/manutencoes?filtro=proximos`, `/equipamentos?status=EM_MANUTENCAO`.
- Fornecedor, Localização, Projeto e Perfil não têm tela no design: modais simples a partir do "+" e, depois, uma página de cadastros auxiliares.

## Lacunas no backend

1. `UsuarioLogado` sem `nivelAcesso`: contornado no web (segunda chamada a `GET /api/usuarios/{id}`); incluir no login economizaria a chamada.
2. `PedidoLinha` sem `descricao` (título da linha na lista).
3. `PedidoCreate` sem projeto (o design tem select de projeto).
4. Sem filtro de manutenções e pedidos por unidade/modelo (abas do detalhe do equipamento); hoje só o relatório (Gerente) traz.
5. Painel: agenda da semana, tempo médio de atendimento e abertos × concluídos não têm endpoint.
6. Pedido guarda só a última mudança de status (`respondidoPor`, `dataAtualizacaoStatus`): depois de concluído, o histórico perde quem aprovou e quando; a resposta do Gerente também sobrescreve esses campos.
7. `PUT /api/unidades/{id}` aceita qualquer status, inclusive `EM_MANUTENCAO`, sem chamado aberto (e tirar de `EM_MANUTENCAO` à mão deixa o chamado sem efeito). O web trava, mas a regra devia estar no Service.
8. Modelo inativado não volta: não há rota de reativar.
9. `EquipamentoItem` sem o status do modelo: a lista não consegue marcar unidades de modelos inativos (o botão rápido de inativar usa `/api/equipamentos/select` para saber quais estão ativos).
10. `PATCH /manutencoes/{id}/iniciar` não grava data: o histórico mostra "Atendimento iniciado · data não registrada".
11. Encerrar e cancelar devolvem a unidade sempre para DISPONIVEL: uma unidade que estava EM_USO antes do chamado perde esse status.
12. `PATCH /api/usuarios/{id}/status` e `DELETE /api/usuarios/{id}` aceitam o próprio usuário logado: um Gerente pode se inativar ou se excluir e ficar sem acesso (o web esconde, mas a regra devia estar no Service). O mesmo vale para trocar o próprio perfil no PUT.
14. `UsuarioItem` sem `nivelAcesso`: a lista filtra por nome de perfil, não por nível.
