-- LIMS CBPF: apaga TODOS os dados das 11 tabelas e zera os IDs (a estrutura fica).
-- Uso em desenvolvimento, para recomeçar do zero. Depois rode, nesta ordem:
--   02_perfis_iniciais.sql, 03_gerente_inicial.sql e (opcional) 04_dados_exemplo.sql
-- ATENÇÃO: não tem volta. Faça backup antes se precisar dos dados:
--   mysqldump -u root -p --databases lims_usuarios lims_equipamentos lims_manutencao lims_pedidos > backup.sql

SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE lims_pedidos.PEDIDO_ITEM_13;
TRUNCATE TABLE lims_pedidos.PEDIDO_12;
TRUNCATE TABLE lims_manutencao.MANUTENCAO_11;
TRUNCATE TABLE lims_equipamentos.PROJETO_EQUIPAMENTO_10;
TRUNCATE TABLE lims_equipamentos.EQUIPAMENTO_UNIDADE_09;
TRUNCATE TABLE lims_equipamentos.EQUIPAMENTO_MODELO_07;
TRUNCATE TABLE lims_equipamentos.PROJETO_06;
TRUNCATE TABLE lims_equipamentos.FORNECEDOR_05;
TRUNCATE TABLE lims_equipamentos.LOCALIZACAO_04;
TRUNCATE TABLE lims_usuarios.USUARIO_02;
TRUNCATE TABLE lims_usuarios.PERFIL_01;

SET FOREIGN_KEY_CHECKS = 1;
