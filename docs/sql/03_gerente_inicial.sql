-- LIMS CBPF: usuários de acesso para desenvolvimento, um por nível (aplicar depois de 02_perfis_iniciais.sql)
-- Só o Gerente cadastra funcionários, então um banco novo precisa de um Gerente inicial.
-- As senhas ficam só como hash BCrypt (gerado pelo mesmo BCryptPasswordEncoder da aplicação);
-- o e-mail e a senha de cada um estão no comentário ao lado. Troque antes de qualquer uso fora do ambiente local.
-- Num banco limpo ficam com os IDs 1 a 4, nesta ordem (04_dados_exemplo.sql usa esses IDs).
-- INSERT IGNORE: rodar de novo não duplica, por causa do UNIQUE em EMAIL_02.

-- ID 1 · GERENTE     · e-mail: cecilia.dev@cbpf.com     · senha: 123devtester
INSERT IGNORE INTO lims_usuarios.USUARIO_02 (NOME_02, EMAIL_02, SENHA_HASH_02, ID_PERFIL_02, STATUS_02)
SELECT 'Cecília Dev', 'cecilia.dev@cbpf.com', '$2a$10$y6890t7XqGtohraEn5ABsOUlaSGfUJiO0Au.Gwo/7Tk66ao0uVbD2', ID_PERFIL_01, 'ATIVO'
FROM lims_usuarios.PERFIL_01
WHERE NIVEL_ACESSO_01 = 'GERENTE' AND NOME_PERFIL_01 = 'Gerente';

-- ID 2 · OPERADOR    · e-mail: operador.dev@cbpf.com    · senha: 123devtester
INSERT IGNORE INTO lims_usuarios.USUARIO_02 (NOME_02, EMAIL_02, SENHA_HASH_02, ID_PERFIL_02, STATUS_02)
SELECT 'Henrique Dev', 'operador.dev@cbpf.com', '$2a$10$vP5Dk2MwUVP5Ay1yfZ35Vulk6ng9AUHMlipU8C1wOPub.4HKKzjEa', ID_PERFIL_01, 'ATIVO'
FROM lims_usuarios.PERFIL_01
WHERE NIVEL_ACESSO_01 = 'OPERADOR' AND NOME_PERFIL_01 = 'Operador';

-- ID 3 · TECNICO     · e-mail: tecnico.dev@cbpf.com     · senha: 123devtester
INSERT IGNORE INTO lims_usuarios.USUARIO_02 (NOME_02, EMAIL_02, SENHA_HASH_02, ID_PERFIL_02, STATUS_02)
SELECT 'Isabela Dev', 'tecnico.dev@cbpf.com', '$2a$10$ZHDEXQh9IVy1EBv2YmO6p.fghY32rcbEfuJaUIls6gbjwAWOav0CW', ID_PERFIL_01, 'ATIVO'
FROM lims_usuarios.PERFIL_01
WHERE NIVEL_ACESSO_01 = 'TECNICO' AND NOME_PERFIL_01 = 'Técnico';

-- ID 4 · SOLICITANTE · e-mail: solicitante.dev@cbpf.com · senha: 123devtester
INSERT IGNORE INTO lims_usuarios.USUARIO_02 (NOME_02, EMAIL_02, SENHA_HASH_02, ID_PERFIL_02, STATUS_02)
SELECT 'João Dev', 'solicitante.dev@cbpf.com', '$2a$10$xUuH1PGGrhBJTp10wG1pnuWHk1NvDMuff5mFoOtHRcA2NIWDvtyp6', ID_PERFIL_01, 'ATIVO'
FROM lims_usuarios.PERFIL_01
WHERE NIVEL_ACESSO_01 = 'SOLICITANTE' AND NOME_PERFIL_01 = 'Solicitante';
