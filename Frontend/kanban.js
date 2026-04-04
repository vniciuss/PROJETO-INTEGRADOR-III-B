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
// CARREGAMENTO DE TAREFAS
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

// ==========================================
// FUNÇÕES ESTILO MS PLANNER (DETALHES)
// ==========================================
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
        // Bloqueio essencial: Oculta as tarefas da lixeira do quadro principal
        if (t.status === 'Lixeira') return;
        
        const idColuna = colunasMap[t.status] || 'col-afazer'; 
        const coluna = document.getElementById(idColuna).querySelector('.task-list');
        
        let classeUrgente = '';
        let htmlData = '';
        let htmlTimeout = ''; // Nossa variável para o selo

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

// ==========================================
// CONTROLE DE MODAIS E TAREFAS
// ==========================================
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

function sair() {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
}

// ==========================================
// GESTÃO DE USUÁRIOS E ACESSOS (RBAC)
// ==========================================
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

// ==========================================
// DRAG AND DROP (ARRASTAR E SOLTAR)
// ==========================================
function arrastar(ev, idTarefa) {
    ev.dataTransfer.setData("taskId", idTarefa);
}

function permitirSoltar(ev) {
    ev.preventDefault();
}

async function soltar(ev, novoStatus) {
    ev.preventDefault();
    
    const idTarefa = ev.dataTransfer.getData("taskId");
    const cardElement = document.getElementById(`card-${idTarefa}`);
    
    const dropZone = ev.target.closest('.task-list');
    if (dropZone && cardElement) {
        dropZone.appendChild(cardElement);
    }

    const token = localStorage.getItem('token');
    try {
        await fetch(`${API_URL}/${idTarefa}/status`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ NovoStatus: novoStatus }) 
        });
        console.log(`Tarefa ${idTarefa} movida para ${novoStatus} com sucesso no banco!`);
    } catch (error) {
        console.error("Falha ao salvar o novo status:", error);
        alert("Erro de rede: O card foi movido na tela, mas não foi salvo no banco.");
        carregarTarefas(); 
    }
}

// ==========================================
// MÓDULO: LIXEIRA (SOFT DELETE)
// ==========================================
function toggleMenu() {
    document.getElementById("dropdown-menu").classList.toggle("show-menu");
}

// O NOVO Excluir (Soft Delete) - Agora usando a rota de Status!
async function excluirTarefa(id) {
    if (!confirm("Mover esta tarefa para a lixeira?")) return;
    
    const token = localStorage.getItem('token');
    
    try {
        // Aproveitamos a mesma rota e DTO do Drag and Drop
        const response = await fetch(`${API_URL}/${id}/status`, { 
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ NovoStatus: 'Lixeira' }) 
        });

        if (response.ok) {
            carregarTarefas(); // Atualiza a tela ocultando o card
        } else {
            alert("A API recusou mover para a lixeira. Status HTTP: " + response.status);
        }
    } catch (error) {
        alert("Falha de rede ao tentar excluir.");
    }
}

function abrirLixeira() {
    document.getElementById('modalLixeira').style.display = 'flex';
    document.getElementById('dropdown-menu').classList.remove('show-menu'); 
    
    const lista = document.getElementById('lista-lixeira');
    lista.innerHTML = ''; 

    const lixo = tarefasAtuais.filter(t => t.status === 'Lixeira');

    if (lixo.length === 0) {
        lista.innerHTML = '<p style="text-align:center; color: #7a869a;">A lixeira está vazia.</p>';
        return;
    }

    lixo.forEach(t => {
        lista.innerHTML += `
            <div style="background: #f4f5f7; border: 1px solid #dfe1e6; padding: 10px; margin-bottom: 8px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center;">
                <div style="max-width: 60%;">
                    <strong style="color: #172b4d;">${t.titulo}</strong>
                    <div style="font-size: 11px; color: #5e6c84;">Criado por: ${t.criadoPor || 'Sistema'}</div>
                </div>
                <div>
                    <button onclick="restaurarTarefa(${t.id})" style="background: #0052cc; color: white; border: none; padding: 6px 10px; border-radius: 3px; cursor: pointer; font-size: 12px; margin-right: 5px;">Restaurar</button>
                    <button onclick="excluirDefinitivo(${t.id})" style="background: #d32f2f; color: white; border: none; padding: 6px 10px; border-radius: 3px; cursor: pointer; font-size: 12px;">Apagar</button>
                </div>
            </div>
        `;
    });
}

async function restaurarTarefa(id) {
    const token = localStorage.getItem('token');
    
    // Aproveitamos a mesma rota para devolver para a coluna A Fazer
    await fetch(`${API_URL}/${id}/status`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ NovoStatus: 'A Fazer' })
    });
    
    carregarTarefas(); 
    setTimeout(abrirLixeira, 300); 
}

async function excluirDefinitivo(id) {
    if (!confirm("ATENÇÃO: Apagar para sempre? Isso não poderá ser desfeito no banco de dados.")) return;
    
    const token = localStorage.getItem('token');
    await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    
    carregarTarefas(); 
    setTimeout(abrirLixeira, 300); 
}

// ==========================================
// MÓDULO: ACESSIBILIDADE WCAG
// ==========================================

function toggleAcessibilidade() {
    document.getElementById("menu-acessibilidade").classList.toggle("show-acessibilidade");
}

function toggleFonte() {
    document.body.classList.toggle('fonte-grande');
    salvarPreferencia('acess_fonte', document.body.classList.contains('fonte-grande'));
}

function toggleContraste() {
    document.body.classList.toggle('alto-contraste');
    salvarPreferencia('acess_contraste', document.body.classList.contains('alto-contraste'));
}

function toggleDestaque() {
    document.body.classList.toggle('destacar-cliques');
    salvarPreferencia('acess_destaque', document.body.classList.contains('destacar-cliques'));
}

// Grava no disco do navegador
function salvarPreferencia(config, valor) {
    localStorage.setItem(config, valor);
}

// Lê do disco do navegador quando a página abre
function carregarPreferencias() {
    if (localStorage.getItem('acess_fonte') === 'true') document.body.classList.add('fonte-grande');
    if (localStorage.getItem('acess_contraste') === 'true') document.body.classList.add('alto-contraste');
    if (localStorage.getItem('acess_destaque') === 'true') document.body.classList.add('destacar-cliques');
}

// Executa o carregamento imediatamente
carregarPreferencias();

// ==========================================
// EVENTOS GLOBAIS DE CLIQUE (FECHAR MENUS)
// ==========================================
window.onclick = function(event) {
    // Fecha menu sanduíche
    if (!event.target.matches('.btn-hamburger')) {
        const menuSanduiche = document.getElementById("dropdown-menu");
        if (menuSanduiche && menuSanduiche.classList.contains('show-menu')) {
            menuSanduiche.classList.remove('show-menu');
        }
    }
    // Fecha menu de acessibilidade
    if (!event.target.closest('.acessibilidade-container')) {
        const menuAcessibilidade = document.getElementById("menu-acessibilidade");
        if (menuAcessibilidade && menuAcessibilidade.classList.contains('show-acessibilidade')) {
            menuAcessibilidade.classList.remove('show-acessibilidade');
        }
    }
}

// Inicia o processo de buscar dados na API assim que o arquivo é lido pelo navegador
carregarTarefas();