# O que colocar no dashboard

O dashboard funciona como o painel de um carro. Ele mostra velocidade, combustível e as luzes de alerta, e não o manual inteiro. A lista completa de pedidos já tem uma página própria (Pedidos). O painel responde, em poucos segundos, **"está tudo bem? o que eu preciso fazer agora?"**

## As 4 perguntas que o painel deve responder

1. **Como estão os equipamentos?** Quantos estão operacionais, em manutenção ou parados (disponibilidade em %).
2. **O que está atrasado ou vai vencer?** Manutenções preventivas e calibrações vencidas ou com vencimento nos próximos 7 a 15 dias.
3. **O que está esperando por mim?** Pedidos aguardando análise, separados por prioridade, e não a tabela inteira.
4. **Estamos melhorando?** Tempo médio de atendimento e pedidos abertos × concluídos ao longo dos meses.

## Blocos recomendados (e o dado que cada um precisa)

| Bloco | Mostra | Dado necessário |
| --- | --- | --- |
| Disponibilidade | % de equipamentos operacionais + barra por status | `equipamento.status` (operacional, em_manutencao, inativo) |
| Próximas manutenções | lista ordenada por data, com selo "vencida / 3 dias" | `equipamento.proximaManutencao` ou `manutencao.dataPrevista` |
| Calibrações | quantas vencem em 30 dias | `equipamento.validadeCalibracao` |
| Fila de pedidos | contagem por prioridade + os 3 mais urgentes | `pedido.prioridade`, `pedido.status`, `pedido.criadoEm` |
| Tempo médio de atendimento | dias entre abertura e conclusão, comparado ao mês anterior | `pedido.criadoEm`, `pedido.concluidoEm` |
| Abertos × concluídos | gráfico dos últimos 6 meses | agregação mensal de pedidos |
| Equipamentos com mais chamados | ranking dos 5 primeiros | `pedido.equipamentoId` / `manutencao.equipamentoId` |
| Atividade recente | últimas 5 ações (quem fez o quê) | log de eventos ou `atualizadoEm` + usuário |
| Ações rápidas | Novo pedido, Registrar manutenção, Cadastrar equipamento | — |

Se faltar algum campo, os que mais rendem são `status` no equipamento, `dataPrevista` na manutenção e `concluidoEm` no pedido. Com esses três já dá para montar quase todos os blocos.

## O que evitar

- Repetir a tabela completa da página Pedidos.
- Números sem contexto: "3" sozinho diz pouco, "3 · 2 de prioridade alta" ajuda a decidir.
- Contadores que quase sempre ficam em zero ocupando o lugar mais nobre da tela.
- Mais de 6 ou 7 blocos. Se tudo é destaque, nada é destaque.
