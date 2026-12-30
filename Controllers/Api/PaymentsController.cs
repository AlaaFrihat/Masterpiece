using AgrismartMVC.Data;
using AgrismartMVC.Models;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Stripe;
using Stripe.Checkout;
using AgrismartMVC.Services;

namespace AgrismartMVC.Controllers.Api;

[ApiController]
[Route("api/payments")]
public class PaymentsController : ControllerBase
{
    private readonly AgrismartDbContext _db;
    private readonly StripePaymentService _stripe;
    private readonly PayPalPaymentService _paypal;
    private readonly ILogger<PaymentsController> _logger;

    public PaymentsController(AgrismartDbContext db, StripePaymentService stripe, PayPalPaymentService paypal, ILogger<PaymentsController> logger)
    {
        _db=db;
        _stripe = stripe;
        _paypal = paypal;
        _logger = logger;
    }

    private long? CurrentUserId =>
        long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : null;

    public class OrderRef
    {
        public string OrderNumber { get; set; } = string.Empty;
    }

    /// <summary>Tells the checkout page which real payment methods are switched on.</summary>
    [HttpGet("config")]
    [AllowAnonymous]
    public async Task<IActionResult> GetConfig()
    {
        var policy=await Operations.Read(_db);
        return Ok(new {stripe=policy.Card && _stripe.IsConfigured,paypal=policy.PayPal && _paypal.IsConfigured,policy.Cod});
    }

    /// <summary>Creates the Stripe Checkout session for an order that is waiting for payment.</summary>
    [HttpPost("stripe/checkout")]
    [Authorize]
    public async Task<IActionResult> CreateStripeCheckout([FromBody] OrderRef request)
    {
        if (!_stripe.IsConfigured || !(await Operations.Read(_db)).Card)
            return StatusCode(503, new { success = false, message = "Card payments are not set up yet." });

        var order = await _stripe.LoadOrderAsync(request?.OrderNumber?.Trim() ?? "");
        if (order == null || order.UserId != CurrentUserId)
            return NotFound(new { success = false, message = "Order not found." });
        if (order.CheckoutMethod is not (null or "CARD") || order.PaymentDeadline<DateTime.UtcNow.AddMinutes(30) || order.OrderStatus != StripePaymentService.PendingStatus)
            return Conflict(new { success = false, message = "This order is not waiting for payment." });

        try
        {
            var baseUrl = $"{Request.Scheme}://{Request.Host}";
            var url = await _stripe.CreateCheckoutUrlAsync(order, User.FindFirstValue(ClaimTypes.Email) ?? "", baseUrl);
            return Ok(new { success = true, url });
        }
        catch (StripeException ex)
        {
            _logger.LogWarning(ex, "Stripe checkout session failed for {Order}", order.OrderNumber);
            await _stripe.CancelUnpaidAsync(order);
            return StatusCode(502, new { success = false, message = "The payment provider could not start the payment. Please try again." });
        }
    }

    /// <summary>Called when the customer comes back from Stripe; asks Stripe whether the session was paid.</summary>
    [HttpGet("stripe/confirm")]
    [Authorize]
    public async Task<IActionResult> ConfirmStripe([FromQuery(Name = "session_id")] string sessionId)
    {
        if (!_stripe.IsConfigured || string.IsNullOrWhiteSpace(sessionId) || !sessionId.StartsWith("cs_"))
            return BadRequest(new { success = false, message = "Invalid payment session." });

        try
        {
            var (paid, order) = await _stripe.ConfirmSessionAsync(sessionId, CurrentUserId);
            if (order == null) return NotFound(new { success = false, message = "Order not found." });
            return Ok(new { success = true, paid, orderNumber = order.OrderNumber, status = order.OrderStatus });
        }
        catch (StripeException ex)
        {
            _logger.LogWarning(ex, "Stripe session lookup failed for {Session}", sessionId);
            return StatusCode(502, new { success = false, message = "Could not check the payment right now." });
        }
    }

