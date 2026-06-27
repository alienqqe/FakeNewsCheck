using FakeNewsWebApp.Models;
using Microsoft.EntityFrameworkCore;

public class AppDbContext : DbContext
{
    public DbSet<User> Users => Set<User>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<FactCheck> FactChecks => Set<FactCheck>();

    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }
}