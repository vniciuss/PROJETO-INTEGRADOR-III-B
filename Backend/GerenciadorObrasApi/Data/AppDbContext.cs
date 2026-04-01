using Microsoft.EntityFrameworkCore;
using GerenciadorObrasApi.Models;

namespace GerenciadorObrasApi.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

        public DbSet<Usuario> Usuarios { get; set; }
        public DbSet<Obra> Obras { get; set; }
        public DbSet<Tarefa> Tarefas { get; set; }
    }
}