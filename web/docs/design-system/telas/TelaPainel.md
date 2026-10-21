Tela inicial (Meu Painel). A agenda da semana fica no centro, porque responde "o que precisa ser feito agora?".

- **Faixa de contagem:** manutenções hoje, atrasadas (em `red-600`/`red-700`), pedidos aguardando e disponibilidade.
- **Agenda da semana:** de segunda a sexta. As atrasadas ficam em `red-50` e o dia de hoje em `blue-50` com contorno `blue-600`.
- **Pedidos aguardando análise:** só os 3 mais urgentes, com link para a fila completa.
- **Fora de operação:** equipamentos em manutenção (ponto `blue-600`) com o tempo parado; os inativos são resumidos no rodapé.
- **Dados necessários:** `manutencao.dataPrevista`, `equipamento.status` com a data em que o status mudou, `pedido.prioridade` e `pedido.criadoEm`.
- Os números da prévia são ilustrativos.
