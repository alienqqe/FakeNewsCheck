using System.Net.Http.Json;
using System.Text.Json.Serialization;

namespace FakeNewsWebApp.Services;

public class TavilySearchResponse
{
    [JsonPropertyName("query")]
    public string Query { get; set; } = "";

    [JsonPropertyName("results")]
    public List<TavilySearchResult> Results { get; set; } = [];
}

public class TavilySearchResult
{
    [JsonPropertyName("title")]
    public string Title { get; set; } = "";

    [JsonPropertyName("url")]
    public string Url { get; set; } = "";

    [JsonPropertyName("content")]
    public string Content { get; set; } = "";
}

public class WebSearchClient
{
    private readonly HttpClient _httpClient;

    public WebSearchClient(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<TavilySearchResponse> Search(string query)
    {
        var response = await _httpClient.PostAsJsonAsync("/search", new
        {
            query,
            search_depth = "basic",
            max_results = 5
        });

        response.EnsureSuccessStatusCode();

        TavilySearchResponse? result = await response.Content.ReadFromJsonAsync<TavilySearchResponse>();


        if (result is null)
        {
            throw new InvalidOperationException("Tavily returned an empty response.");
        }

        return result;

    }
}
