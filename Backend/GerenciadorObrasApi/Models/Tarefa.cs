using System.ComponentModel.DataAnnotations.Schema; // 1. Adicione esta linha no topo!

namespace GerenciadorObrasApi.Models
{
    public class Tarefa
    {
        public int Id { get; set; }
        public string Titulo { get; set; }
        public string? Descricao { get; set; }
        public string Status { get; set; } 
        
        // 2. A "Etiqueta" que faz a tradução exata para o SQL Server
        [Column("Obra_ID")] 
        public int ObraId { get; set; } 

        public DateTime? DataVencimento { get; set; }

        public string? CriadoPor { get; set; }
    }
}