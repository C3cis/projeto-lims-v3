-- LIMS CBPF: dados de exemplo de todas as entidades (desenvolvimento e telas da web).
-- Aplicar num banco limpo, depois de 00_limpar_dados.sql, 02_perfis_iniciais.sql e 03_gerente_inicial.sql
-- (o 03 cria os acessos de teste com os IDs 1 a 4: Cecília Dev/Gerente, Henrique Dev/Operador,
-- Isabela Dev/Técnico e João Dev/Solicitante). IDs explícitos para os vínculos ficarem estáveis.
--
-- Senha de todos os usuários abaixo: senha1234 (só o hash BCrypt fica no banco).
-- Os acessos do 03 usam a senha 123devtester (e-mails no próprio 03).
-- Campos opcionais preenchidos. Ficam vazios só os que o status exige: dataFim de manutenção ainda
-- aberta, dataConclusao de pedido não concluído e idEquipamento de item de uso geral.
-- DATA_AGENDAMENTO_11 é a data marcada para o serviço (05_agendamento_manutencao.sql).

-- =========================================================== lims_usuarios
-- Perfis (02): 1 Operador, 2 Técnico, 3 Gerente, 4 Solicitante
INSERT INTO lims_usuarios.USUARIO_02
    (ID_USUARIO_02, NOME_02, EMAIL_02, SENHA_HASH_02, ID_PERFIL_02, STATUS_02, DATA_CRIACAO_02, DATA_ATUALIZACAO_02) VALUES
    (5,  'Ana Ribeiro',     'ana.ribeiro@cbpf.br',     '$2a$10$iA13Btj7wgCCJiA/3.QFI.knyr63wZ3rlhRQyMi1BPp.kihxiMiDu', 1, 'ATIVO',   '2026-08-03 09:15:00', '2026-08-03 09:15:00'),
    (6,  'Bruno Lima',      'bruno.lima@cbpf.br',      '$2a$10$iA13Btj7wgCCJiA/3.QFI.knyr63wZ3rlhRQyMi1BPp.kihxiMiDu', 2, 'FERIAS',  '2026-08-03 09:20:00', '2026-10-01 08:00:00'),
    (7,  'Carla Mendes',    'carla.mendes@cbpf.br',    '$2a$10$iA13Btj7wgCCJiA/3.QFI.knyr63wZ3rlhRQyMi1BPp.kihxiMiDu', 3, 'ATIVO',   '2026-08-03 09:25:00', '2026-08-03 09:25:00'),
    (8,  'Diego Alves',     'diego.alves@cbpf.br',     '$2a$10$iA13Btj7wgCCJiA/3.QFI.knyr63wZ3rlhRQyMi1BPp.kihxiMiDu', 4, 'INATIVO', '2026-08-03 09:30:00', '2026-09-15 17:00:00'),
    (9,  'Elisa Rocha',     'elisa.rocha@cbpf.br',     '$2a$10$iA13Btj7wgCCJiA/3.QFI.knyr63wZ3rlhRQyMi1BPp.kihxiMiDu', 2, 'ATIVO',   '2026-08-03 09:35:00', '2026-08-03 09:35:00'),
    (10, 'Fábio Nunes',     'fabio.nunes@cbpf.br',     '$2a$10$iA13Btj7wgCCJiA/3.QFI.knyr63wZ3rlhRQyMi1BPp.kihxiMiDu', 4, 'ATIVO',   '2026-08-03 09:40:00', '2026-08-03 09:40:00'),
    (11, 'Gabriela Costa',  'gabriela.costa@cbpf.br',  '$2a$10$iA13Btj7wgCCJiA/3.QFI.knyr63wZ3rlhRQyMi1BPp.kihxiMiDu', 4, 'ATIVO',   '2026-08-03 09:45:00', '2026-08-03 09:45:00');

