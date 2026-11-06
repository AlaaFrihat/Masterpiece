$forwarders = @{
    "login.html"               = "auth/login.html"
    "register.html"            = "auth/register.html"
    "admin-login.html"         = "admin/login.html"
    "admin-dashboard.html"     = "admin/dashboard.html"
    "merchant-dashboard.html"  = "merchant/dashboard.html"
    "cart.html"                = "customer/cart.html"
    "checkout.html"            = "customer/checkout.html"
    "payment.html"             = "customer/payment.html"
    "order-complete.html"      = "customer/order-complete.html"
    "track-order.html"         = "customer/track-order.html"
    "order-tracking.html"      = "customer/order-tracking.html"
    "my-account.html"          = "customer/account.html"
}

foreach ($src in $forwarders.Keys) {
    $target = $forwarders[$src]
    $html = @"
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="refresh" content="0; url=$target" />
  <title>Redirecting...</title>
  <script>location.replace('$target' + location.search + location.hash);</script>
</head>
<body>
  <p>Redirecting to <a href="$target">$target</a>...</p>
</body>
</html>
"@
    [System.IO.File]::WriteAllText($src, $html, [System.Text.Encoding]::UTF8)
    Write-Host "Created redirect forwarder $src -> $target"
}
