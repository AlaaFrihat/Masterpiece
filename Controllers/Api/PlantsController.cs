using System.Net.Http.Json;
using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using AgrismartMVC.Data;
using AgrismartMVC.Models;

namespace AgrismartMVC.Controllers.Api;

/// <summary>
/// "A plant for your space" and "My plants". Plants are picked by rules from the catalog,
/// so the assistant can never recommend a product that does not exist.
/// </summary>
[ApiController]
[Route("api/plants")]
public sealed class PlantsController : ControllerBase
{
    private const int MaxPlants = 50;
    private const int PhotosKept = 5;

    private readonly AgrismartDbContext _context;
    private readonly IHttpClientFactory _http;
    private readonly IConfiguration _config;
    private readonly ILogger<PlantsController> _logger;

    public PlantsController(AgrismartDbContext context, IHttpClientFactory http, IConfiguration config, ILogger<PlantsController> logger)
    {
        _context = context;
        _http = http;
        _config = config;
        _logger = logger;
    }

    private long? CurrentUserId =>
        long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : null;

    // ───────────── catalog rules ─────────────

    private static bool Has(string traits, params string[] words) =>
        words.Any(w => traits.Contains(w, StringComparison.OrdinalIgnoreCase));

    private static bool LowLightOk(string t) => Has(t, "low light", "shade");
    private static bool BrightLover(string t) => Has(t, "bright light", "sunny");
    private static bool EasyCare(string t) => Has(t, "easy care", "drought", "hardy");
    private static int WaterEveryDays(string t) => Has(t, "drought") ? 14 : 7;

    private static bool Fits(string traits, string light) => light switch
    {
        "low" => LowLightOk(traits),
        "bright" => BrightLover(traits),
        _ => !BrightLover(traits) || Has(traits, "indirect")
    };

    private static (string En, string Ar) Reason(string traits)
    {
        var (en, ar) = LowLightOk(traits) ? ("Copes well with low light", "تتحمل قلة الضوء")
            : BrightLover(traits) ? ("Loves a bright spot near a window", "تحب مكاناً مضيئاً قرب الشباك")
            : ("Happy in indirect light", "يناسبها الضوء غير المباشر");
        var days = WaterEveryDays(traits);
        var arabicDays = days <= 10 ? $"{days} أيام" : $"{days} يوماً";
        return ($"{en}. Water about every {days} days.", $"{ar}، وتكفيها سقاية كل {arabicDays} تقريباً.");
    }

    [HttpGet("recommend")]
    [AllowAnonymous]
    public async Task<IActionResult> Recommend([FromQuery] string? light, [FromQuery] string? care)
    {
        var wantedLight = light is "low" or "bright" ? light : "medium";
        var littleTime = care != "regular";

        var plants = await _context.Products.AsNoTracking()
            .Include(p => p.Inventory)
            .Where(p => p.ProductStatus == "ACTIVE" && p.Category!.IsActive && p.Category.CategoryName == "Plants")
            .ToListAsync();

        var results = plants
            .Where(p => Fits(p.Traits ?? "", wantedLight) && (p.Inventory == null || p.Inventory.QuantityOnHand > 0))
            .OrderByDescending(p => EasyCare(p.Traits ?? "") == littleTime)
            .ThenBy(p => p.RetailPrice)
            .Take(3)
            .Select(p =>
            {
                var reason = Reason(p.Traits ?? "");
                return new
                {
                    id = p.ProductId,
                    name = p.ProductName,
                    nameAr = p.ProductNameAr,
                    price = p.RetailPrice,
                    image = p.ImageUrl,
                    reason = reason.En,
                    reasonAr = reason.Ar
                };
            });

        return Ok(new { success = true, results });
    }

    // ───────────── my plants ─────────────

    public sealed class SavePlantRequest
    {
        public long? ProductId { get; set; }
        public string? Species { get; set; }
        public string? Nickname { get; set; }
        public string? Room { get; set; }
    }

    private static readonly string[] CareKinds = { "fertilize", "prune", "repot" };

    private static string? CleanRoom(string? room) =>
        string.IsNullOrWhiteSpace(room) ? null : Limit(room.Trim(), 40);

