-- 1. Tabela de Usuários (Acesso e Autenticação)
CREATE TABLE Usuarios (
    ID INT IDENTITY(1,1) PRIMARY KEY,
    Nome VARCHAR(100) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    SenhaHash VARCHAR(255) NOT NULL,
    Cargo VARCHAR(50) NOT NULL 
    -- Cargos sugeridos: 'Administrador', 'Engenheiro', 'Mestre de Obras'
);

-- 2. Tabela de Obras (Os Projetos)
CREATE TABLE Obras (
    ID INT IDENTITY(1,1) PRIMARY KEY,
    Nome_Obra VARCHAR(150) NOT NULL,
    Endereco VARCHAR(255),
    Data_Inicio DATE,
    Data_Prevista_Fim DATE,
    Status VARCHAR(50) DEFAULT 'Planejamento'
);

-- 3. Tabela de Relacionamento (Quem trabalha em qual Obra)
CREATE TABLE Usuarios_Obras (
    Usuario_ID INT,
    Obra_ID INT,
    PRIMARY KEY (Usuario_ID, Obra_ID),
    FOREIGN KEY (Usuario_ID) REFERENCES Usuarios(ID) ON DELETE CASCADE,
    FOREIGN KEY (Obra_ID) REFERENCES Obras(ID) ON DELETE CASCADE
);

-- 4. Tabela de Tarefas (O coração do Kanban)
CREATE TABLE Tarefas (
    ID INT IDENTITY(1,1) PRIMARY KEY,
    Titulo VARCHAR(150) NOT NULL,
    Descricao VARCHAR(500),
    Status VARCHAR(50) DEFAULT 'A Fazer', 
    -- Status sugeridos: 'A Fazer', 'Em Andamento', 'Concluido'
    Data_Criacao DATETIME DEFAULT GETDATE(),
    Data_Vencimento DATE,
    Obra_ID INT NOT NULL,
    Responsavel_ID INT,
    FOREIGN KEY (Obra_ID) REFERENCES Obras(ID) ON DELETE CASCADE,
    FOREIGN KEY (Responsavel_ID) REFERENCES Usuarios(ID)
);