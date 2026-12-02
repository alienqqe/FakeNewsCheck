using System.Net.Http.Headers;
using System.Text.Json;

namespace FakeNewsWebApp.Services;

public sealed class HuggingFaceSpaceService : IDisposable
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;
    private readonly ILogger<HuggingFaceSpaceService> _logger;
    private readonly TimeProvider _clock;
    private readonly SemaphoreSlim _gate = new(1, 1);
    private DateTimeOffset _nextCheck;
    private DateTimeOffset _nextRestart;
    private string? _stage;

    public HuggingFaceSpaceService(
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        ILogger<HuggingFaceSpaceService> logger,
        TimeProvider clock)
    {
        _httpClientFactory = httpClientFactory;
        _configuration = configuration;
        _logger = logger;
        _clock = clock;
    }

    public async Task EnsureAvailableAsync()
    {
        string? token = _configuration["HuggingFace:Token"];
        string? spaceId = _configuration["HuggingFace:SpaceId"];

        // Local model services do not need Hugging Face runtime management.
        if (string.IsNullOrWhiteSpace(token) || string.IsNullOrWhiteSpace(spaceId))
        {
            return;
        }

        string path = $"api/spaces/{spaceId}";
        await _gate.WaitAsync();
        try
        {
            using var client = _httpClientFactory.CreateClient("HuggingFaceManagement");

            if (_clock.GetUtcNow() >= _nextCheck)
            {
                try
                {
                    using var request = new HttpRequestMessage(HttpMethod.Get, $"{path}/runtime");
                    request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
                    using var response = await client.SendAsync(request);
                    response.EnsureSuccessStatusCode();
                    using var runtime = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync());
                    _stage = runtime.RootElement.GetProperty("stage").GetString();
                    _nextCheck = _clock.GetUtcNow().AddSeconds(IsRunning ? 30 : 5);
                }
                catch (Exception exception) when (IsManagementFailure(exception))
                {
                    // A Hub outage must not prevent requests to an otherwise healthy model.
                    _logger.LogWarning("Could not check the Hugging Face Space runtime ({FailureType}). Check the management token and Space ID.", exception.GetType().Name);
                    _stage = null;
                    _nextCheck = _clock.GetUtcNow().AddSeconds(15);
                    return;
                }
            }

            if (_stage is null || IsRunning)
            {
                return;
            }

            // Only wake sleeping Spaces; respect manually paused or broken Spaces.
            bool restartRequested = false;
            if (_stage == "SLEEPING" && _clock.GetUtcNow() >= _nextRestart)
            {
                _nextRestart = _clock.GetUtcNow().AddMinutes(2);
                try
                {
                    using var request = new HttpRequestMessage(HttpMethod.Post, $"{path}/restart");
                    request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
                    using var response = await client.SendAsync(request);
                    response.EnsureSuccessStatusCode();
                    _stage = "STARTING";
                    _nextCheck = _clock.GetUtcNow().AddSeconds(5);
                    restartRequested = true;
                    _logger.LogInformation("Requested wake-up for Hugging Face Space {SpaceId}.", spaceId);
                }
                catch (Exception exception) when (IsManagementFailure(exception))
                {
                    _logger.LogWarning("Could not restart the Hugging Face Space ({FailureType}). Check the token's write permission.", exception.GetType().Name);
                }
            }

            if (restartRequested)
            {
                throw new ModelUnavailableException(
                    "A model restart was requested. Please wait for startup to finish, then try again.", isStarting: true);
            }

            if (_stage is "STARTING" or "BUILDING" or "APP_STARTING")
            {
                throw new ModelUnavailableException(
                    "The model is starting. Please wait for startup to finish, then try again.", isStarting: true);
            }

            throw new ModelUnavailableException(new InvalidOperationException($"Space runtime stage: {_stage}."));
        }
        finally
        {
            _gate.Release();
        }
    }

    private bool IsRunning => _stage is "RUNNING" or "RUNNING_BUILDING";

    private static bool IsManagementFailure(Exception exception) =>
        exception is HttpRequestException or TaskCanceledException or JsonException or KeyNotFoundException or InvalidOperationException;

    public void Dispose() => _gate.Dispose();
}
