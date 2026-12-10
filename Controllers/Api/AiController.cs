using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace AgrismartMVC.Controllers.Api;

[ApiController]
[Route("api")]
public sealed class AiController : ControllerBase
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AiController> _logger;

    public AiController(
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        ILogger<AiController> logger)
    {
        _httpClientFactory = httpClientFactory;
        _configuration = configuration;
        _logger = logger;
    }

    [HttpGet("status")]
    public async Task<IActionResult> GetStatus(CancellationToken cancellationToken)
    {
        var baseUrl = GetBaseUrl();
        var model = GetModel();

        try
        {
            using var response = await _httpClientFactory.CreateClient("Ollama")
                .GetAsync($"{baseUrl}/api/tags", cancellationToken);
            if (!response.IsSuccessStatusCode)
                return Ok(new { configured = false, reachable = false, modelAvailable = false, model });

            using var document = JsonDocument.Parse(
                await response.Content.ReadAsStringAsync(cancellationToken));
            var available = document.RootElement.TryGetProperty("models", out var models) &&
                models.EnumerateArray().Any(item =>
                    item.TryGetProperty("name", out var name) &&
                    string.Equals(name.GetString(), model, StringComparison.OrdinalIgnoreCase));

            return Ok(new { configured = available, reachable = true, modelAvailable = available, model });
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        {
            return Ok(new { configured = false, reachable = false, modelAvailable = false, model });
        }
    }

    [HttpPost("chat")]
    [Authorize]
    [EnableRateLimiting("ai-chat")]
    [RequestSizeLimit(2_000_000)]
    public async Task<IActionResult> Chat(
        [FromBody] AiChatRequest request,
        CancellationToken cancellationToken)
    {
        var messages = request.Messages?
            .Where(message => message is not null &&
                (message.Role == "user" || message.Role == "assistant") &&
                !string.IsNullOrWhiteSpace(message.Content))
            .TakeLast(16)
            .ToList() ?? [];

        if (messages.Count == 0 && string.IsNullOrWhiteSpace(request.Image?.DataUrl))
            return BadRequest(new { error = "Write a question or attach a plant photo first." });

        var model = GetModel();
        var systemPrompt = BuildSystemPrompt(request.Language, request.City);
        var ollamaMessages = new List<object>
        {
            new { role = "system", content = systemPrompt }
        };

        foreach (var message in messages)
        {
            if (message.Role == "user" && request.Image is not null &&
                ReferenceEquals(message, messages.LastOrDefault(m => m.Role == "user")))
            {
                if (!TryReadImage(request.Image.DataUrl, out var imageBase64))
                    return BadRequest(new { error = "The attached photo could not be read." });

                ollamaMessages.Add(new
                {
                    role = message.Role,
                    content = message.Content,
                    images = new[] { imageBase64 }
                });
            }
            else
            {
                ollamaMessages.Add(new { role = message.Role, content = message.Content });
            }
        }

        if (messages.All(message => message.Role != "user") && request.Image is not null)
        {
            if (!TryReadImage(request.Image.DataUrl, out var imageBase64))
                return BadRequest(new { error = "The attached photo could not be read." });
            ollamaMessages.Add(new
            {
                role = "user",
                content = request.Language == "ar"
                    ? "انظر إلى صورة النبتة وأخبرني بما تلاحظه، مع إرشادات أولية حذرة."
                    : "Please look at this plant photo and give a careful initial assessment.",
                images = new[] { imageBase64 }
            });
        }

        try
        {
            using var response = await _httpClientFactory.CreateClient("Ollama").PostAsJsonAsync(
                $"{GetBaseUrl()}/api/chat",
                new
                {
                    model,
                    messages = ollamaMessages,
                    stream = false,
                    think = false,
                    keep_alive = "30m",
                    options = new { num_ctx = 2048, num_predict = 512 }
                },
                cancellationToken);

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning("Ollama returned HTTP {StatusCode} for model {Model}",
                    (int)response.StatusCode, model);
                return StatusCode(StatusCodes.Status503ServiceUnavailable,
                    new { error = $"Ollama could not use model '{model}'. Make sure Ollama is running and the model is installed." });
            }

            using var document = JsonDocument.Parse(
                await response.Content.ReadAsStringAsync(cancellationToken));
            var reply = document.RootElement
                .GetProperty("message")
                .GetProperty("content")
                .GetString();

            if (string.IsNullOrWhiteSpace(reply))
                return StatusCode(StatusCodes.Status502BadGateway,
                    new { error = "Ollama returned an empty response. Please try again." });

            return Ok(new { reply, products = Array.Empty<object>() });
        }
        catch (TaskCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            return StatusCode(StatusCodes.Status504GatewayTimeout,
                new { error = "Ollama took too long to respond. Try a shorter question or a smaller model." });
        }
        catch (HttpRequestException ex)
        {
            _logger.LogInformation(ex, "Could not connect to the local Ollama service");
            return StatusCode(StatusCodes.Status503ServiceUnavailable,
                new { error = "Cannot connect to Ollama. Start the Ollama app and make sure its local service is running." });
        }
        catch (JsonException ex)
        {
            _logger.LogWarning(ex, "Ollama returned an invalid response");
            return StatusCode(StatusCodes.Status502BadGateway,
                new { error = "Ollama returned an unreadable response. Please try again." });
        }
    }

    private string GetBaseUrl() =>
        (_configuration["Ollama:BaseUrl"] ?? "http://localhost:11434").TrimEnd('/');

    private string GetModel() => _configuration["Ollama:Model"] ?? "qwen3.5:4b";

    private static string BuildSystemPrompt(string? language, string? city)
    {
        var responseLanguage = language == "ar" ? "Arabic" : "English";
        var cityContext = string.IsNullOrWhiteSpace(city) ? "" : $" The user's selected city is {city}; do not claim live store inventory or delivery availability.";
        return $"You are Agrismart's friendly plant-care assistant. Reply in {responseLanguage}. Give practical, cautious plant-care guidance. Ask a short follow-up question if key details are missing. Explain uncertainty and do not claim a confirmed disease from symptoms or a photo. Never invent Agrismart products, prices, stock, orders, or store availability; product recommendations are not connected to live catalog data.{cityContext} Keep replies clear and concise.";
    }

    private static bool TryReadImage(string? dataUrl, out string imageBase64)
    {
        imageBase64 = "";
        if (string.IsNullOrWhiteSpace(dataUrl) || dataUrl.Length > 1_300_000)
            return false;

        var separator = dataUrl.IndexOf(',');
        if (separator < 0 || !dataUrl[..separator].StartsWith("data:image/", StringComparison.OrdinalIgnoreCase))
            return false;

        try
        {
            var bytes = Convert.FromBase64String(dataUrl[(separator + 1)..]);
            if (bytes.Length > 950_000)
                return false;
            imageBase64 = Convert.ToBase64String(bytes);
            return true;
        }
        catch (FormatException)
        {
            return false;
        }
    }
}

public sealed class AiChatRequest
{
    public List<AiChatMessage>? Messages { get; set; }
    public AiChatImage? Image { get; set; }
    public string? Language { get; set; }
    public string? City { get; set; }
}

public sealed class AiChatMessage
{
    public string Role { get; set; } = "";
    public string Content { get; set; } = "";
}

public sealed class AiChatImage
{
    public string? DataUrl { get; set; }
}
