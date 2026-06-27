using System.Text.RegularExpressions;

namespace FakeNewsWebApp.Services;

public class ClaimExtractionResult
{
    public int TotalDetectedClaims { get; set; }
    public int ClaimOffset { get; set; }
    public int ClaimLimit { get; set; }
    public List<string> Claims { get; set; } = [];
    public bool HasMoreClaims => ClaimOffset + Claims.Count < TotalDetectedClaims;
}

public class ClaimExtractor
{
    private static readonly string[] HardRejectPhrases =
    [
        "advertisement",
        "all rights reserved",
        "click here",
        "cookie policy",
        "follow live",
        "live updates",
        "newsletter",
        "privacy policy",
        "promoted",
        "read more",
        "share this",
        "sign up",
        "sponsored",
        "subscribe",
        "terms of service",
        "watch live"
    ];

    private static readonly string[] ClaimIndicators =
    [
        "according to",
        "accused",
        "admitted",
        "adopted",
        "agreed",
        "announced",
        "approved",
        "arrested",
        "awarded",
        "banned",
        "began",
        "blocked",
        "charged",
        "claimed",
        "confirmed",
        "convicted",
        "created",
        "declared",
        "decreased",
        "delayed",
        "denied",
        "died",
        "discovered",
        "ended",
        "estimated",
        "expected",
        "fined",
        "found",
        "grew",
        "has",
        "have",
        "identified",
        "increased",
        "introduced",
        "investigated",
        "is",
        "issued",
        "joined",
        "killed",
        "launched",
        "lost",
        "ordered",
        "passed",
        "paid",
        "published",
        "raised",
        "reached",
        "received",
        "rejected",
        "released",
        "reported",
        "required",
        "resigned",
        "rose",
        "ruled",
        "said",
        "sentenced",
        "showed",
        "signed",
        "stated",
        "studied",
        "sued",
        "suspended",
        "told",
        "voted",
        "was",
        "were",
        "will"
    ];

    public ClaimExtractionResult ExtractClaims(
        string articleText,
        int claimOffset = 0,
        int claimLimit = 5)
    {
        string[] sentences = Regex.Split(articleText, @"(?<=[.!?])\s+");
        int safeOffset = Math.Max(0, claimOffset);
        int safeLimit = Math.Clamp(claimLimit, 1, 10);

        var claims = sentences
            .Select(sentence => sentence.Trim())
            .Where(sentence => sentence.Length > 50)
            .Where(sentence => sentence.Length < 300)
            .Where(LooksLikeFactualClaim)
            .ToList();

        return new ClaimExtractionResult
        {
            TotalDetectedClaims = claims.Count,
            ClaimOffset = safeOffset,
            ClaimLimit = safeLimit,
            Claims = claims
                .Skip(safeOffset)
                .Take(safeLimit)
                .ToList()
        };
    }

    private static bool LooksLikeFactualClaim(string sentence)
    {
        string lower = sentence.ToLowerInvariant();

        if (sentence.EndsWith("?"))
        {
            return false;
        }

        if (ContainsAny(lower, HardRejectPhrases))
        {
            return false;
        }

        return lower.Any(char.IsDigit) || ContainsAny(lower, ClaimIndicators);
    }

    private static bool ContainsAny(string text, IEnumerable<string> phrases)
    {
        return phrases.Any(phrase =>
            Regex.IsMatch(text, $@"\b{Regex.Escape(phrase)}\b"));
    }
}
