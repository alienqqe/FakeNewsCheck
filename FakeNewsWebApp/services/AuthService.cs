using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Serialization;
using FakeNewsWebApp.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace FakeNewsWebApp.Services;

public class AuthResponse
{
    public UserResponse User { get; set; } = new();
    public string AccessToken { get; set; } = "";

    [JsonIgnore]
    public string RefreshToken { get; set; } = "";
}

public class UserResponse
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
}

public class AuthService
{
    private readonly AppDbContext _db;
    private readonly JwtService _jwtService;

    public AuthService(AppDbContext db, JwtService jwtService)
    {
        _db = db;
        _jwtService = jwtService;
    }

    public async Task<AuthResponse> Refresh(string refreshToken)
    {
        string tokenHash = HashToken(refreshToken);

        RefreshToken? tokenFromDb = await _db.RefreshTokens.FirstOrDefaultAsync(token => tokenHash == token.TokenHash);

        if (tokenFromDb is null)
        {
            throw new InvalidOperationException("Invalid refresh token.");
        }

        if (tokenFromDb.RevokedAt is not null)
        {
            throw new InvalidOperationException("Refresh token was revoked.");
        }

        if (DateTime.UtcNow >= tokenFromDb.ExpiresAt)
        {
            throw new InvalidOperationException("Refresh token expired.");
        }

        User? user = await _db.Users.FindAsync(tokenFromDb.UserId);

        if (user is null)
        {
            throw new InvalidOperationException("User not found.");
        }

        return new AuthResponse
        {
            User = new UserResponse
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email
            },
            AccessToken = _jwtService.CreateAccessToken(user),
            RefreshToken = refreshToken
        };
    }
    public async Task Logout(string refreshToken)
    {
        string tokenHash = HashToken(refreshToken);

        RefreshToken? token = await _db.RefreshTokens.FirstOrDefaultAsync(token => token.TokenHash == tokenHash);

        if (token is null)
        {
            return;
        }

        if (token.RevokedAt is null)
        {
            token.RevokedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
        }
    }

    public async Task<AuthResponse> Login(LoginRequest request)
    {
        User? user = await _db.Users.FirstOrDefaultAsync(user => user.Email == request.Email);

        if (user is null)
        {
            throw new InvalidOperationException("Invalid email or password.");
        }

        var passwordHasher = new PasswordHasher<User>();

        var result = passwordHasher.VerifyHashedPassword(
                user,
                user.PasswordHash,
                request.Password
            );

        if (result == PasswordVerificationResult.Failed)
        {
            throw new InvalidOperationException("Invalid email or password.");
        }

        string refreshToken = GenerateRefreshToken();

        var refreshTokenEntity = new RefreshToken
        {
            UserId = user.Id,
            TokenHash = HashToken(refreshToken),
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddDays(7)
        };

        _db.RefreshTokens.Add(refreshTokenEntity);
        await _db.SaveChangesAsync();

        return new AuthResponse
        {
            User = new UserResponse
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email
            },
            AccessToken = _jwtService.CreateAccessToken(user),
            RefreshToken = refreshToken
        };
    }
    public async Task<AuthResponse> Register(RegisterRequest request)
    {
        bool emailExists = await _db.Users
            .AnyAsync(user => user.Email == request.Email);

        if (emailExists)
        {
            throw new InvalidOperationException("User with this email already exists.");
        }

        var passwordHasher = new PasswordHasher<User>();

        var user = new User
        {
            Email = request.Email,
            Name = request.Name,
            CreatedAt = DateTime.UtcNow
        };

        user.PasswordHash = passwordHasher.HashPassword(user, request.Password);

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        string refreshToken = GenerateRefreshToken();

        var refreshTokenEntity = new RefreshToken
        {
            UserId = user.Id,
            TokenHash = HashToken(refreshToken),
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddDays(7)
        };

        _db.RefreshTokens.Add(refreshTokenEntity);
        await _db.SaveChangesAsync();

        return new AuthResponse
        {
            User = new UserResponse
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email
            },
            AccessToken = _jwtService.CreateAccessToken(user),
            RefreshToken = refreshToken
        };
    }

    private static string GenerateRefreshToken()
    {
        byte[] bytes = RandomNumberGenerator.GetBytes(64);
        return Convert.ToBase64String(bytes);
    }

    private static string HashToken(string token)
    {
        byte[] bytes = SHA256.HashData(Encoding.UTF8.GetBytes(token));
        return Convert.ToBase64String(bytes);
    }
}
