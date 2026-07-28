
using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using FakeNewsWebApp.Models;
using FakeNewsWebApp.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;


public class LoginRequest
{
    [Required]
    [MinLength(8)]
    public string Password { get; set; } = "";


    [Required]
    [EmailAddress]
    public string Email { get; set; } = "";
}
public class RegisterRequest
{
    [Required]
    [MinLength(8)]
    public string Password { get; set; } = "";

    [Required]
    public string Name { get; set; } = "";

    [Required]
    [EmailAddress]
    public string Email { get; set; } = "";
}



[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{

    private readonly AppDbContext _db;
    private readonly AuthService _authService;
    private readonly IWebHostEnvironment _environment;

    public AuthController(AuthService authService, AppDbContext db, IWebHostEnvironment environment)
    {
        _db = db;
        _authService = authService;
        _environment = environment;
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh()
    {
        string? refreshToken = Request.Cookies["refreshToken"];

        if (string.IsNullOrWhiteSpace(refreshToken))
        {
            return Unauthorized(new
            {
                message = "Refresh token is missing."
            });
        }

        var result = await _authService.Refresh(refreshToken);

        return Ok(result);
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        string? refreshToken = Request.Cookies["refreshToken"];

        if (!string.IsNullOrWhiteSpace(refreshToken))
        {
            await _authService.Logout(refreshToken);
        }

        DeleteRefreshCookie();

        return Ok(new
        {
            message = "Logged out."
        });
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        string? userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (userIdValue is null)
        {
            return Unauthorized();
        }

        int userId = int.Parse(userIdValue);

        User? user = await _db.Users.FindAsync(userId);

        if (user is null)
        {
            return Unauthorized();
        }

        return Ok(new UserResponse
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email
        });
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        try
        {
            var result = await _authService.Register(request);

            DeleteRefreshCookie();
            Response.Cookies.Append("refreshToken", result.RefreshToken, CreateRefreshCookieOptions());

            return Ok(result);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new
            {
                message = exception.Message
            });
        }
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        try
        {
            var result = await _authService.Login(request);

            DeleteRefreshCookie();
            Response.Cookies.Append("refreshToken", result.RefreshToken, CreateRefreshCookieOptions());

            return Ok(result);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new
            {
                message = exception.Message
            });
        }
    }

    private CookieOptions CreateRefreshCookieOptions()
    {
        var options = new CookieOptions
        {
            HttpOnly = true,
            Secure = !_environment.IsDevelopment(),
            SameSite = GetRefreshCookieSameSiteMode(),
            Expires = DateTimeOffset.UtcNow.AddDays(7)
        };

        AddPartitionedCookieAttribute(options);

        return options;
    }

    private CookieOptions CreateRefreshCookieDeleteOptions()
    {
        var options = new CookieOptions
        {
            HttpOnly = true,
            Secure = !_environment.IsDevelopment(),
            SameSite = GetRefreshCookieSameSiteMode()
        };

        AddPartitionedCookieAttribute(options);

        return options;
    }

    private CookieOptions CreateLegacyRefreshCookieDeleteOptions()
    {
        return new CookieOptions
        {
            HttpOnly = true,
            Secure = !_environment.IsDevelopment(),
            SameSite = GetRefreshCookieSameSiteMode()
        };
    }

    private void DeleteRefreshCookie()
    {
        Response.Cookies.Delete("refreshToken", CreateLegacyRefreshCookieDeleteOptions());
        Response.Cookies.Delete("refreshToken", CreateRefreshCookieDeleteOptions());
    }

    private void AddPartitionedCookieAttribute(CookieOptions options)
    {
        if (!_environment.IsDevelopment())
        {
            options.Extensions.Add("Partitioned");
        }
    }

    private SameSiteMode GetRefreshCookieSameSiteMode()
    {
        return _environment.IsDevelopment()
            ? SameSiteMode.Lax
            : SameSiteMode.None;
    }
}
