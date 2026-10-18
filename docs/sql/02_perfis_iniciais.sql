-- LIMS CBPF: perfis iniciais (aplicar depois do lims_schema_v2.sql)
-- Sem eles nenhum usuário pode ser criado (FK USUARIO_02.ID_PERFIL_02).
-- INSERT IGNORE: rodar de novo não duplica, por causa do UNIQUE em NOME_PERFIL_01.

INSERT IGNORE INTO lims_usuarios.PERFIL_01 (NOME_PERFIL_01, DESCRICAO_01, NIVEL_ACESSO_01) VALUES
    ('Operador',    'Executa trabalhos, atualiza status e registra materiais e equipamentos', 'OPERADOR'),
    ('Técnico',     'Registra manutenções e as atualiza',                                     'TECNICO'),
    ('Gerente',     'Acessa relatórios e aprova pedidos',                                     'GERENTE'),
    ('Solicitante', 'Cadastra pedidos e acompanha o status',                                  'SOLICITANTE');