    private static object ToDto(UserPlantEntity p, PlantPhotoEntity? first, PlantPhotoEntity? last) => new
    {
        id = p.UserPlantId,
        productId = p.ProductId,
        nickname = p.Nickname,
        species = p.Species,
        image = last?.DataUrl ?? p.ImageUrl,
        firstPhoto = first?.DataUrl,
        lastNote = last?.Note,
        everyDays = p.WaterEveryDays,
        room = p.Room,
        lastWateredAt = p.LastWateredAt is { } at ? DateTime.SpecifyKind(at, DateTimeKind.Utc) : (DateTime?)null,
        createdAt = DateTime.SpecifyKind(p.CreatedAt, DateTimeKind.Utc),
        // Waterings feed the streak; the other care entries feed the history on the card.
        waters = p.CareLogs.Where(c => c.Kind == "water").OrderByDescending(c => c.CreatedAt).Take(90)
            .Select(c => DateTime.SpecifyKind(c.CreatedAt, DateTimeKind.Utc)).ToList(),
        care = p.CareLogs.Where(c => c.Kind != "water").OrderByDescending(c => c.CreatedAt).Take(30)
            .Select(c => new { id = c.CareId, kind = c.Kind, at = DateTime.SpecifyKind(c.CreatedAt, DateTimeKind.Utc) }).ToList()
    };

    [HttpGet("mine")]
    [Authorize]
    public async Task<IActionResult> Mine()
    {
        var userId = CurrentUserId;
        var plants = await _context.UserPlants.AsNoTracking()
            .Include(p => p.Photos)
            .Include(p => p.CareLogs)
            .Where(p => p.UserId == userId)
            .OrderBy(p => p.CreatedAt)
            .ToListAsync();

        return Ok(new
        {
            success = true,
            plants = plants.Select(p =>
            {
                var photos = p.Photos.OrderBy(x => x.CreatedAt).ToList();
                return ToDto(p, photos.FirstOrDefault(), photos.LastOrDefault());
            })
        });
    }

    [HttpPost("mine")]
    [Authorize]
    public async Task<IActionResult> Save([FromBody] SavePlantRequest request)
    {
        var userId = CurrentUserId;
        if (userId == null) return Unauthorized();

        ProductEntity? product = null;
        if (request.ProductId is { } productId)
            product = await _context.Products.AsNoTracking().FirstOrDefaultAsync(p => p.ProductId == productId);

        var species = (product?.ProductName ?? request.Species)?.Trim();
        if (string.IsNullOrWhiteSpace(species))
            return BadRequest(new { success = false, message = "Tell us which plant it is." });

        // A typed name may match a catalog plant; if so reuse its picture and watering needs.
        product ??= (await _context.Products.AsNoTracking().ToListAsync()).FirstOrDefault(p =>
            p.ProductName.Contains(species, StringComparison.OrdinalIgnoreCase) || p.ProductNameAr == species);

        if (await _context.UserPlants.CountAsync(p => p.UserId == userId) >= MaxPlants)
            return Conflict(new { success = false, message = "You have reached the limit of saved plants." });

        var nickname = string.IsNullOrWhiteSpace(request.Nickname) ? species : request.Nickname.Trim();
        var plant = new UserPlantEntity
        {
            UserId = userId.Value,
            ProductId = product?.ProductId,
            Species = Limit(species, 120),
            Nickname = Limit(nickname, 80),
            Room = CleanRoom(request.Room),
            ImageUrl = product?.ImageUrl,
            WaterEveryDays = WaterEveryDays(product?.Traits ?? "")
        };
        _context.UserPlants.Add(plant);
        await _context.SaveChangesAsync();
        return Ok(new { success = true, plant = ToDto(plant, null, null) });
    }

    private static string Limit(string value, int max) => value.Length <= max ? value : value[..max];

    private Task<UserPlantEntity?> OwnPlantAsync(long id) =>
        _context.UserPlants.Include(p => p.Photos).Include(p => p.CareLogs).FirstOrDefaultAsync(p => p.UserPlantId == id && p.UserId == CurrentUserId);

    public sealed class WaterRequest
    {
        public bool Undo { get; set; }
    }

