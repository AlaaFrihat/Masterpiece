using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using AgrismartMVC.Data;
using AgrismartMVC.Models;

namespace AgrismartMVC.Services;

/// <summary>
/// PayPal Orders API (redirect flow). Nothing is charged until the server captures the approved order,
/// so an abandoned PayPal order never costs the customer anything.
/// </summary>
public class PayPalPaymentService
{
    private readonly AgrismartDbContext _context;
    private readonly IConfiguration _config;
    private readonly HttpClient _http;
    private readonly StripePaymentService _orders;
    private readonly ILogger<PayPalPaymentService> _logger;

    public PayPalPaymentService(AgrismartDbContext context, IConfiguration config, HttpClient http,
        StripePaymentService orders, ILogger<PayPalPaymentService> logger)
    {
        _context = context;
        _config = config;
        _http = http;
        _orders = orders;
        _logger = logger;
    }

    private string? ClientId => _config["PayPal:ClientId"];
    private string? ClientSecret => _config["PayPal:ClientSecret"];
    private string Currency => (_config["PayPal:Currency"] ?? "USD").ToUpperInvariant();
    private string BaseUrl => string.Equals(_config["PayPal:Mode"], "live", StringComparison.OrdinalIgnoreCase)
        ? "https://api-m.paypal.com"
        : "https://api-m.sandbox.paypal.com";

    public bool IsConfigured => !string.IsNullOrWhiteSpace(ClientId) && !string.IsNullOrWhiteSpace(ClientSecret);

    private async Task<string> GetAccessTokenAsync()
    {
        var request = new HttpRequestMessage(HttpMethod.Post, $"{BaseUrl}/v1/oauth2/token")
        {
            Content = new FormUrlEncodedContent(new Dictionary<string, string> { ["grant_type"] = "client_credentials" })
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Basic",
            Convert.ToBase64String(Encoding.UTF8.GetBytes($"{ClientId}:{ClientSecret}")));
        using var response = await _http.SendAsync(request);
        var body = await response.Content.ReadAsStringAsync();
        if (!response.IsSuccessStatusCode)
            throw new InvalidOperationException($"PayPal sign-in failed ({(int)response.StatusCode}).");
        using var doc = JsonDocument.Parse(body);
        return doc.RootElement.GetProperty("access_token").GetString()!;
    }

    private async Task<JsonDocument> SendAsync(HttpMethod method, string path, object? payload, string requestId)
    {
        var token = await GetAccessTokenAsync();
        var request = new HttpRequestMessage(method, $"{BaseUrl}{path}");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        request.Headers.Add("PayPal-Request-Id", requestId); // makes retries safe: PayPal will not charge twice
        request.Content = new StringContent(payload == null ? "{}" : JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
        using var response = await _http.SendAsync(request);
        var body = await response.Content.ReadAsStringAsync();
        if (!response.IsSuccessStatusCode)
        {
            _logger.LogWarning("PayPal {Path} failed {Status}: {Body}", path, (int)response.StatusCode, body);
            throw new InvalidOperationException($"PayPal request failed ({(int)response.StatusCode}).");
        }
        return JsonDocument.Parse(body);
    }

    /// <summary>Creates the PayPal order for a PENDING_PAYMENT order and returns the page the customer must approve on.</summary>
    public async Task<string> CreateApprovalUrlAsync(OrderEntity order, string baseUrl)
    {
        var amount = order.TotalAmount.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture);
        using var created = await SendAsync(HttpMethod.Post, "/v2/checkout/orders", new
        {
            intent = "CAPTURE",
            purchase_units = new[]
            {
                new
                {
                    reference_id = order.OrderNumber,
                    custom_id = order.OrderNumber,
                    description = $"Agrismart order {order.OrderNumber}",
                    amount = new { currency_code = Currency, value = amount }
                }
            },
            payment_source = new
            {
                paypal = new
                {
                    experience_context = new
                    {
                        brand_name = "Agrismart",
                        user_action = "PAY_NOW",
                        shipping_preference = "NO_SHIPPING",
                        return_url = $"{baseUrl}/Cart/Payment?paypal_return=success&order={Uri.EscapeDataString(order.OrderNumber)}",
                        cancel_url = $"{baseUrl}/Cart/Payment?paypal_return=cancel&order={Uri.EscapeDataString(order.OrderNumber)}"
                    }
                }
            }
        }, $"create-{order.OrderNumber}");

        var paypalOrderId = created.RootElement.GetProperty("id").GetString()!;
        string? url = null;
        foreach (var link in created.RootElement.GetProperty("links").EnumerateArray())
        {
            var rel = link.GetProperty("rel").GetString();
            if (rel == "payer-action" || rel == "approve") { url = link.GetProperty("href").GetString(); break; }
        }
        if (url == null) throw new InvalidOperationException("PayPal did not return an approval link.");

        var payment = await _context.Payments.FirstOrDefaultAsync(p => p.OrderId == order.OrderId);
        if (payment == null)
        {
            payment = new PaymentEntity { OrderId = order.OrderId, Amount = order.TotalAmount };
            _context.Payments.Add(payment);
        }
        payment.PaymentMethod = "PAYPAL";
        payment.PaymentStatus = "PENDING";
        payment.ProviderReference = paypalOrderId;
        await _context.SaveChangesAsync();
        return url;
    }

    /// <summary>Captures an approved PayPal order. Safe to call repeatedly; the order is marked PAID once.</summary>
    public async Task<(bool Paid, OrderEntity? Order)> CaptureAsync(string paypalOrderId, long? requireUserId)
    {
        var payment = await _context.Payments.FirstOrDefaultAsync(p => p.PaymentMethod == "PAYPAL" && p.ProviderReference == paypalOrderId);
        if (payment == null) return (false, null);
        var order = await _context.Orders
            .Include(o => o.StoreOrders).ThenInclude(so => so.Items)
            .FirstOrDefaultAsync(o => o.OrderId == payment.OrderId);
        if (order == null || (requireUserId != null && order.UserId != requireUserId)) return (false, null);
        if (payment.PaymentStatus == "PAID") return (true, order);
        if (order.OrderStatus != StripePaymentService.PendingStatus) return (false, order);

        using var captured = await SendAsync(HttpMethod.Post, $"/v2/checkout/orders/{Uri.EscapeDataString(paypalOrderId)}/capture", null, $"capture-{order.OrderNumber}");
        var status = captured.RootElement.GetProperty("status").GetString();
        if (status == "COMPLETED")
        {
            string? captureId = null;
            try
            {
                captureId = captured.RootElement.GetProperty("purchase_units")[0].GetProperty("payments")
                    .GetProperty("captures")[0].GetProperty("id").GetString();
            }
            catch (Exception) { }
            await _orders.MarkPaidAsync(order, captureId ?? paypalOrderId, null, "PAYPAL");
            return (true, order);
        }
        return (false, order);
    }
}
