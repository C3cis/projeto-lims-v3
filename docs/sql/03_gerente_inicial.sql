-- LIMS CBPF: primeiro Gerente (aplicar depois de 02_perfis_iniciais.sql)
-- Só o Gerente cadastra funcionários, então um banco novo precisa de um Gerente inicial.
-- Usuário de desenvolvimento: cecilia.dev@cbpf.com. A senha fica só como hash BCrypt (gerado pelo
-- mesmo BCryptPasswordEncoder da aplicação); troque-a antes de qualquer uso fora do ambiente local.
-- INSERT IGNORE: rodar de novo não duplica, por causa do UNIQUE em EMAIL_02.

INSERT IGNORE INTO lims_usuarios.USUARIO_02 (NOME_02, EMAIL_02, SENHA_HASH_02, ID_PERFIL_02, STATUS_02)
SELECT 'Cecília Dev', 'cecilia.dev@cbpf.com', '$2a$10$y6890t7XqGtohraEn5ABsOUlaSGfUJiO0Au.Gwo/7Tk66ao0uVbD2', ID_PERFIL_01, 'ATIVO'
FROM lims_usuarios.PERFIL_01
WHERE NIVEL_ACESSO_01 = 'GERENTE' AND NOME_PERFIL_01 = 'Gerente';
