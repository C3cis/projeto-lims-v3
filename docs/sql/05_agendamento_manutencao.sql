-- LIMS CBPF: a data da manutenção passa a ser o agendamento do chamado (data marcada para o serviço),
-- obrigatório nos três tipos. Renomeia a coluna; os valores existentes ficam.
-- Aplicar uma vez, depois do lims_schema_v2.sql (e antes do 04_dados_exemplo.sql num banco novo).

ALTER TABLE lims_manutencao.MANUTENCAO_11 RENAME COLUMN DATA_PROXIMA_PREVENTIVA_11 TO DATA_AGENDAMENTO_11;
