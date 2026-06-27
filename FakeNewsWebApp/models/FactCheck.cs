using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FakeNewsWebApp.Models;

[Table("factChecks")]
public class FactCheck
{
    [Column("id")]
    public int Id { get; set; }

    [Column("userId")]
    public int UserId { get; set; }

    [Column("inputType")]
    [Required]
    public string InputType { get; set; } = "";

    [Column("inputValue")]
    [Required]
    public string InputValue { get; set; } = "";

    [Column("resultJson", TypeName = "jsonb")]
    [Required]
    public string ResultJson { get; set; } = "";

    [Column("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
}