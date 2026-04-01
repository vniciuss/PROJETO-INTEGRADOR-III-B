using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
// using GerenciadorObrasApi.Data; // Para buscar no banco real futuramente

namespace GerenciadorObrasApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IConfiguration _configuration;

        // Se fosse usar o banco, injetaria o AppDbContext aqui no construtor
        public AuthController(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        // Criamos um DTO (Data Transfer Object) simples para receber os dados
        public class LoginRequest
        {
            public string Email { get; set; }
            public string Senha { get; set; }
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest login)
        {
            
            if (login.Email == "carlos@construtora.com" && login.Senha == "senha123")
            {
                var token = GerarJwtToken("Carlos", "carlos@construtora.com", "Engenheiro");
                return Ok(new { Token = token, Mensagem = "Login realizado com sucesso." });
            }

            if (login.Email == "joao@construtora.com" && login.Senha == "senha123")
            {
                var token = GerarJwtToken("João", "joao@construtora.com", "Mestre de Obras");
                return Ok(new { Token = token, Mensagem = "Login realizado com sucesso." });
            }

            return Unauthorized("E-mail ou senha inválidos.");
        }

        private string GerarJwtToken(string nome, string email, string cargo)
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.ASCII.GetBytes(_configuration["Jwt:Key"]);

            // As "Claims" são as informações que viajarão DENTRO do token
            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.Name, nome),
                    new Claim(ClaimTypes.Email, email),
                    new Claim(ClaimTypes.Role, cargo) // Define o perfil (Role-Based Access Control)
                }),
                Expires = DateTime.UtcNow.AddHours(8), // Token expira em 8 horas (um turno de trabalho na obra)
                Issuer = _configuration["Jwt:Issuer"],
                Audience = _configuration["Jwt:Audience"],
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }
    }
}