    [HttpPost("mine/{id:long}/water")]
    [Authorize]
    public async Task<IActionResult> Water(long id, [FromBody] WaterRequest request)
    {
        var plant = await OwnPlantAsync(id);
        if (plant == null) return NotFound(new { success = false, message = "Plant not found." });

        if (request.Undo)
        {
            plant.LastWateredAt = plant.PreviousWateredAt;
            var latest = plant.CareLogs.Where(c => c.Kind == "water").OrderByDescending(c => c.CreatedAt).FirstOrDefault();
            if (latest != null) _context.PlantCareLogs.Remove(latest);
        }
        else
        {
            plant.PreviousWateredAt = plant.LastWateredAt;
            plant.LastWateredAt = DateTime.UtcNow;
            _context.PlantCareLogs.Add(new PlantCareEntity { UserPlantId = plant.UserPlantId, Kind = "water" });
        }
        await _context.SaveChangesAsync();
        return Ok(new { success = true });
    }

    public sealed class UpdateRequest
    {
        public string? Nickname { get; set; }
        public string? Room { get; set; }
    }

    /// <summary>Rename a plant or move it to another room.</summary>
    [HttpPut("mine/{id:long}")]
    [Authorize]
    public async Task<IActionResult> Update(long id, [FromBody] UpdateRequest request)
    {
        var plant = await OwnPlantAsync(id);
        if (plant == null) return NotFound(new { success = false, message = "Plant not found." });
        if (request.Nickname != null)
        {
            if (string.IsNullOrWhiteSpace(request.Nickname))
                return BadRequest(new { success = false, message = "Give the plant a name." });
            plant.Nickname = Limit(request.Nickname.Trim(), 80);
        }
        if (request.Room != null) plant.Room = CleanRoom(request.Room);
        await _context.SaveChangesAsync();
        return Ok(new { success = true });
    }

    public sealed class CareRequest
    {
        public string? Kind { get; set; }
    }

    [HttpPost("mine/{id:long}/care")]
    [Authorize]
    public async Task<IActionResult> LogCare(long id, [FromBody] CareRequest request)
    {
        if (request.Kind == null || !CareKinds.Contains(request.Kind))
            return BadRequest(new { success = false, message = "Unknown care type." });
        var plant = await OwnPlantAsync(id);
        if (plant == null) return NotFound(new { success = false, message = "Plant not found." });
        var entry = new PlantCareEntity { UserPlantId = plant.UserPlantId, Kind = request.Kind };
        _context.PlantCareLogs.Add(entry);
        await _context.SaveChangesAsync();
        return Ok(new { success = true, id = entry.CareId });
    }

    [HttpDelete("mine/{id:long}/care/{careId:long}")]
    [Authorize]
    public async Task<IActionResult> UndoCare(long id, long careId)
    {
        var plant = await OwnPlantAsync(id);
        var entry = plant?.CareLogs.FirstOrDefault(c => c.CareId == careId && c.Kind != "water");
        if (entry == null) return NotFound(new { success = false, message = "Entry not found." });
        _context.PlantCareLogs.Remove(entry);
        await _context.SaveChangesAsync();
        return Ok(new { success = true });
    }

    /// <summary>The kept photos of one plant, oldest first, for the growth timeline.</summary>
    [HttpGet("mine/{id:long}/photos")]
    [Authorize]
    public async Task<IActionResult> Photos(long id)
    {
        var plant = await OwnPlantAsync(id);
        if (plant == null) return NotFound(new { success = false, message = "Plant not found." });
        return Ok(new
        {
            success = true,
            photos = plant.Photos.OrderBy(x => x.CreatedAt).Select(x => new
            {
                id = x.PhotoId,
                image = x.DataUrl,
                note = x.Note,
                at = DateTime.SpecifyKind(x.CreatedAt, DateTimeKind.Utc)
            })
        });
    }

    [HttpDelete("mine/{id:long}")]
    [Authorize]
    public async Task<IActionResult> Remove(long id)
    {
        var plant = await OwnPlantAsync(id);
        if (plant == null) return NotFound(new { success = false, message = "Plant not found." });
        _context.UserPlants.Remove(plant);
        await _context.SaveChangesAsync();
        return Ok(new { success = true });
    }

    public sealed class PhotoRequest
    {
        public string? DataUrl { get; set; }
        public string? Language { get; set; }
    }

