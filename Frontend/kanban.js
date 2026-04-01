const API_URL = 'http://localhost:5000/api/tarefas';
// O e-mail que tem poder de gerenciar acessos
const EMAIL_ADMIN = "admin@moraesferro.com.br";

// Isso impede que erros de digitação no banco quebrem a tela
const colunasMap = {
    'A Fazer': 'col-afazer',
    'Em Andamento': 'col-andamento',
    'Concluido': 'col-concluido'
};

// ==========================================
// VARIÁVEIS GLOBAIS
// ==========================================
let tarefasAtuais = []; // Guarda as tarefas na memória para o Modal estilo Planner ler sem ir no banco de novo

// ==========================================
// VICTOR - revisar 
// ==========================================
async function carregarTarefas() {
    const token = localStorage.getItem('token');
    if (!token) {
        sair();
        return;
    }

    try {
        const response = await fetch(`${API_URL}/Obra/1`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const tarefas = await response.json();
            
            // Aqui a mágica acontece: salvamos a lista do banco na nossa variável global
            tarefasAtuais = tarefas;
            
            console.log("Tarefas do banco:", tarefas);
            renderizar(tarefas);
        } else {
            console.error("A API recusou a listagem:", response.status);
            if (response.status === 401) alert("Sessão expirada. Faça login de novo.");
        }
    } catch (error) {
        console.error("Erro de rede ao buscar tarefas:", error);
    }
}
// FUNÇÕES ESTILO MS PLANNER (DETALHES)

function abrirDetalhes(idTarefa) {
    // Procura a tarefa completa na memória global usando o ID clicado
    const tarefa = tarefasAtuais.find(t => t.id === idTarefa);
    if (!tarefa) return;

    document.getElementById('detalhe-titulo').innerText = tarefa.titulo;
    document.getElementById('detalhe-descricao').innerText = tarefa.descricao || "Nenhuma descrição fornecida.";
    document.getElementById('detalhe-status').innerText = `Status: ${tarefa.status}`;
    document.getElementById('detalhe-criador').innerText = `👤 Criado por: ${tarefa.criadoPor || 'Sistema'}`;

    // Validação e formatação da data
    if (tarefa.dataVencimento) {
        const data = new Date(tarefa.dataVencimento);
        document.getElementById('detalhe-vencimento').innerText = `⏰ Vencimento: ${data.toLocaleDateString('pt-BR')} às ${data.toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}`;
    } else {
        document.getElementById('detalhe-vencimento').innerText = "⏰ Vencimento: Sem prazo";
    }

    // Abre a janela
    document.getElementById('modalDetalhes').style.display = 'flex';
}

function renderizar(tarefas) {
    document.getElementById('col-afazer').querySelector('.task-list').innerHTML = '';
    document.getElementById('col-andamento').querySelector('.task-list').innerHTML = '';
    document.getElementById('col-concluido').querySelector('.task-list').innerHTML = '';

    const agora = new Date();

    tarefas.forEach(t => {
        const idColuna = colunasMap[t.status] || 'col-afazer'; 
        const coluna = document.getElementById(idColuna).querySelector('.task-list');
        
        // Regra de Negócio: Calcular as 48 horas
     
        let classeUrgente = '';
        let htmlData = '';
        let htmlTimeout = ''; // Nossa nova variável para o selo

        if (t.dataVencimento) {
            const vencimento = new Date(t.dataVencimento);
            const diffHoras = (vencimento - agora) / (1000 * 60 * 60);
            
            // Regra 1: Se já passou do tempo e não está concluído = TIME OUT
            if (vencimento < agora && t.status !== 'Concluido') {
                htmlTimeout = '<div class="badge-timeout">TIME OUT</div>';
                classeUrgente = 'urgente'; // Mantém a borda vermelha
            } 
            // Regra 2: Menos de 48h (mas ainda não venceu)
            else if (diffHoras <= 48 && diffHoras >= 0 && t.status !== 'Concluido') {
                classeUrgente = 'urgente';
            }
            
            htmlData = `<span class="data-vencimento">⏰ Vence em: ${vencimento.toLocaleDateString('pt-BR')} às ${vencimento.toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</span>`;
        }
        
        // Montagem do Card com as informações novas
        coluna.innerHTML += `
            <div class="card ${classeUrgente}" draggable="true" ondragstart="arrastar(event, ${t.id})" onclick="abrirDetalhes(${t.id})" id="card-${t.id}">
                ${htmlTimeout}
                ${htmlData}
                <h4>${t.titulo}</h4>
                <p>${t.descricao || ''}</p>
                
                <button class="btn-excluir" onclick="event.stopPropagation(); excluirTarefa(${t.id})">Excluir</button>
                
                <div class="criado-por">
                    👤 Criado por: ${t.criadoPor || 'Sistema'}
                </div>
            </div>
        `;
    });
}

