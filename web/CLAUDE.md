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
- JS em módulos ES pequenos, um por página (`js/pages/pedidos.js`), mais `js/api.js`, `js/ui.js` e `js/icons.js`. Sem JS inline no HTML, sem bibliotecas externas, sem build de front.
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
| Abrir | `http://localhost:8081` |

## Estrutura

```text
src/main/java/cbpf/lims/web/
  controller/          páginas (e, no Passo 1, o repasse de /api)
src/main/resources/
  templates/           uma página por tela; fragments/layout.html
  static/css/          tokens.css, app.css
  static/js/           api.js, ui.js, icons.js, pages/*.js
  static/imagens/      logos (CBPF, LIMS)
docs/design-system/    referência visual (não é servida)
```

## Design × backend (decidido)

- Pedido: tipos `EQUIPAMENTO`/`USO_GERAL`; status `PENDENTE`, `APROVADO`, `REPROVADO`, `CONCLUIDO` (abas por eles); item USO_GERAL usa `descricaoItem`; item tem `observacao`. Sem regra de 10 caracteres na descrição. Ações por perfil: aprovar/reprovar e responder (Gerente), concluir (Operador).
- Prioridade tem 4 valores (`BAIXA`, `MEDIA`, `ALTA`, `URGENTE`) em pedido e manutenção.
- Equipamentos: uma linha por unidade (`EquipamentoItem`). Série é gerada pelo backend; "Quantidade" (1 a 50) só no cadastro; "Projeto" opcional; "Adicionar unidades" usa o disparo. Edição de unidade: localização, data de aquisição, status.
- Manutenção: sem campos de data de início e status no cadastro (o backend preenche); tipos `PREVENTIVA`, `CORRETIVA`, `PREDITIVA`; responsável obrigatório (sem "Não atribuído"); ações Iniciar, Encerrar (notas técnicas), Cancelar. Faixa usa `/contagem` (total, urgentes, andamento, proximos).
- Funcionários: tabela (não cards), abas por status (`ATIVO`, `FERIAS`, `INATIVO`) com `/contagem`.
- Login sem "Manter conectado" e "Esqueci minha senha"; acesso rápido de demonstração só em dev.
- Relatórios: exportar CSV/PDF e filtro de período ficam como estado vazio.
- Fornecedor, Localização, Projeto e Perfil não têm tela no design: modais simples a partir do "+" e, depois, uma página de cadastros auxiliares.

## Lacunas no backend

1. `UsuarioLogado` sem `nivelAcesso` (necessário para o menu por perfil).
2. `PedidoLinha` sem `descricao` (título da linha na lista).
3. `PedidoCreate` sem projeto (o design tem select de projeto).
4. Sem filtro de manutenções e pedidos por unidade/modelo (abas do detalhe do equipamento); hoje só o relatório (Gerente) traz.
5. Painel: agenda da semana, tempo médio de atendimento e abertos × concluídos não têm endpoint.
