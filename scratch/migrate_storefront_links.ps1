$storefrontFiles = @(
    "index.html",
    "shop.html",
    "product.html",
    "seeds.html",
    "pots-accessories.html",
    "stores.html",
    "store.html",
    "nearby-stores.html",
    "about.html",
    "contact.html",
    "ai-assistant.html"
)

$replacements = @{
    'href="cart.html"'              = 'href="customer/cart.html"'
    'href="my-account.html"'        = 'href="customer/account.html"'
    'href="track-order.html"'       = 'href="customer/track-order.html"'
    'href="order-tracking.html"'     = 'href="customer/order-tracking.html"'
    'href="login.html"'             = 'href="auth/login.html"'
    'href="register.html"'          = 'href="auth/register.html"'
    'href="admin-login.html"'       = 'href="admin/login.html"'
    'href="admin-dashboard.html"'   = 'href="admin/dashboard.html"'
    'href="merchant-dashboard.html"' = 'href="merchant/dashboard.html"'
    'href="merchant-wallet.html"'   = 'href="merchant/wallet.html"'
    'href="merchant-analytics.html"' = 'href="merchant/analytics.html"'
    'href="merchant-store.html"'    = 'href="merchant/store.html"'
    'href="merchant-profile.html"'  = 'href="merchant/profile.html"'
    'href="merchant-orders.html"'   = 'href="merchant/orders.html"'
    'href="merchant-contact.html"'  = 'href="merchant/contact.html"'
}

foreach ($f in $storefrontFiles) {
    if (Test-Path $f) {
        $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
        $changed = $false
        foreach ($k in $replacements.Keys) {
            if ($c.Contains($k)) {
                $c = $c.Replace($k, $replacements[$k])
                $changed = $true
            }
        }
        if ($changed) {
            [System.IO.File]::WriteAllText($f, $c, [System.Text.Encoding]::UTF8)
            Write-Host "Updated links in $f"
        }
    }
}
