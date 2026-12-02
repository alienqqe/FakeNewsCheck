using System.Text;
using FakeNewsWebApp.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);



builder.Services.AddControllers();
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        string secret = builder.Configuration["Jwt:Secret"]
            ?? throw new InvalidOperationException("JWT secret is missing.");

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "FakeNewsWebApp",
            ValidAudience = builder.Configuration["Jwt:Audience"] ?? "FakeNewsFrontend",
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret))
        };
    });
builder.Services.AddAuthorization();

string frontendOrigin = builder.Configuration["Frontend:BaseUrl"]
    ?? "http://localhost:3000";

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendCorsPolicy", policy =>
    {
        policy
            .WithOrigins(frontendOrigin)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});
builder.Services.AddHttpClient<ArticleExtractor>(client =>
{
    client.DefaultRequestHeaders.UserAgent.ParseAdd(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36"
    );

    client.DefaultRequestHeaders.Accept.ParseAdd(
        "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
    );

    client.DefaultRequestHeaders.AcceptLanguage.ParseAdd("en-US,en;q=0.9");
});

builder.Services.AddHttpClient<WebSearchClient>(client =>
{
    string tavilyApiKey = builder.Configuration["Tavily:ApiKey"]
    ?? throw new InvalidOperationException("Tavily API key is missing.");

    client.BaseAddress = new Uri("https://api.tavily.com");
    client.DefaultRequestHeaders.Add("Authorization", $"Bearer {tavilyApiKey}");
});

builder.Services.AddScoped<ClaimExtractor>();

builder.Services.AddScoped<HistoryService>();

builder.Services.AddHttpClient("HuggingFaceManagement", client =>
{
    client.BaseAddress = new Uri("https://huggingface.co/");
    client.Timeout = TimeSpan.FromSeconds(10);
});
builder.Services.AddSingleton<TimeProvider>(TimeProvider.System);
builder.Services.AddSingleton<HuggingFaceSpaceService>();
builder.Services.AddHttpClient<ModelReadinessClient>(client =>
{
    client.BaseAddress = new Uri(builder.Configuration["ModelService:BaseUrl"] ?? "http://localhost:8000");
    client.Timeout = TimeSpan.FromSeconds(10);
});

builder.Services.AddHttpClient<ModelFactCheckCall>(client =>
{
    string baseUrl = builder.Configuration["ModelService:BaseUrl"]
        ?? "http://localhost:8000";

    client.BaseAddress = new Uri(baseUrl);
});

builder.Services.AddScoped<FactCheckService>();

builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection"));
});

builder.Services.AddScoped<AuthService>();

builder.Services.AddScoped<JwtService>();

var app = builder.Build();

// Configure the HTTP request pipeline.
// if (app.Environment.IsDevelopment())
// {

// }

if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseCors("FrontendCorsPolicy");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();


app.Run();

