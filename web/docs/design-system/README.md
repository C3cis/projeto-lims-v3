# Gestão de Laboratório

Design system do LIMS do laboratório: cadastro de equipamentos, pedidos, manutenções, funcionários e relatórios. Interface simples, funcional e profissional, com listas e cards de contagem no lugar de tabelas.

**Telas** (aba Componentes, grupo "Telas"): Meu Painel, Login, Pedidos, Pedido (detalhe), Novo pedido, Funcionários, Equipamentos, Equipamento (detalhe), Editar equipamento, Manutenções, Manutenção (detalhe), Nova manutenção e Relatórios.

## Estrutura da página

- **Layout:** menu lateral de 220px à esquerda (`navy-950`) e conteúdo em `surface-100`, com padding de 32px na horizontal e 28px na vertical.
- **Menu:** grupos Operação (Meu Painel, Pedidos, Manutenções), Cadastros (Equipamentos, Funcionários) e Análise (Relatórios). O título do grupo é 10px maiúsculo em `navy-400`; o item ativo usa `navy-850` com texto branco; contadores em pílula `blue-600` (ou `amber-500` para atrasos); usuário e sair no rodapé.
- **Cabeçalho:** título 24px/700 e subtítulo 13px `ink-muted` à esquerda; à direita, até uma ação secundária (botão branco com borda) e uma primária (`blue-600`).

## Componentes de tela

- **Faixa de contagem:** um único card dividido em 4 partes por divisórias de 1px. Cada parte tem ícone de 20px `blue-600`, número em 26px/700 e rótulo de duas linhas em 12px. Valores de alerta usam `red-600` no ícone e `red-700` no número; avisos usam `amber-700`.
- **Cards de conteúdo:** `surface-0`, borda 1px `border`, `radius-lg`, padding de 20px, título 15px/600 com link de ação 12px `blue-600` à direita.
- **Listas:** abas por status com contador, busca à direita e um filtro extra. A lista fica num card com cabeçalho em `surface-100`. A coluna principal tem título e uma linha de apoio (ID, série, solicitante), e as ações Visualizar e Editar ficam em botões de ícone.
- **Detalhe:** painel lateral de 500px à direita, com chips no cabeçalho, seções com grade de 2 colunas, histórico em linha do tempo e rodapé de ações.
- **Criar e editar:** modal de 640px com seções, campos em 2 colunas e rodapé em `surface-100`.
- **Campos:** borda neutra `#cfd6e2`, foco em `blue-600` com anel `blue-50`, erro em `red-600` só depois da validação. Escolhas curtas (prioridade, tipo) usam controle segmentado.
- **Vazios:** um campo sem valor diz o que falta ("Não informado"), em vez de "—". Uma lista vazia mostra ícone, título e a ação para preenchê-la.

## Cores com significado

- **Prioridade** é um chip preenchido: ALTA `red-50`/`red-700`, MÉDIA `amber-50`/`amber-700`, BAIXA `surface-200`/`ink-muted`.
- **Status** é sempre ponto + texto: Pendente `amber-500`, Em andamento/Em manutenção `blue-600`, Concluído/Operacional `green-600`, Inativo cinza `#a7b0c0`.
- **Prazos** usam selo: Vencida `red-50`/`red-700`, Em X dias `amber-50`/`amber-700`, prazo distante `surface-200`/`ink-muted`.
- Prioridade e status nunca dividem a mesma cor e forma.

## Fundamentos visuais

- **Base neutra, um azul de ação:** `blue-600` só para ação, item ativo e foco. Cards com borda de 1px e `shadow-card` leve.
- **Números grandes, rótulos pequenos:** contagens em 26–32px/700, rótulos em 12px `ink-muted`.
- **IDs, séries e códigos em mono** (estilo `id`, JetBrains Mono).
- **Raios:** `radius-lg` para cards, `radius-md` para botões e campos, `radius-sm` para chips.
- **Espaçamento:** `space-8` de margem de página, `space-6` de padding de card, `space-4` entre cards.

## Tipografia

Inter em toda a interface (Google Fonts) e JetBrains Mono para IDs, números de série e códigos.

## Iconografia

Ícones de traço 2px, 24×24, com cantos arredondados (estilo Lucide), definidos em `components/bundle.js` (`Lab.svg(nome)`). O ícone de um item (equipamento, manutenção) fica num quadrado `blue-50` com traço `blue-600`.

## Voz

Português direto, em frases curtas que dizem o que fazer: "3 aguardando análise", "Nenhum pedido em andamento", "Atribuir".