    /// <summary>Creates the PayPal order for an order that is waiting for payment.</summary>
    [HttpPost("paypal/checkout")]
    [Authorize]
    public async Task<IActionResult> CreatePayPalCheckout([FromBody] OrderRef request)
    {
        if (!_paypal.IsConfigured || !(await Operations.Read(_db)).PayPal)
            return StatusCode(503, new { success = false, message = "PayPal is not set up yet." });

        var order = await _stripe.LoadOrderAsync(request?.OrderNumber?.Trim() ?? "");
        if (order == null || order.UserId != CurrentUserId)
            return NotFound(new { success = false, message = "Order not found." });
        if (order.CheckoutMethod is not (null or "PAYPAL") || order.PaymentDeadline<DateTime.UtcNow || order.OrderStatus != StripePaymentService.PendingStatus)
            return Conflict(new { success = false, message = "This order is not waiting for payment." });

        try
        {
            var url = await _paypal.CreateApprovalUrlAsync(order, $"{Request.Scheme}://{Request.Host}");
            return Ok(new { success = true, url });
        }
        catch (Exception ex) when (ex is InvalidOperationException or HttpRequestException)
        {
            _logger.LogWarning(ex, "PayPal checkout failed for {Order}", order.OrderNumber);
            await _stripe.CancelUnpaidAsync(order);
            return StatusCode(502, new { success = false, message = "PayPal could not start the payment. Please try again." });
        }
    }

    /// <summary>Called when the customer returns from PayPal; captures the payment on the server.</summary>
    [HttpPost("paypal/capture")]
    [Authorize]
    public async Task<IActionResult> CapturePayPal([FromBody] OrderRef request)
    {
        if (!_paypal.IsConfigured || string.IsNullOrWhiteSpace(request?.OrderNumber))
            return BadRequest(new { success = false, message = "Invalid payment." });

        var order = await _stripe.LoadOrderAsync(request.OrderNumber.Trim());
        if (order == null || order.UserId != CurrentUserId)
            return NotFound(new { success = false, message = "Order not found." });

        var payment = await _stripe.GetPaymentAsync(order.OrderId);
        if (payment?.PaymentMethod != "PAYPAL" || string.IsNullOrEmpty(payment.ProviderReference))
            return Conflict(new { success = false, message = "This order has no PayPal payment." });

        try
        {
            var (paid, _) = await _paypal.CaptureAsync(payment.ProviderReference, CurrentUserId);
            return Ok(new { success = true, paid, orderNumber = order.OrderNumber, status = order.OrderStatus });
        }
        catch (Exception ex) when (ex is InvalidOperationException or HttpRequestException)
        {
            _logger.LogWarning(ex, "PayPal capture failed for {Order}", order.OrderNumber);
            return StatusCode(502, new { success = false, message = "Could not complete the PayPal payment right now." });
        }
    }

    /// <summary>The customer pressed "back" on the Stripe page: cancel the unpaid order and return its stock.</summary>
    [HttpPost("stripe/cancel")]
    [Authorize]
    public async Task<IActionResult> CancelStripe([FromBody] OrderRef request)
    {
        var order = await _stripe.LoadOrderAsync(request?.OrderNumber?.Trim() ?? "");
        if (order == null || order.UserId != CurrentUserId)
            return NotFound(new { success = false, message = "Order not found." });
        var cancelled = await _stripe.CancelUnpaidAsync(order);
        return Ok(new { success = true, cancelled });
    }

    /// <summary>Stripe calls this server-to-server; the signature proves the call is genuine.</summary>
    [HttpPost("stripe/webhook")]
    [AllowAnonymous]
    public async Task<IActionResult> StripeWebhook()
    {
        var secret = _stripe.WebhookSecret;
        if (string.IsNullOrWhiteSpace(secret)) return StatusCode(503);

        var json = await new StreamReader(Request.Body).ReadToEndAsync();
        Event stripeEvent;
        try
        {
            stripeEvent = EventUtility.ConstructEvent(json, Request.Headers["Stripe-Signature"], secret, throwOnApiVersionMismatch: false);
        }
        catch (StripeException)
        {
            return BadRequest();
        }

        if (stripeEvent.Data.Object is Session session && !string.IsNullOrEmpty(session.ClientReferenceId))
        {
            var order = await _stripe.LoadOrderAsync(session.ClientReferenceId);
            if (order != null)
            {
                switch (stripeEvent.Type)
                {
                    case "checkout.session.completed":
                    case "checkout.session.async_payment_succeeded":
                        if (session.PaymentStatus == "paid")
                            await _stripe.MarkPaidAsync(order, session.PaymentIntentId ?? session.Id, null);
                        break;
                    case "checkout.session.expired":
                    case "checkout.session.async_payment_failed":
                        await _stripe.CancelUnpaidAsync(order);
                        break;
                }
            }
        }
        return Ok();
    }
}
