using System.Security.Claims;
using FakeNewsWebApp.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FakeNewsWebApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class HistoryController : ControllerBase
{
    private readonly HistoryService _historyService;

    public HistoryController(HistoryService historyService)
    {
        _historyService = historyService;
    }

    [HttpGet]
    public async Task<IActionResult> GetHistory()
    {
        int userId = GetCurrentUserId();

        var result = await _historyService.GetHistory(userId);

        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetHistoryItem(int id)
    {
        int userId = GetCurrentUserId();

        var result = await _historyService.GetHistoryById(userId, id);

        if (result is null)
        {
            return NotFound(new
            {
                message = "History item not found."
            });
        }

        return Ok(result);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteHistoryItem(int id)
    {
        int userId = GetCurrentUserId();

        await _historyService.DeleteFromHistory(userId, id);

        return NoContent();
    }



    private int GetCurrentUserId()
    {
        string? userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (userIdValue is null)
        {
            throw new UnauthorizedAccessException();
        }

        return int.Parse(userIdValue);
    }
}
