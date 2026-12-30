using Microsoft.EntityFrameworkCore;
using Stripe;
using Stripe.Checkout;
using AgrismartMVC.Data;
using AgrismartMVC.Models;

namespace AgrismartMVC.Services;

/// <summary>
/// Stripe Checkout (hosted page). The browser never decides that an order is paid:
/// an order stays PENDING_PAYMENT until Stripe confirms the session (webhook or confirm call).
/// </summary>
public class StripePaymentService
{
    public const string PendingStatus = "PENDING_PAYMENT";

    private readonly AgrismartDbContext _context;
    private readonly IConfiguration _config;
    private readonly ILogger<StripePaymentService> _logger;

    public StripePaymentService(AgrismartDbContext context, IConfiguration config, ILogger<StripePaymentService> logger)
    {
        _context = context;
        _config = config;
        _logger = logger;
    }

    private string? SecretKey => _config["Stripe:SecretKey"];
    public string? WebhookSecret => _config["Stripe:WebhookSecret"];
    public string Currency => (_config["Stripe:Currency"] ?? "usd").ToLowerInvariant();
    public bool IsConfigured => !string.IsNullOrWhiteSpace(SecretKey) && SecretKey!.StartsWith("sk_");

    private SessionService Sessions() => new(new StripeClient(SecretKey));

    private static long ToMinorUnits(decimal amount) => (long)Math.Round(amount * 100m, MidpointRounding.AwayFromZero);

    public Task<PaymentEntity?> GetPaymentAsync(long orderId) =>
        _context.Payments.FirstOrDefaultAsync(p => p.OrderId == orderId);

    public async Task<OrderEntity?> LoadOrderAsync(string orderNumber) =>
        await _context.Orders
            .Include(o => o.StoreOrders).ThenInclude(so => so.Items)
            .FirstOrDefaultAsync(o => o.OrderNumber == orderNumber);

    /// <summary>Creates the hosted Checkout session for a PENDING_PAYMENT order and returns its URL.</summary>
    public async Task<string> CreateCheckoutUrlAsync(OrderEntity order, string customerEmail, string baseUrl)
    {
        var items = order.StoreOrders.SelectMany(so => so.Items).ToList();
        var lineItems = new List<SessionLineItemOptions>();

        if (order.DiscountAmount <= 0 && order.ShippingAmount <= 0 && order.TaxAmount <= 0 && items.Count > 0)
        {
            foreach (var item in items)
            {
                lineItems.Add(new SessionLineItemOptions
                {
                    Quantity = item.Quantity,
                    PriceData = new SessionLineItemPriceDataOptions
                    {
                        Currency = Currency,
                        UnitAmount = ToMinorUnits(item.UnitPriceSnapshot),
                        ProductData = new SessionLineItemPriceDataProductDataOptions { Name = item.ProductNameSnapshot }
                    }
                });
            }
        }
        else
        {
            // A discount (or shipping/tax) cannot be split exactly across lines, so charge the exact total as one line.
            lineItems.Add(new SessionLineItemOptions
            {
                Quantity = 1,
                PriceData = new SessionLineItemPriceDataOptions
                {
                    Currency = Currency,
                    UnitAmount = ToMinorUnits(order.TotalAmount),
                    ProductData = new SessionLineItemPriceDataProductDataOptions
                    {
                        Name = $"Agrismart order {order.OrderNumber}",
                        Description = string.Join(", ", items.Select(i => $"{i.Quantity}x {i.ProductNameSnapshot}")).Truncate(400)
                    }
                }
            });
        }

        var session = await Sessions().CreateAsync(new SessionCreateOptions
        {
            Mode = "payment",
            ClientReferenceId = order.OrderNumber,
            CustomerEmail = string.IsNullOrWhiteSpace(customerEmail) ? null : customerEmail,
            LineItems = lineItems,
            ExpiresAt = order.PaymentDeadline.HasValue ? DateTime.SpecifyKind(order.PaymentDeadline.Value,DateTimeKind.Utc).AddMinutes(-2) : DateTime.UtcNow.AddMinutes(30),
            SuccessUrl = $"{baseUrl}/Cart/Payment?stripe_return=success&session_id={{CHECKOUT_SESSION_ID}}",
            CancelUrl = $"{baseUrl}/Cart/Payment?stripe_return=cancel&order={Uri.EscapeDataString(order.OrderNumber)}",
            Metadata = new Dictionary<string, string> { ["order_number"] = order.OrderNumber }
        });

        var payment = await _context.Payments.FirstOrDefaultAsync(p => p.OrderId == order.OrderId);
        if (payment == null)
        {
            payment = new PaymentEntity { OrderId = order.OrderId, PaymentMethod = "CARD", Amount = order.TotalAmount };
            _context.Payments.Add(payment);
        }
        payment.PaymentStatus = "PENDING";
        payment.ProviderReference = session.Id;
        await _context.SaveChangesAsync();

        return session.Url;
    }

