$filesToDelete = @(
    "cart.html",
    "checkout.html",
    "payment.html",
    "order-complete.html",
    "order-tracking.html",
    "track-order.html",
    "my-account.html",
    "login.html",
    "register.html",
    "admin-login.html",
    "admin-dashboard.html",
    "merchant-dashboard.html"
)

foreach ($f in $filesToDelete) {
    if (Test-Path $f) {
        Remove-Item -Force $f
        Write-Host "Deleted: $f"
    }
}
