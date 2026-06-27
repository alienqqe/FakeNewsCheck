using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using FakeNewsWebApp.Models;
using Microsoft.IdentityModel.Tokens;

namespace FakeNewsWebApp.Services;

public class JwtService
{
    private readonly IConfiguration _configuration;

    public JwtService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public string CreateAccessToken(User user)
    {
        string secret = _configuration["Jwt:Secret"]
            ?? throw new InvalidOperationException("JWT secret is missing.");

        string issuer = _configuration["Jwt:Issuer"] ?? "FakeNewsWebApp";
        string audience = _configuration["Jwt:Audience"] ?? "FakeNewsFrontend";

        int expiresInMinutes = int.Parse(
            _configuration["Jwt:AccessTokenMinutes"] ?? "15"
        );

        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.Name)
        };

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var credentials = new SigningCredentials(
            key,
            SecurityAlgorithms.HmacSha256
        );

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(expiresInMinutes),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}