    [HttpPost("mine/{id:long}/photo")]
    [Authorize]
    [EnableRateLimiting("ai-chat")]
    [RequestSizeLimit(2_000_000)]
    public async Task<IActionResult> AddPhoto(long id, [FromBody] PhotoRequest request, CancellationToken cancellationToken)
    {
        if (!TryReadImage(request.DataUrl, out var newImage))
            return BadRequest(new { success = false, message = "Choose a JPG, PNG or WebP photo under 900 KB." });

        var plant = await OwnPlantAsync(id);
        if (plant == null) return NotFound(new { success = false, message = "Plant not found." });

        var previous = plant.Photos.OrderByDescending(p => p.CreatedAt).FirstOrDefault();
        string? note = null;
        if (previous != null && TryReadImage(previous.DataUrl, out var oldImage))
        {
            var language = request.Language == "ar" ? "Arabic" : "English";
            note = await AskAsync(
                $"You are looking at two photos of my {plant.Species}. Photo 1 was taken earlier, photo 2 today. Look at both and reply in {language} with at most 3 short sentences: what visibly differs in the plant (leaf colour, size, spots), then one care tip.",
                new[] { oldImage, newImage }, cancellationToken);
        }

        var photo = new PlantPhotoEntity { UserPlantId = plant.UserPlantId, DataUrl = request.DataUrl!, Note = note };
        _context.PlantPhotos.Add(photo);
        // Keep the first photo for comparison, plus the most recent ones.
        var extra = plant.Photos.OrderBy(p => p.CreatedAt).Skip(1).Reverse().Skip(PhotosKept - 2).ToList();
        _context.PlantPhotos.RemoveRange(extra);
        await _context.SaveChangesAsync(cancellationToken);

        return Ok(new { success = true, note, compared = previous != null });
    }

    public sealed class AiRecommendRequest
    {
        public string? Light { get; set; }
        public string? Care { get; set; }
        public string? DataUrl { get; set; }
        public string? Language { get; set; }
    }

    private sealed record AiPick(long Id, string Reason);
    private sealed record AiPicks(List<AiPick>? Picks);

    /// <summary>The model chooses and explains; only ids that exist in the catalog are returned.</summary>
    [HttpPost("recommend-ai")]
    [Authorize]
    [EnableRateLimiting("ai-chat")]
    [RequestSizeLimit(2_000_000)]
    public async Task<IActionResult> RecommendWithAi([FromBody] AiRecommendRequest request, CancellationToken cancellationToken)
    {
        string[] images = Array.Empty<string>();
        if (!string.IsNullOrEmpty(request.DataUrl))
        {
            if (!TryReadImage(request.DataUrl, out var photo))
                return BadRequest(new { success = false, message = "Choose a JPG, PNG or WebP photo under 900 KB." });
            images = new[] { photo };
        }

        var plants = (await _context.Products.AsNoTracking()
            .Include(p => p.Inventory)
            .Where(p => p.ProductStatus == "ACTIVE" && p.Category!.IsActive && p.Category.CategoryName == "Plants")
            .ToListAsync(cancellationToken))
            .Where(p => p.Inventory == null || p.Inventory.QuantityOnHand > 0)
            .ToList();

        var light = request.Light is "low" or "bright" ? request.Light : "medium";
        // Guard rail: the model chooses, but never a sun lover for a dim spot or a shade plant for a sunny one.
        plants = plants.Where(p => light == "bright" ? !LowLightOk(p.Traits ?? "") : !BrightLover(p.Traits ?? "") || Has(p.Traits ?? "", "indirect")).ToList();
        var regular = request.Care == "regular";
        var catalog = string.Join("\n", plants.Select(p => $"{p.ProductId} | {p.Traits}"));

        // The model writes much better Arabic when asked in Arabic. Plant names are left out of
        // the reasons (the card shows them), because the small model mistranslates them.
        string prompt;
        if (request.Language == "ar")
        {
            var lightAr = light == "low" ? "ضعيفة" : light == "bright" ? "قوية" : "متوسطة";
            var timeAr = regular ? "يستطيع العناية بانتظام" : "وقته للعناية قليل";
            var roomAr = images.Length > 0 ? " وأرفق صورة للمكان، فاستفد مما تراه فيها." : "";
            prompt = $"أنت مستشار نباتات. مكان الزبون إضاءته {lightAr} و{timeAr}.{roomAr}\n" +
                $"النباتات المتوفرة (الرقم | الوصف):\n{catalog}\n" +
                "اختر حتى 3 نباتات من القائمة تناسب هذه الإضاءة فعلاً، الأنسب أولاً. " +
                "لكل واحدة اكتب رقمها وجملة واحدة قصيرة بالعربية الفصحى البسيطة (أقل من 12 كلمة) تشرح لماذا تناسبه. لا تذكر اسم النبتة داخل الجملة.";
        }
        else
        {
            var time = regular ? "can care for it regularly" : "has very little time for care";
            var room = images.Length > 0 ? " A photo of the spot is attached; use what you see in it too." : "";
            prompt = $"You are a plant advisor. The customer's spot gets {light} light and the customer {time}.{room}\n" +
                $"Plants in stock (id | traits):\n{catalog}\n" +
                "Choose up to 3 plants from this list that really suit that light, best first. " +
                "For each give its id and one short plain sentence (under 16 words) saying why it suits this customer. Do not name the plant in the sentence.";
        }

        var schema = new
        {
            type = "object",
            properties = new
            {
                picks = new
                {
                    type = "array",
                    maxItems = 3,
                    items = new
                    {
                        type = "object",
                        properties = new { id = new { type = "integer" }, reason = new { type = "string" } },
                        required = new[] { "id", "reason" }
                    }
                }
            },
            required = new[] { "picks" }
        };

        var reply = await AskAsync(prompt, images, cancellationToken, schema, 500);
        AiPicks? answer = null;
        if (reply != null)
        {
            try { answer = JsonSerializer.Deserialize<AiPicks>(reply, JsonSerializerOptions.Web); }
            catch (JsonException ex) { _logger.LogInformation(ex, "The model returned an unreadable recommendation"); }
        }

        var results = (answer?.Picks ?? new List<AiPick>())
            .DistinctBy(x => x.Id)
            .Select(x => (Pick: x, Plant: plants.FirstOrDefault(p => p.ProductId == x.Id)))
            .Where(x => x.Plant != null && !string.IsNullOrWhiteSpace(x.Pick.Reason))
            .Take(3)
            .Select(x => new
            {
                id = x.Plant!.ProductId,
                name = x.Plant.ProductName,
                nameAr = x.Plant.ProductNameAr,
                price = x.Plant.RetailPrice,
                image = x.Plant.ImageUrl,
                reason = x.Pick.Reason.Trim(),
                reasonAr = x.Pick.Reason.Trim()
            })
            .ToList();

        if (results.Count == 0)
            return StatusCode(503, new { success = false, message = "The AI did not answer." });
        return Ok(new { success = true, results });
    }

