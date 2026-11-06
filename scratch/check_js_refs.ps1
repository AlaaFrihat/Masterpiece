$jsFiles = Get-ChildItem -Path js -Filter *.js
$jsHits = @()

$rootDuplicates = @(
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
    "register.html"
)

foreach ($f in $jsFiles) {
    $c = [System.IO.File]::ReadAllText($f.FullName)
    foreach ($dup in $rootDuplicates) {
        if ($c.Contains($dup)) {
            $jsHits += [PSCustomObject]@{
                JsFile = $f.Name
                ReferencedFile = $dup
            }
        }
    }
}

Write-Host "JS references to filenames: $($jsHits.Count)"
$jsHits | Format-Table -AutoSize
