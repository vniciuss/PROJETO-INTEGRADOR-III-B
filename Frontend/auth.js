// Esta função PRECISA ter exatamente este nome
async function fazerLogin() {
    console.log("Botão clicado! Iniciando processo de login...");

    const emailInput = document.getElementById('email');
    const senhaInput = document.getElementById('senha');

    if (!emailInput || !senhaInput) {
        console.error("Erro de infra: Campos de input não encontrados no HTML.");
        return;
    }

    const email = emailInput.value;
    const senha = senhaInput.value;

    try {
        const response = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email, senha: senha })
        });

        if (response.ok) {
            const data = await response.json();
            // Salva o token para as próximas requisições
            localStorage.setItem('token', data.token || data.Token);
            localStorage.setItem('usuarioLogado', email);
            console.log("Login bem-sucedido! Redirecionando...");
            window.location.href = 'kanban.html';
        } else {
            console.warn("API recusou o login. Verifique as credenciais.");
            alert('Usuário ou senha inválidos.');
        }
    } catch (error) {
        console.error("Falha catastrófica ao conectar na API:", error);
        alert('A API do C# não está respondendo. Verifique o terminal (dotnet run).');
    }
}