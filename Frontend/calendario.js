document.addEventListener('DOMContentLoaded', async function() {
    // 1. Verifica a segurança (se o utilizador tem o Token JWT)
    const token = localStorage.getItem('jwtToken');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    const API_URL = 'http://localhost:5000/api/tarefas'; 

    try {
        // 2. Vai buscar as tarefas à API C#
        const response = await fetch(API_URL, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.status === 401) {
            logout(); // Se o token expirou, manda para o login
            return;
        }

        const tarefas = await response.json();

        // 3. Converte os dados do C# para o formato do FullCalendar
        const eventosCalendario = tarefas
            .filter(tarefa => tarefa.data_Vencimento !== null) // Ignora tarefas sem data definida
            .map(tarefa => {
                
                // Define as cores baseadas no Status da tarefa na obra
                let corEvento = '#3788d8'; // Azul (A Fazer)
                if (tarefa.status === 'Em Andamento') corEvento = '#f6c23e'; // Amarelo
                if (tarefa.status === 'Concluido') corEvento = '#1cc88a'; // Verde

                return {
                    id: tarefa.id,
                    title: tarefa.titulo,
                    // O FullCalendar precisa da data no formato YYYY-MM-DD
                    start: tarefa.data_Vencimento.split('T')[0], 
                    color: corEvento,
                    extendedProps: {
                        descricao: tarefa.descricao,
                        status: tarefa.status
                    }
                };
            });

        // 4. Inicializa e desenha o calendário no ecrã
        const calendarEl = document.getElementById('calendar');
        const calendar = new FullCalendar.Calendar(calendarEl, {
            initialView: 'dayGridMonth', // Começa com a visão mensal
            locale: 'pt', // Traduz a interface para Português
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,listWeek' // Permite alternar entre Mês, Semana e Lista
            },
            buttonText: {
                today: 'Hoje',
                month: 'Mês',
                week: 'Semana',
                list: 'Lista'
            },
            events: eventosCalendario, // Injeta os dados mapeados
            
            // O que acontece quando o engenheiro clica numa tarefa do calendário?
            eventClick: function(info) {
                alert(`Tarefa: ${info.event.title}\nEstado: ${info.event.extendedProps.status}\nDetalhes: ${info.event.extendedProps.descricao}`);
            }
        });

        calendar.render();

    } catch (error) {
        console.error("Erro ao carregar o calendário:", error);
        alert("Ocorreu um erro ao carregar as datas da obra.");
    }
});

function logout() {
    localStorage.removeItem('jwtToken');
    window.location.href = 'login.html';
}