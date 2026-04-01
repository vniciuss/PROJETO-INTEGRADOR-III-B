using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using GerenciadorObrasApi.Data; // IMPORTANTE: Verifique se sua pasta se chama Data
using GerenciadorObrasApi.Models; // Onde deve estar a classe Tarefa

namespace GerenciadorObrasApi.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class TarefasController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public TarefasController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("Obra/{obraId}")]
        public async Task<ActionResult> Get(int obraId)
        {
            var tarefas = await _context.Tarefas.Where(t => t.ObraId == obraId).ToListAsync();
            return Ok(tarefas);
        }

        [HttpPost]
public async Task<ActionResult> Post(Tarefa tarefa)
{
    try
    {
        _context.Tarefas.Add(tarefa);
        await _context.SaveChangesAsync();
        return Ok(tarefa);
    }
    catch (Exception ex)
    {
        // Se o banco de dados negar a gravação, o C# captura o erro
        // e devolve como uma resposta controlada (Erro 400), evitando o Erro 500 de CORS!
        var erroReal = ex.InnerException != null ? ex.InnerException.Message : ex.Message;
        return BadRequest(new { mensagem = $"Erro no Banco: {erroReal}" });
    }
}

        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(int id)
        {
            var tarefa = await _context.Tarefas.FindAsync(id);
            if (tarefa == null) return NotFound();
            _context.Tarefas.Remove(tarefa);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut("{id}/status")]
        public async Task<ActionResult> AtualizarStatus(int id, [FromBody] AlterarStatusDto dto)
        {
            var tarefa = await _context.Tarefas.FindAsync(id);
            if (tarefa == null) return NotFound();

            tarefa.Status = dto.NovoStatus;
            await _context.SaveChangesAsync();
            return Ok(tarefa);
        }
    
    }
    public class AlterarStatusDto 
    { 
        public string NovoStatus { get; set; } 
    }
}