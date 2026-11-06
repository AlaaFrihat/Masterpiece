$legacyFiles = @(
    "admin-analytics.html",
    "admin-categories.html",
    "admin-customers.html",
    "admin-dashboard-live.html",
    "admin-dashboard.html",
    "admin-inventory.html",
    "admin-login.html",
    "admin-nurseries.html",
    "admin-settings.html",
    "merchant-account.html",
    "merchant-analytics.html",
    "merchant-contact.html",
    "merchant-dashboard.html",
    "merchant-invoice.html",
    "merchant-orders.html",
    "merchant-profile.html",
    "merchant-store.html",
    "merchant-wallet.html",
    "my-account.html",
    "cart.html",
    "checkout.html",
    "payment.html",
    "order-complete.html",
    "order-tracking.html",
    "track-order.html",
    "login.html",
    "register.html",
    "uims-login.html",
    "uims-login-clean.html",
    "demo-cart-anim.html"
)

$backupDir = "_root_legacy_backup"
if (-not (Test-Path $backupDir)) {
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
}

$movedCount = 0
foreach ($f in $legacyFiles) {
    if (Test-Path $f) {
        Move-Item -Path $f -Destination $backupDir -Force
        $movedCount++
    }
}

Write-Host "Moved $movedCount duplicate/legacy files to $backupDir"
