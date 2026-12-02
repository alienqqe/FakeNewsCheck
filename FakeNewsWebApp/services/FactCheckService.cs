namespace FakeNewsWebApp.Services;


public class FactCheckResponse
{
    public int TotalClaims { get; set; }
    public int TotalDetectedClaims { get; set; }
    public int ClaimOffset { get; set; }
    public int ClaimLimit { get; set; }
    public bool HasMoreClaims { get; set; }
    public int SupportedClaims { get; set; }
    public int RefutedClaims { get; set; }
    public int NotEnoughEvidenceClaims { get; set; }
    public List<ModelFactCheckResponse> Claims { get; set; } = [];
}
public class FactCheckService
{
    private ClaimExtractor _claimExtractor;

    private WebSearchClient _webSearchClient;

    private ModelFactCheckCall _modelFactCheckCall;

    private readonly HuggingFaceSpaceService _spaceService;

    public FactCheckService(ClaimExtractor claimExtractor, WebSearchClient webSearchClient, ModelFactCheckCall modelFactCheckCall, HuggingFaceSpaceService spaceService)
    {
        _claimExtractor = claimExtractor;
        _webSearchClient = webSearchClient;
        _modelFactCheckCall = modelFactCheckCall;
        _spaceService = spaceService;
    }

    public async Task<FactCheckResponse> CheckArticleText(
        string articleText,
        int claimOffset = 0,
        int claimLimit = 5)
    {
        await _spaceService.EnsureAvailableAsync();

        var extractionResult = _claimExtractor.ExtractClaims(
            articleText,
            claimOffset,
            claimLimit);

        var results = new List<ModelFactCheckResponse>();

        foreach (var claim in extractionResult.Claims)
        {
            var searchResults = await _webSearchClient.Search(claim);

            var evidenceResults = searchResults.Results
                .Where(result => !string.IsNullOrWhiteSpace(result.Content))
                .Take(5)
                .ToList();

            var evidence = BuildEvidenceForVerifier(evidenceResults);

            var verification = await _modelFactCheckCall.Verify(claim, evidence);
            verification.Evidence = evidenceResults;

            results.Add(verification);
        }

        return new FactCheckResponse
        {
            TotalClaims = results.Count,
            TotalDetectedClaims = extractionResult.TotalDetectedClaims,
            ClaimOffset = extractionResult.ClaimOffset,
            ClaimLimit = extractionResult.ClaimLimit,
            HasMoreClaims = extractionResult.HasMoreClaims,
            SupportedClaims = results.Count(r => r.Verdict == "supported"),
            RefutedClaims = results.Count(r => r.Verdict == "refuted"),
            NotEnoughEvidenceClaims = results.Count(r => r.Verdict == "not_enough_evidence"),
            Claims = results
        };
    }

    public async Task<ModelFactCheckResponse> CheckClaim(string claim)
    {
        await _spaceService.EnsureAvailableAsync();

        var searchResults = await _webSearchClient.Search(claim);

        var evidenceResults = searchResults.Results
            .Where(result => !string.IsNullOrWhiteSpace(result.Content))
            .Take(5)
            .ToList();

        var evidence = BuildEvidenceForVerifier(evidenceResults);

        var verification = await _modelFactCheckCall.Verify(claim, evidence);
        verification.Evidence = evidenceResults;

        return verification;
    }

    private static List<string> BuildEvidenceForVerifier(List<TavilySearchResult> evidenceResults)
    {
        var combinedEvidence = string.Join(
            "\n\n",
            evidenceResults.Select((result, index) =>
                $"Evidence {index + 1}: {result.Title}\n{result.Content}"));

        var evidence = new List<string>();

        if (!string.IsNullOrWhiteSpace(combinedEvidence))
        {
            evidence.Add(combinedEvidence);
        }

        evidence.AddRange(evidenceResults.Select(result => result.Content));

        return evidence;
    }
}
