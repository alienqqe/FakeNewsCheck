using System.Security.Claims;
using FakeNewsWebApp.Filters;
using FakeNewsWebApp.Services;
using Microsoft.AspNetCore.Mvc;

namespace FakeNewsWebApp.Controllers;

public class PredictionRequest
{
    public string Url { get; set; } = "";
    public string Text { get; set; } = "";
    public int ClaimOffset { get; set; }
    public int ClaimLimit { get; set; } = 5;
}

public class SingleClaimRequest
{
    public string Claim { get; set; } = "";
}

[ApiController]
[Route("api/[controller]")]
[TypeFilter(typeof(ModelUnavailableExceptionFilter))]
public class PredictionsController : ControllerBase
{
    private readonly ArticleExtractor _articleExtractor;

    private readonly WebSearchClient _webSearchClient;

    private readonly FactCheckService _factCheckService;

    private readonly HistoryService _historyService;

    public PredictionsController(ArticleExtractor articleExtractor, WebSearchClient webSearchClient, FactCheckService factCheckService, HistoryService historyService)
    {
        _articleExtractor = articleExtractor;
        _webSearchClient = webSearchClient;
        _factCheckService = factCheckService;
        _historyService = historyService;
    }

    private async Task SaveFactCheck(string inputType, string inputValue, object result)
    {
        if (User.Identity?.IsAuthenticated == true)
        {
            int userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            await _historyService.AddToHistory(
                userId,
                inputType,
                inputValue,
                result
            );
        }
    }


    [HttpGet("search-test")]
    public async Task<IActionResult> SearchTest([FromQuery] string query)
    {
        var res = await _webSearchClient.Search(query);


        return Ok(res);
    }

    [HttpPost("fact-check-url")]
    public async Task<IActionResult> FactCheckUrl([FromBody] PredictionRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Url))
        {
            return BadRequest(new { message = "Url is required." });
        }

        try
        {
            string articleText = await _articleExtractor.ExtractTextFromUrlAsync(request.Url);
            var result = await _factCheckService.CheckArticleText(
                articleText,
                request.ClaimOffset,
                request.ClaimLimit);

            await SaveFactCheck("url", request.Url, result);

            return Ok(result);
        }
        catch (Exception exception) when (exception is not ModelUnavailableException)
        {
            return BadRequest(new
            {
                message = "Could not extract text from this URL. Try pasting the article text instead."
            });
        }

    }

    [HttpPost("fact-check-text")]
    public async Task<IActionResult> FactCheckText([FromBody] PredictionRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Text))
        {
            return BadRequest(new { message = "Text is required." });
        }

        var result = await _factCheckService.CheckArticleText(
            request.Text,
            request.ClaimOffset,
            request.ClaimLimit);

        await SaveFactCheck("text", request.Text, result);

        return Ok(result);
    }

    [HttpPost("fact-check-claim")]
    public async Task<IActionResult> FactCheckClaim([FromBody] SingleClaimRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Claim))
        {
            return BadRequest(new { message = "Claim is required." });
        }

        var result = await _factCheckService.CheckClaim(request.Claim);

        await SaveFactCheck("claim", request.Claim, result);

        return Ok(result);
    }
}
