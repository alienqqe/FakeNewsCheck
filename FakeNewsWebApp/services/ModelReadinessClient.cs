using System.Net;
using System.Text.Json;

namespace FakeNewsWebApp.Services;

public record ModelReadinessResponse(bool Ready, string State);

public class ModelReadinessClient
{
    private readonly HttpClient _httpClient;

    public ModelReadinessClient(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<ModelReadinessResponse> CheckAsync(CancellationToken cancellationToken)
    {
        try
        {
            using var response = await _httpClient.GetAsync("/ready", cancellationToken);

            if (response.StatusCode == HttpStatusCode.NotFound ||
                response.StatusCode is HttpStatusCode.Unauthorized or HttpStatusCode.Forbidden)
            {
                return new(false, "unavailable");
            }

            if (!response.IsSuccessStatusCode)
            {
                return new(false, "starting");
            }

            using var body = await JsonDocument.ParseAsync(
                await response.Content.ReadAsStreamAsync(cancellationToken), cancellationToken: cancellationToken);
            bool ready = body.RootElement.TryGetProperty("ready", out var value) &&
                value.ValueKind == JsonValueKind.True;

            return new(ready, ready ? "ready" : "starting");
        }
        catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            return new(false, "starting");
        }
        catch (Exception exception) when (exception is HttpRequestException or JsonException)
        {
            return new(false, "starting");
        }
    }
}
