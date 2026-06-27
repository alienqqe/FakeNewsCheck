using HtmlAgilityPack;
using System.Net;

namespace FakeNewsWebApp.Services;

public class ArticleExtractor
{
    private readonly HttpClient _httpClient;

    public ArticleExtractor(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<string> ExtractTextFromUrlAsync(string url)
    {
        if (!Uri.TryCreate(url, UriKind.Absolute, out Uri? uri) ||
        (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
        {
            throw new ArgumentException("Invalid URL.");
        }

        string html = await _httpClient.GetStringAsync(url);

        HtmlDocument document = new HtmlDocument();
        document.LoadHtml(html);

        document.DocumentNode
        .SelectNodes("//script|//style|//noscript|//svg|//nav|//footer|//header|//aside|//form|//button")
        ?.ToList()
        .ForEach(node => node.Remove());

        var paragraphs = document.DocumentNode
            .SelectNodes("//p")
            ?? Enumerable.Empty<HtmlNode>();

        var text = paragraphs
            .Select(p => WebUtility.HtmlDecode(p.InnerText).Trim())
            .Where(t => t.Length > 40);


        string articleText = string.Join("\n", text);

        if (string.IsNullOrWhiteSpace(articleText))
        {
            throw new InvalidOperationException("Could not extract article text.");
        }

        return articleText;
    }
}