// --- CONTROLE DE MODAIS ---
function abrirModalTarefa() { document.getElementById('modalTarefa').style.display = 'flex'; }
function fecharModais() { document.querySelectorAll('.modal').forEach(m => m.style.display = 'none'); }

async function salvarNovaTarefa() {
    const titulo = document.getElementById('nova-titulo').value;
    const descricao = document.getElementById('nova-descricao').value;
    const dataVenc = document.getElementById('nova-data').value;

    if (!titulo) { alert("O título é obrigatório!"); return; }

    const novaTarefa = {
        Titulo: titulo,
        Descricao: descricao,
        Status: "A Fazer",
        ObraId: 1,
        DataVencimento: dataVenc ? new Date(dataVenc).toISOString() : null,
        
        // Puxa o e-mail de quem logou. Se não achar, marca como Desconhecido
        CriadoPor: localStorage.getItem('usuarioLogado') || 'Desconhecido' 
    };

    const token = localStorage.getItem('token');
    await fetch(API_URL, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(novaTarefa)
    });

    fecharModais();
    carregarTarefas();
}

// --- GESTÃO DE USUÁRIOS E ACESSOS ---
async function abrirModalUsuarios() {
    document.getElementById('modalUsuarios').style.display = 'flex';
    
    const token = localStorage.getItem('token');
    const usuarioLogado = localStorage.getItem('usuarioLogado');
    const isAdmin = usuarioLogado === EMAIL_ADMIN; // Verifica se é o dono
    
    // Mostra ou esconde o painel de adicionar novo usuário
    document.getElementById('area-adicionar-usuario').style.display = isAdmin ? 'block' : 'none';

    // Busca a lista no C#
    const response = await fetch('http://localhost:5000/api/usuarios', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (response.ok) {
        const usuarios = await response.json();
        let htmlLista = "<ul style='list-style: none; padding: 0;'>";
        
        usuarios.forEach(u => {
            // Se for Admin e não for ele mesmo, mostra o botão X vermelho
            const btnRemover = (isAdmin && u.email !== EMAIL_ADMIN) 
                ? `<button onclick="removerUsuario(${u.id})" style="background: #d32f2f; color: white; border: none; padding: 2px 8px; border-radius: 4px; cursor: pointer; float: right; font-weight: bold;">X</button>` 
                : '';
            
            htmlLista += `<li style="padding: 8px 0; border-bottom: 1px solid #ebedf0; color: #172b4d;">
                            ${u.email} ${btnRemover}
                          </li>`;
        });
        
        htmlLista += "</ul>";
        document.getElementById('lista-usuarios').innerHTML = htmlLista;
    }
}

async function removerUsuario(id) {
    if (!confirm("Atenção: Tem certeza que deseja revogar o acesso deste funcionário?")) return;

    const token = localStorage.getItem('token');
    try {
        const response = await fetch(`http://localhost:5000/api/usuarios/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            abrirModalUsuarios(); // Atualiza a lista piscando na tela
        } else {
            alert("Erro ao tentar remover o usuário no banco de dados.");
        }
    } catch (error) {
        alert("Erro de comunicação com o servidor.");
    }
}

async function salvarNovoUsuario() {
    const email = document.getElementById('novo-email').value;
    const senha = document.getElementById('nova-senha').value;
    const token = localStorage.getItem('token');

    if (!email || !senha) {
        alert("Preencha e-mail e senha!");
        return;
    }

    const response = await fetch('http://localhost:5000/api/usuarios', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ Id: 0, Email: email, Senha: senha })
    });

    if (response.ok) {
        document.getElementById('novo-email').value = '';
        document.getElementById('nova-senha').value = '';
        abrirModalUsuarios(); // Recarrega a lista
    } else {
        const erro = await response.json();
        alert(`Falha: ${erro.mensagem || "Erro interno"}`);
    }
}

async function excluirTarefa(id) {
    if (!confirm("Tem certeza que deseja apagar esta tarefa?")) return;
    
    const token = localStorage.getItem('token');
    await fetch(`${API_URL}/${id}`, { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    carregarTarefas(); // Atualiza a tela
}

function sair() {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
}

// Inicia o processo assim que o arquivo é lido pelo navegador
carregarTarefas();

// ==========================================
// FUNÇÕES DE DRAG AND DROP (ARRASTAR E SOLTAR)
// ==========================================

function arrastar(ev, idTarefa) {
    // Quando o usuário clica e segura, guardamos o ID da tarefa na memória do mouse
    ev.dataTransfer.setData("taskId", idTarefa);
}

function permitirSoltar(ev) {
    // O navegador bloqueia soltar elementos por padrão. Precisamos desligar essa trava.
    ev.preventDefault();
}

async function soltar(ev, novoStatus) {
    ev.preventDefault();
    
    // 1. Resgata o ID da tarefa que estava na memória do mouse
    const idTarefa = ev.dataTransfer.getData("taskId");
    const cardElement = document.getElementById(`card-${idTarefa}`);
    
    // 2. Movimentação Visual (Front-end)
    // Identifica qual coluna recebeu o card e joga ele lá dentro instantaneamente
    const dropZone = ev.target.closest('.task-list');
    if (dropZone && cardElement) {
        dropZone.appendChild(cardElement);
    }

    // 3. Persistência de Dados (Back-end)
    const token = localStorage.getItem('token');
    try {
        await fetch(`${API_URL}/${idTarefa}/status`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ NovoStatus: novoStatus }) // Bate com a DTO do C#
        });
        console.log(`Tarefa ${idTarefa} movida para ${novoStatus} com sucesso no banco!`);
    } catch (error) {
        console.error("Falha ao salvar o novo status:", error);
        alert("Erro de rede: O card foi movido na tela, mas não foi salvo no banco.");
        carregarTarefas(); // Recarrega a tela para forçar o status real do banco
    }
}

// --- CONTROLE DO MENU SANDUÍCHE ---
function toggleMenu() {
    document.getElementById("dropdown-menu").classList.toggle("show-menu");
}

// Fecha o menu se o usuário clicar em qualquer outro lugar da tela
window.onclick = function(event) {
    if (!event.target.matches('.btn-hamburger')) {
        const dropdowns = document.getElementsByClassName("dropdown-content");
        for (let i = 0; i < dropdowns.length; i++) {
            const openDropdown = dropdowns[i];
            if (openDropdown.classList.contains('show-menu')) {
                openDropdown.classList.remove('show-menu');
            }
        }
    }
}

// Garante que o menu feche após clicar no botão "Gerenciar Usuários"
const btnGerenciar = document.querySelector('.dropdown-content button');
if(btnGerenciar) {
    btnGerenciar.addEventListener('click', () => {
        document.getElementById("dropdown-menu").classList.remove('show-menu');
    });
}
