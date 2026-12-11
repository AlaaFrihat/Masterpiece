namespace AgrismartMVC.Services;

/// <summary>Every few minutes cancels card orders that were never paid and returns their stock.</summary>
public class PendingPaymentCleanupService : BackgroundService
{
    private readonly IServiceScopeFactory _scopes;
    private readonly ILogger<PendingPaymentCleanupService> _logger;

    public PendingPaymentCleanupService(IServiceScopeFactory scopes, ILogger<PendingPaymentCleanupService> logger)
    {
        _scopes = scopes;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await Task.Delay(TimeSpan.FromMinutes(5), stoppingToken);
                using var scope = _scopes.CreateScope();
                var stripe = scope.ServiceProvider.GetRequiredService<StripePaymentService>();
                var cancelled = await stripe.CleanupAbandonedAsync();
                if (cancelled > 0) _logger.LogInformation("Cancelled {Count} unpaid card order(s).", cancelled);
            }
            catch (OperationCanceledException) { }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Unpaid order cleanup failed.");
            }
        }
    }
}
