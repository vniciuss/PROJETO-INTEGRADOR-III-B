using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GerenciadorObrasApi.Models
{
    [Table("Obras")]
    public class Obra
    {
        [Key]
        public int ID { get; set; }

        [Required(ErrorMessage = "O nome da obra é obrigatório.")]
        [MaxLength(150)]
        public string Nome_Obra { get; set; }

        [MaxLength(255)]
        public string Endereco { get; set; }

        public DateTime? Data_Inicio { get; set; }
        
        public DateTime? Data_Prevista_Fim { get; set; }

        [MaxLength(50)]
        public string Status { get; set; } = "Planejamento";

        // Propriedade de navegação (Opcional, mas muito útil no EF Core)
        // Isso permite que você faça Includes() para buscar as tarefas junto com a obra
        public ICollection<Tarefa> Tarefas { get; set; } = new List<Tarefa>();
    }
}