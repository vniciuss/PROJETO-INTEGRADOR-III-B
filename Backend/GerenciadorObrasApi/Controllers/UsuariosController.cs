using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using GerenciadorObrasApi.Data;
using GerenciadorObrasApi.Models;

namespace GerenciadorObrasApi.Controllers
{
    [Authorize] // Protege a tela: só quem está logado pode gerenciar usuários
    [Route("api/[controller]")]
    [ApiController]
    public class UsuariosController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public UsuariosController(ApplicationDbContext context) => _context = context;

        [HttpGet]
        public async Task<ActionResult> GetUsuarios()
        {
            // Retorna todos os usuários, mas esconde as senhas por segurança!
            var usuarios = await _context.Usuarios.Select(u => new { u.Id, u.Email }).ToListAsync();
            return Ok(usuarios);
        }

        [HttpPost]
        public async Task<ActionResult> CriarUsuario([FromBody] Usuario novoUsuario)
        {
            try
            {
                _context.Usuarios.Add(novoUsuario);
                await _context.SaveChangesAsync();
                return Ok(new { mensagem = "Usuário liberado com sucesso!" });
            }
            catch (Exception ex)
            {
                // Se der erro ele captura e devolve de forma limpa
                var erroReal = ex.InnerException != null ? ex.InnerException.Message : ex.Message;
                return BadRequest(new { mensagem = $"Erro no Banco: {erroReal}" });
            }
        }

        // Adic este bloco dentro da classe UsuariosController
        [HttpDelete("{id}")]
        public async Task<ActionResult> RemoverUsuario(int id)
        {
            var usuario = await _context.Usuarios.FindAsync(id);
            if (usuario == null) return NotFound();

            _context.Usuarios.Remove(usuario);
            await _context.SaveChangesAsync();
            return Ok(new { mensagem = "Usuário removido com sucesso" });
        }
        
    }
}