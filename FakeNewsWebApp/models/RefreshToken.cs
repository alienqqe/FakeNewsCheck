using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FakeNewsWebApp.Models;

[Table("refreshTokens")]
public class RefreshToken
{
    [Column("id")]
    public int Id { get; set; }

    [Column("userId")]
    public int UserId { get; set; }

    [Column("tokenHash")]
    [Required]
    public string TokenHash { get; set; } = "";

    [Column("expiresAt")]
    public DateTime ExpiresAt { get; set; }

    [Column("revokedAt")]
    public DateTime? RevokedAt { get; set; }

    [Column("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
}