-- =========================================================== lims_equipamentos: cadastros de apoio
INSERT INTO lims_equipamentos.LOCALIZACAO_04 (ID_LOCALIZACAO_04, NOME_SETOR_04, DESCRICAO_04, DATA_CRIACAO_04) VALUES
    (1, 'Laboratório de Óptica',               'Bloco B, sala 204',                 '2026-08-04 10:00:00'),
    (2, 'Almoxarifado',                        'Térreo, ao lado da recepção',       '2026-08-04 10:05:00'),
    (3, 'Laboratório de Física de Partículas', 'Bloco A, sala 110',                 '2026-08-04 10:10:00'),
    (4, 'Sala de Calibração',                  'Bloco B, sala 015 (subsolo)',       '2026-08-04 10:15:00'),
    (5, 'Laboratório de Química',              'Bloco C, sala 301',                 '2026-08-04 10:20:00');

INSERT INTO lims_equipamentos.FORNECEDOR_05 (ID_FORNECEDOR_05, NOME_05, TELEFONE_05, EMAIL_05, DATA_CRIACAO_05) VALUES
    (1, 'Óptica Precisão Ltda',            '(21) 2541-3300', 'vendas@opticaprecisao.com.br',   '2026-08-04 11:00:00'),
    (2, 'Instrumentos Científicos Rio',    '(21) 3326-7700', 'contato@icrio.com.br',           '2026-08-04 11:05:00'),
    (3, 'Áudio Pro Distribuidora',         '(11) 4002-8922', 'comercial@audiopro.com.br',      '2026-08-04 11:10:00'),
    (4, 'EletroMedição Comercial',         '(21) 2233-4455', 'atendimento@eletromedicao.com.br', '2026-08-04 11:15:00');

INSERT INTO lims_equipamentos.PROJETO_06 (ID_PROJETO_06, NOME_06, DESCRICAO_06, DATA_INICIO_06, DATA_FIM_06, DATA_CRIACAO_06) VALUES
    (1, 'Fotônica Integrada',          'Desenvolvimento de chips ópticos para comunicação de dados.', '2026-03-01', '2027-06-30', '2026-08-05 09:00:00'),
    (2, 'Física de Altas Energias',    'Montagem e teste de detectores para o experimento do CERN.',  '2026-01-15', '2028-12-31', '2026-08-05 09:10:00'),
    (3, 'Materiais Nanoestruturados',  'Caracterização elétrica e óptica de filmes finos.',           '2026-08-01', '2027-07-31', '2026-08-05 09:20:00');

-- =========================================================== lims_equipamentos: modelos e unidades
-- Auditoria: Ana (5) e Henrique Dev (2) cadastraram; Carla (7) editou alguns
INSERT INTO lims_equipamentos.EQUIPAMENTO_MODELO_07
    (ID_EQUIPAMENTO_07, NOME_07, MODELO_07, FABRICANTE_07, TIPO_07, DESCRICAO_07, ID_FORNECEDOR_07, STATUS_07,
     DATA_CRIACAO_07, ID_USUARIO_CRIACAO_07, DATA_ATUALIZACAO_07, ID_USUARIO_ATUALIZACAO_07) VALUES
    (1, 'Osciloscópio Digital',    'TBS1104', 'Tektronix',  'Medição', 'Osciloscópio de 4 canais, 100 MHz.',             2, 'ATIVO',   '2026-08-10 09:00:00', 5, '2026-08-10 09:00:00', 5),
    (2, 'Multímetro Digital',      'UT-61E',  'Uni-T',      'Medição', 'Multímetro True RMS com interface USB.',         4, 'ATIVO',   '2026-08-10 09:30:00', 5, '2026-09-01 14:00:00', 7),
    (3, 'Laser de Hélio-Neônio',   'HNL050L', 'Thorlabs',   'Óptica',  'Laser HeNe de 5 mW, 632,8 nm.',                  1, 'ATIVO',   '2026-08-11 10:00:00', 2, '2026-08-11 10:00:00', 2),
    (4, 'Fonte de Alimentação DC', 'E3631A',  'Keysight',   'Energia', 'Fonte tripla de bancada, 0-25 V.',               4, 'ATIVO',   '2026-08-11 10:30:00', 2, '2026-08-11 10:30:00', 2),
    (5, 'Fone de Ouvido',          'HD-200',  'Sennheiser', 'Áudio',   'Fone fechado para monitoramento de sinais.',     3, 'ATIVO',   '2026-08-12 15:00:00', 5, '2026-08-12 15:00:00', 5),
    (6, 'Microscópio Óptico',      'CX23',    'Olympus',    'Óptica',  'Microscópio binocular; modelo substituído.',     1, 'INATIVO', '2026-08-12 16:00:00', 5, '2026-10-05 11:00:00', 7);

