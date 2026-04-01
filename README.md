# 🏗️ Moraes Ferro Engenharia - Gestão de Obras (Kanban)

![Status](https://img.shields.io/badge/Status-Concluído-success)
![Extensão](https://img.shields.io/badge/Projeto-Extensão_Universitária-blue)
![C#](https://img.shields.io/badge/Backend-C%23_.NET_Core-512BD4)
![JS](https://img.shields.io/badge/Frontend-Vanilla_JS-F7DF1E)

## 📖 1. Objetivo e Contextualização Extensionista
Este projeto foi desenvolvido como requisito da disciplina de **Gerência de Projetos de Software e Desenvolvimento Web**. O objetivo é aplicar o conhecimento acadêmico para resolver uma demanda real da **Construtora Alpha** (parceira do projeto).

**O Problema:** Descompasso de comunicação entre o escritório central e o canteiro de obras. O acompanhamento de tarefas operacionais (compras, concretagem, alvenaria) era feito de forma descentralizada via aplicativos de mensagens, gerando atrasos e perda de informações.

**A Solução:** Um sistema web responsivo para gestão centralizada de tarefas, permitindo a criação de projetos (obras), atribuição de responsáveis e acompanhamento visual em tempo real através de um quadro Kanban e um calendário interativo.

## ⚙️ 2. Metodologia de Desenvolvimento
O projeto foi gerenciado utilizando a metodologia ágil **Scrum adaptado**, dividido em *Sprints* focadas em entregas de valor contínuo para a construtora. 
* O mapeamento e controle das atividades da equipe de desenvolvimento foram documentados via **[Link para o seu Trello/Jira aqui]**.
* A prototipação visual inicial das telas foi construída no Figma.

## ✨ 3. Funcionalidades Implementadas
- [x] **Autenticação Segura:** Login baseado em perfis (Role-Based Access Control) utilizando Token JWT.
- [x] **Gestão de Projetos:** Criação e acompanhamento do escopo das obras.
- [x] **Quadro Kanban Dinâmico:** Interface *Drag and Drop* para movimentação de tarefas entre "A Fazer", "Em Andamento" e "Concluído", com atualização assíncrona no banco de dados.
- [x] **Visão de Cronograma:** Integração com `FullCalendar.io` para visualização de prazos e detecção de gargalos de entrega.

## ☁️ 4. Arquitetura e Tecnologias
O sistema foi arquitetado com separação clara de responsabilidades (Front-end e Back-end) visando alta escalabilidade e deploy em ambiente Cloud (Microsoft Azure).

* **Front-end:** HTML5, CSS3, JavaScript (Vanilla), Fetch API.
* **Back-end:** C# com ASP.NET Core 8 Web API.
* **Banco de Dados:** SQL Server modelado com relacionamentos íntegros.
* **ORM:** Entity Framework Core.
* **Segurança:** Autenticação via JSON Web Tokens (JWT).


## 🚀 5. Como Executar o Projeto Localmente

### Pré-requisitos
* [.NET 8 SDK](https://dotnet.microsoft.com/download)
* [SQL Server](https://www.microsoft.com/pt-br/sql-server/sql-server-downloads) (ou LocalDB)
* Editor de código (Visual Studio 2022 ou VS Code)

### Passo a passo (Back-end)
1. Clone este repositório: `git clone https://github.com/vniciuss/PROJETO-INTEGRADOR-III-B.git`
2. Navegue até a pasta da API: `cd src/GerenciadorObrasApi`
3. Restaure as dependências: `dotnet restore`
4. Atualize a *Connection String* no arquivo `appsettings.json` com os dados do seu SQL Server local.
5. Execute as migrações (se aplicável) ou rode o script SQL fornecido na documentação para criar as tabelas.
6. Inicie a API: `dotnet run` (A API rodará em `https://localhost:5001`)

### Passo a passo (Front-end)
1. Navegue até a pasta `src/Frontend`.
2. Abra o arquivo `login.html` diretamente em seu navegador web (ou utilize a extensão *Live Server* do VS Code).
3. Utilize as seguintes credenciais de teste:
   * **Email:** carlos@construtora.com
   * **Senha:** senha123

## 🎥 6. Apresentação em Vídeo
Confira a demonstração completa da ferramenta, a explicação do contexto organizacional e os desafios técnicos superados durante o desenvolvimento no vídeo abaixo:

👉 **[Link do Vídeo no YouTube]**

---