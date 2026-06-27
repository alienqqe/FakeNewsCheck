using System.Text.Json;
using FakeNewsWebApp.Models;
using Microsoft.EntityFrameworkCore;

namespace FakeNewsWebApp.Services;

public class HistoryResponse
{
    public List<FactCheckHistoryItem> Items { get; set; } = [];
}

public class FactCheckHistoryItem
{
    public int Id { get; set; }

    public string InputType { get; set; } = "";

    public string InputValue { get; set; } = "";

    public JsonElement ResultJson { get; set; }

    public DateTime CreatedAt { get; set; }
}

public class HistoryService
{
    private readonly AppDbContext _db;

    public HistoryService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<HistoryResponse> GetHistory(int userId)
    {
        var factChecks = await _db.FactChecks
            .Where(factCheck => factCheck.UserId == userId)
            .OrderByDescending(factCheck => factCheck.CreatedAt)
            .ToListAsync();

        var items = factChecks
            .Select(factCheck => new FactCheckHistoryItem
            {
                Id = factCheck.Id,
                InputType = factCheck.InputType,
                InputValue = factCheck.InputValue,
                ResultJson = JsonSerializer.Deserialize<JsonElement>(
                    factCheck.ResultJson
                ),
                CreatedAt = factCheck.CreatedAt
            })
            .ToList();

        return new HistoryResponse
        {
            Items = items
        };
    }

    public async Task<FactCheckHistoryItem?> GetHistoryById(int userId, int historyId)
    {
        FactCheck? factCheck = await _db.FactChecks
            .FirstOrDefaultAsync(item =>
                item.Id == historyId &&
                item.UserId == userId);

        if (factCheck is null)
        {
            return null;
        }

        return new FactCheckHistoryItem
        {
            Id = factCheck.Id,
            InputType = factCheck.InputType,
            InputValue = factCheck.InputValue,
            ResultJson = JsonSerializer.Deserialize<JsonElement>(
                factCheck.ResultJson
            ),
            CreatedAt = factCheck.CreatedAt
        };
    }

    public async Task AddToHistory(
        int userId,
        string inputType,
        string inputValue,
        object result)
    {
        var factCheck = new FactCheck
        {
            UserId = userId,
            InputType = inputType,
            InputValue = inputValue,
            ResultJson = JsonSerializer.Serialize(result),
            CreatedAt = DateTime.UtcNow
        };

        _db.FactChecks.Add(factCheck);
        await _db.SaveChangesAsync();
    }

    public async Task DeleteFromHistory(int userId, int factCheckId)
    {
        FactCheck? factCheck = await _db.FactChecks
            .FirstOrDefaultAsync(item =>
                item.Id == factCheckId &&
                item.UserId == userId);

        if (factCheck is null)
        {
            return;
        }

        _db.FactChecks.Remove(factCheck);
        await _db.SaveChangesAsync();
    }
}