-- Número de série: 2 iniciais do modelo + "-" + ano (26) + ID com 2 dígitos (regra do GeradorNumeroSerie)
-- EM_MANUTENCAO: unidades 5 e 9 (chamados em aberto abaixo). RECICLADA: unidade 18.
INSERT INTO lims_equipamentos.EQUIPAMENTO_UNIDADE_09
    (ID_UNIDADE_09, NUMERO_SERIE_09, ID_EQUIPAMENTO_09, ID_LOCALIZACAO_09, DATA_AQUISICAO_09, STATUS_09,
     DATA_CRIACAO_09, ID_USUARIO_CRIACAO_09, DATA_ATUALIZACAO_09, ID_USUARIO_ATUALIZACAO_09) VALUES
    (1,  'OD-2601', 1, 3, '2026-07-20', 'EM_USO',        '2026-08-10 09:00:00', 5, '2026-09-10 10:00:00', 5),
    (2,  'OD-2602', 1, 3, '2026-07-20', 'DISPONIVEL',    '2026-08-10 09:00:00', 5, '2026-08-10 09:00:00', 5),
    (3,  'OD-2603', 1, 4, '2026-07-20', 'DISPONIVEL',    '2026-08-10 09:00:00', 5, '2026-09-03 16:30:00', 5),
    (4,  'MD-2604', 2, 5, '2026-06-15', 'EM_USO',        '2026-08-10 09:30:00', 5, '2026-09-01 14:00:00', 7),
    (5,  'MD-2605', 2, 4, '2026-06-15', 'EM_MANUTENCAO', '2026-08-10 09:30:00', 5, '2026-10-14 08:30:00', 3),
    (6,  'MD-2606', 2, 2, '2026-06-15', 'DISPONIVEL',    '2026-08-10 09:30:00', 5, '2026-08-10 09:30:00', 5),
    (7,  'MD-2607', 2, 2, '2026-06-15', 'DISPONIVEL',    '2026-08-10 09:30:00', 5, '2026-08-10 09:30:00', 5),
    (8,  'LH-2608', 3, 1, '2026-05-02', 'EM_USO',        '2026-08-11 10:00:00', 2, '2026-08-20 09:00:00', 2),
    (9,  'LH-2609', 3, 1, '2026-05-02', 'EM_MANUTENCAO', '2026-08-11 10:00:00', 2, '2026-10-19 13:00:00', 9),
    (10, 'FA-2610', 4, 3, '2026-04-10', 'EM_USO',        '2026-08-11 10:30:00', 2, '2026-08-11 10:30:00', 2),
    (11, 'FA-2611', 4, 5, '2026-04-10', 'DISPONIVEL',    '2026-08-11 10:30:00', 2, '2026-09-22 11:00:00', 3),
    (12, 'FA-2612', 4, 2, '2026-04-10', 'DISPONIVEL',    '2026-08-11 10:30:00', 2, '2026-08-11 10:30:00', 2),
    (13, 'FO-2613', 5, 1, '2026-08-01', 'EM_USO',        '2026-08-12 15:00:00', 5, '2026-08-12 15:00:00', 5),
    (14, 'FO-2614', 5, 1, '2026-08-01', 'DISPONIVEL',    '2026-08-12 15:00:00', 5, '2026-09-25 17:00:00', 5),
    (15, 'FO-2615', 5, 2, '2026-08-01', 'DISPONIVEL',    '2026-08-12 15:00:00', 5, '2026-08-12 15:00:00', 5),
    (16, 'FO-2616', 5, 2, '2026-08-01', 'DISPONIVEL',    '2026-08-12 15:00:00', 5, '2026-08-12 15:00:00', 5),
    (17, 'MO-2617', 6, 5, '2025-11-20', 'DISPONIVEL',    '2026-08-12 16:00:00', 5, '2026-09-30 15:00:00', 5),
    (18, 'MO-2618', 6, 2, '2025-11-20', 'RECICLADA',     '2026-08-12 16:00:00', 5, '2026-10-05 11:00:00', 7);

