-- Criando usuários
INSERT INTO Usuarios (Nome, Email, SenhaHash, Cargo) 
VALUES ('Carlos (Engenheiro)', 'carlos@construtora.com', 'hash_da_senha_aqui', 'Engenheiro');

INSERT INTO Usuarios (Nome, Email, SenhaHash, Cargo) 
VALUES ('João (Mestre)', 'joao@construtora.com', 'hash_da_senha_aqui', 'Mestre de Obras');

-- Criando uma obra
INSERT INTO Obras (Nome_Obra, Endereco, Data_Inicio, Data_Prevista_Fim) 
VALUES ('Edifício Alpha', 'Av. Central, 1000', '2026-04-01', '2027-12-01');

-- Vinculando os usuários à obra
INSERT INTO Usuarios_Obras (Usuario_ID, Obra_ID) VALUES (1, 1);
INSERT INTO Usuarios_Obras (Usuario_ID, Obra_ID) VALUES (2, 1);

-- Criando tarefas para o Kanban
INSERT INTO Tarefas (Titulo, Descricao, Status, Data_Vencimento, Obra_ID, Responsavel_ID) 
VALUES ('Comprar Cimento', 'Adquirir 50 sacos Votorantim', 'A Fazer', '2026-03-25', 1, 1);

INSERT INTO Tarefas (Titulo, Descricao, Status, Data_Vencimento, Obra_ID, Responsavel_ID) 
VALUES ('Alvenaria 1º Andar', 'Subir paredes bloco B', 'Em Andamento', '2026-04-10', 1, 2);