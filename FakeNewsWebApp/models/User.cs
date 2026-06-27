using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FakeNewsWebApp.Models;

[Table("users")]
public class User
{
    [Column("id")]
    public int Id { get; set; }

    [Column("name")]
    [Required]
    public string Name { get; set; } = "";

    [Column("email")]
    [Required]
    public string Email { get; set; } = "";

    [Column("passwordHash")]
    [Required]
    public string PasswordHash { get; set; } = "";

    [Column("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<RefreshToken> RefreshTokens { get; set; } = [];
    public List<FactCheck> FactChecks { get; set; } = [];
}