INSERT INTO lims_equipamentos.PROJETO_EQUIPAMENTO_10 (ID_VINCULO_10, ID_PROJETO_10, ID_UNIDADE_10, DATA_VINCULACAO_10) VALUES
    (1, 2, 1,  '2026-08-10 09:00:00'),
    (2, 2, 2,  '2026-08-10 09:00:00'),
    (3, 3, 4,  '2026-08-10 09:30:00'),
    (4, 1, 8,  '2026-08-11 10:00:00'),
    (5, 1, 9,  '2026-08-11 10:00:00'),
    (6, 2, 10, '2026-08-11 10:30:00'),
    (7, 1, 13, '2026-08-12 15:00:00'),
    (8, 1, 14, '2026-08-12 15:00:00');

-- =========================================================== lims_manutencao
-- Responsáveis: Elisa (9) e Isabela Dev (3), técnicas ativas. Encerramentos pela Operadora Ana (5).
INSERT INTO lims_manutencao.MANUTENCAO_11
    (ID_MANUTENCAO_11, ID_UNIDADE_11, ID_USUARIO_RESPONSAVEL_11, TIPO_11, DATA_INICIO_11, DATA_FIM_11, DATA_AGENDAMENTO_11,
     STATUS_11, PRIORIDADE_11, DESCRICAO_11, NOTAS_TECNICAS_11,
     DATA_CRIACAO_11, ID_USUARIO_CRIACAO_11, DATA_ATUALIZACAO_11, ID_USUARIO_ATUALIZACAO_11) VALUES
    (1, 3,  9, 'PREVENTIVA', '2026-09-02 09:00:00', '2026-09-03 16:30:00', '2026-09-02', 'CONCLUIDA',    'MEDIA',
        'Calibração semestral do osciloscópio.', 'Calibrado com gerador de referência; desvio dentro de 0,5%.',
        '2026-09-02 09:00:00', 9, '2026-09-03 16:30:00', 5),
    (2, 5,  3, 'CORRETIVA',  '2026-10-13 10:00:00', NULL,                  '2026-10-28', 'EM_ANDAMENTO', 'ALTA',
        'Leitura de tensão instável na escala de 20 V.', 'Suspeita de oxidação no seletor; contatos em limpeza.',
        '2026-10-13 10:00:00', 3, '2026-10-14 08:30:00', 3),
    (3, 9,  9, 'PREDITIVA',  '2026-10-19 13:00:00', NULL,                  '2026-11-04', 'ABERTA',       'URGENTE',
        'Potência de saída caindo 8% em uma semana.', 'Aguardando medidor de potência para diagnóstico.',
        '2026-10-19 13:00:00', 9, '2026-10-19 13:00:00', 9),
    (4, 11, 3, 'CORRETIVA',  '2026-09-20 14:00:00', '2026-09-22 11:00:00', '2026-09-21', 'CANCELADA',    'BAIXA',
        'Ventoinha ruidosa.', 'Cancelado: ruído normal após aquecimento, sem defeito.',
        '2026-09-20 14:00:00', 3, '2026-09-22 11:00:00', 3),
    (5, 14, 9, 'PREVENTIVA', '2026-09-24 09:00:00', '2026-09-25 17:00:00', '2026-09-24', 'CONCLUIDA',    'BAIXA',
        'Troca preventiva das almofadas.', 'Almofadas e cabo substituídos; teste de áudio aprovado.',
        '2026-09-24 09:00:00', 9, '2026-09-25 17:00:00', 5),
    (6, 17, 3, 'PREVENTIVA', '2026-09-29 10:00:00', '2026-09-30 15:00:00', '2026-09-29', 'CONCLUIDA',    'MEDIA',
        'Limpeza das objetivas e alinhamento.', 'Objetivas limpas; iluminação realinhada.',
        '2026-09-29 10:00:00', 3, '2026-09-30 15:00:00', 5);

