using System.Net.Http.Json;
using System.Text.Json.Serialization;

namespace FakeNewsWebApp.Services;

public class ModelFactCheckResponse
{
    [JsonPropertyName("claim")]
    public string Claim { get; set; } = "";

    [JsonPropertyName("verdict")]
    public string Verdict { get; set; } = "";

    [JsonPropertyName("confidence")]
    public double Confidence { get; set; }

    [JsonPropertyName("explanation")]
    public string Explanation { get; set; } = "";

    [JsonPropertyName("evidence")]
    public List<TavilySearchResult> Evidence { get; set; } = [];
}

public class ModelFactCheckCall
{
    private readonly HttpClient _httpClient;

    public ModelFactCheckCall(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<ModelFactCheckResponse> Verify(string claim, List<string> evidence)
    {
        try
        {
            using var response = await _httpClient.PostAsJsonAsync("/verify", new
            {
                claim,
                evidence
            });

            response.EnsureSuccessStatusCode();

            ModelFactCheckResponse? result = await response.Content.ReadFromJsonAsync<ModelFactCheckResponse>();

            if (result is null)
            {
                throw new InvalidOperationException("Empty result.");
            }

            return result;
        }
        catch (HttpRequestException exception) when (
            exception.StatusCode is null || (int)exception.StatusCode >= 500)
        {
            throw new ModelUnavailableException(exception);
        }
        catch (TaskCanceledException exception)
        {
            throw new ModelUnavailableException(exception);
        }
    }
}