    // ───────────── helpers ─────────────

    private static bool TryReadImage(string? dataUrl, out string base64)
    {
        base64 = "";
        if (string.IsNullOrWhiteSpace(dataUrl) || dataUrl.Length > 1_300_000) return false;
        var comma = dataUrl.IndexOf(',');
        if (comma < 0 || dataUrl[..comma] is not ("data:image/jpeg;base64" or "data:image/png;base64" or "data:image/webp;base64"))
            return false;
        base64 = dataUrl[(comma + 1)..];
        var buffer = new byte[base64.Length];
        return Convert.TryFromBase64String(base64, buffer, out var written) && written <= 950_000;
    }

    /// <summary>One question to the local model; null when it is not available.</summary>
    private async Task<string?> AskAsync(string prompt, string[] images, CancellationToken cancellationToken, object? format = null, int maxTokens = 200)
    {
        var baseUrl = (_config["Ollama:BaseUrl"] ?? "http://localhost:11434").TrimEnd('/');
        try
        {
            var body = new Dictionary<string, object>
            {
                ["model"] = _config["Ollama:Model"] ?? "qwen3.5:4b",
                ["messages"] = new object[] { new { role = "user", content = prompt, images } },
                ["stream"] = false,
                ["think"] = false,
                ["keep_alive"] = "30m",
                ["options"] = new { num_ctx = 4096, num_predict = maxTokens, temperature = 0.2 }
            };
            if (format != null) body["format"] = format;
            using var response = await _http.CreateClient("Ollama").PostAsJsonAsync($"{baseUrl}/api/chat", body, cancellationToken);
            if (!response.IsSuccessStatusCode) return null;
            using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync(cancellationToken));
            var text = document.RootElement.GetProperty("message").GetProperty("content").GetString();
            return string.IsNullOrWhiteSpace(text) ? null : text.Trim();
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException or KeyNotFoundException)
        {
            _logger.LogInformation(ex, "Ollama was not available for a plant request");
            return null;
        }
    }
}