-- =========================================================== lims_pedidos
-- Solicitantes: Fábio (10), Gabriela (11), João Dev (4). Respostas: Carla (7), Cecília Dev (1); conclusão: Ana (5).
INSERT INTO lims_pedidos.PEDIDO_12
    (ID_PEDIDO_12, ID_USUARIO_12, TIPO_PEDIDO_12, DESCRICAO_12, DATA_PEDIDO_12, STATUS_12, PRIORIDADE_12,
     OBSERVACAO_STATUS_12, ID_USUARIO_STATUS_12, DATA_ATUALIZACAO_STATUS_12, DATA_CONCLUSAO_12) VALUES
    (1, 10, 'EQUIPAMENTO', 'Fones para a bancada de testes 3.',               '2026-09-01 10:00:00', 'CONCLUIDO', 'ALTA',
        'Entregue na bancada 3.',                        5, '2026-09-05 15:00:00', '2026-09-05 15:00:00'),
    (2, 11, 'USO_GERAL',   'Reposição de materiais do Laboratório de Química.', '2026-10-02 09:30:00', 'APROVADO',  'MEDIA',
        'Aprovado. Compra prevista para a próxima semana.', 7, '2026-10-03 11:00:00', NULL),
    (3, 10, 'EQUIPAMENTO', 'Multímetros e fonte para o projeto de filmes finos.', '2026-10-15 14:00:00', 'PENDENTE', 'URGENTE',
        'Verificando orçamento com a coordenação.',      1, '2026-10-16 09:00:00', NULL),
    (4, 4,  'USO_GERAL',   'Cadeiras para a sala de reuniões.',                '2026-09-20 16:00:00', 'REPROVADO', 'BAIXA',
        'Fora do escopo do laboratório; encaminhar à administração.', 7, '2026-09-22 10:00:00', NULL),
    (5, 11, 'EQUIPAMENTO', 'Osciloscópio para a Sala de Calibração.',          '2026-10-18 11:00:00', 'PENDENTE',  'MEDIA',
        'Aguardando cotação do fornecedor.',             1, '2026-10-19 10:00:00', NULL);

INSERT INTO lims_pedidos.PEDIDO_ITEM_13
    (ID_ITEM_13, ID_PEDIDO_13, ID_EQUIPAMENTO_13, DESCRICAO_ITEM_13, QUANTIDADE_13, OBSERVACAO_13) VALUES
    (1, 1, 5,    'Fones de monitoramento',            4,  'Com estojo de transporte'),
    (2, 2, NULL, 'Luvas nitrílicas (caixa com 100)',  5,  'Tamanho M'),
    (3, 2, NULL, 'Álcool isopropílico 1 L',           6,  'Grau analítico'),
    (4, 3, 2,    'Multímetros para medição de filmes', 2,  'Com pontas de prova extras'),
    (5, 3, 4,    'Fonte de bancada',                  1,  'Saída tripla'),
    (6, 4, NULL, 'Cadeira ergonômica',                2,  'Com apoio de braço'),
    (7, 5, 1,    'Osciloscópio de 4 canais',          1,  'Para calibração de sensores');