    /// <summary>Asks Stripe for the session and, if it was paid, marks the order PAID. Safe to call repeatedly.</summary>
    public async Task<(bool Paid, OrderEntity? Order)> ConfirmSessionAsync(string sessionId, long? requireUserId = null)
    {
        var session = await Sessions().GetAsync(sessionId, new SessionGetOptions
        {
            Expand = new List<string> { "payment_intent.payment_method" }
        });
        var order = string.IsNullOrEmpty(session.ClientReferenceId) ? null : await LoadOrderAsync(session.ClientReferenceId);
        if (order == null) return (false, null);
        if (requireUserId != null && order.UserId != requireUserId) return (false, null);

        if (session.PaymentStatus == "paid")
        {
            var last4 = session.PaymentIntent?.PaymentMethod?.Card?.Last4;
            await MarkPaidAsync(order, session.PaymentIntentId ?? session.Id, last4);
            return (true, order);
        }
        return (false, order);
    }

    // The order was loaded before this request got its turn, so another request may have paid or cancelled it since.
    // Call inside BeginExclusiveAsync, before deciding anything from the order's state.
    private async Task<PaymentEntity?> RefreshAsync(OrderEntity order)
    {
        await _context.Entry(order).ReloadAsync();
        var payment = await _context.Payments.FirstOrDefaultAsync(p => p.OrderId == order.OrderId);
        if (payment != null) await _context.Entry(payment).ReloadAsync();
        return payment;
    }

    /// <summary>Records the payment. If the order was already cancelled it stays cancelled, and the admin sees a refund due.</summary>
    public async Task MarkPaidAsync(OrderEntity order, string? providerReference, string? cardLastFour, string method = "CARD")
    {
        await using var tx = await _context.BeginExclusiveAsync();
        var payment = await RefreshAsync(order);
        if (order.OrderStatus == PendingStatus) order.OrderStatus = "PAID";
        else if (order.OrderStatus == "CANCELLED")
            _logger.LogWarning("Order {Order} was paid after it was cancelled; a refund is due.", order.OrderNumber);

        if (payment == null)
        {
            payment = new PaymentEntity { OrderId = order.OrderId, PaymentMethod = "CARD", Amount = order.TotalAmount };
            _context.Payments.Add(payment);
        }
        payment.PaymentMethod = method;
        payment.PaymentStatus = "PAID";
        if (!string.IsNullOrEmpty(providerReference)) payment.ProviderReference = providerReference;
        if (!string.IsNullOrEmpty(cardLastFour) && cardLastFour.All(char.IsDigit)) payment.CardLastFour = cardLastFour;
        await _context.SaveChangesAsync();
        await tx.CommitAsync();
    }

    /// <summary>Cancels an unpaid order, puts its stock back and expires the Stripe session. No-op if already paid.</summary>
    public async Task<bool> CancelUnpaidAsync(OrderEntity order)
    {
        await using var tx = await _context.BeginExclusiveAsync();
        var payment = await RefreshAsync(order);
        if (order.OrderStatus != PendingStatus || payment?.PaymentStatus == "PAID") return false;

        order.OrderStatus = "CANCELLED";
        foreach (var so in order.StoreOrders) so.FulfillmentStatus = "CANCELLED";
        if (payment != null) payment.PaymentStatus = "FAILED";

        var restock = order.StoreOrders.SelectMany(so => so.Items)
            .Where(i => i.ProductId != null)
            .GroupBy(i => i.ProductId!.Value)
            .Select(g => (ProductId: g.Key, Qty: g.Sum(i => i.Quantity)))
            .ToList();
        foreach (var (productId, qty) in restock)
        {
            await _context.Inventories
                .Where(i => i.ProductId == productId)
                .ExecuteUpdateAsync(s => s
                    .SetProperty(i => i.QuantityOnHand, i => i.QuantityOnHand + qty)
                    .SetProperty(i => i.UpdatedAt, DateTime.UtcNow));
        }
        await _context.SaveChangesAsync();
        await tx.CommitAsync();

        if (IsConfigured && payment?.ProviderReference is { } sessionId && sessionId.StartsWith("cs_"))
        {
            try { await Sessions().ExpireAsync(sessionId); }
            catch (StripeException ex) { _logger.LogInformation("Stripe session {Session} was not expired: {Msg}", sessionId, ex.Message); }
        }
        return true;
    }

    /// <summary>Cancels card orders that were never paid (Stripe sessions live 30 minutes).</summary>
    public async Task<int> CleanupAbandonedAsync()
    {
        var now = DateTime.UtcNow;
        var cutoff = now.AddMinutes(-35);
        var stale = await _context.Orders
            .Include(o => o.StoreOrders).ThenInclude(so => so.Items)
            .Where(o => o.OrderStatus == PendingStatus && (o.PaymentDeadline==null ? o.CreatedAt < cutoff : o.PaymentDeadline < now))
            .ToListAsync();
        var cancelled = 0;
        foreach (var order in stale)
        {
            // Last look at Stripe: the customer may have paid and never come back.
            var payment = await _context.Payments.FirstOrDefaultAsync(p => p.OrderId == order.OrderId);
            if (IsConfigured && payment?.ProviderReference is { } sid && sid.StartsWith("cs_"))
            {
                try
                {
                    var (paid, _) = await ConfirmSessionAsync(sid);
                    if (paid) continue;
                }
                catch (StripeException) { }
            }
            if (await CancelUnpaidAsync(order)) cancelled++;
        }
        return cancelled;
    }
}

internal static class StringExtensions
{
    public static string Truncate(this string value, int max) => value.Length <= max ? value : value[..max];
}
