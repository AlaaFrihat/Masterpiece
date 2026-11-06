$merchantMap = @{
    "merchant-dashboard.html" = "merchant/dashboard.html"
    "merchant-profile.html"   = "merchant/profile.html"
    "merchant-store.html"     = "merchant/store.html"
    "merchant-analytics.html" = "merchant/analytics.html"
    "merchant-wallet.html"    = "merchant/wallet.html"
    "merchant-account.html"   = "merchant/account.html"
    "merchant-invoice.html"   = "merchant/invoice.html"
    "merchant-contact.html"   = "merchant/contact.html"
}

foreach ($src in $merchantMap.Keys) {
    $dst = $merchantMap[$src]
    $content = [System.IO.File]::ReadAllText($src, [System.Text.Encoding]::UTF8)

    # Static assets
    $content = $content -replace 'href="css/', 'href="../css/'
    $content = $content -replace 'src="js/', 'src="../js/'
    $content = $content -replace 'href="assets/', 'href="../assets/'
    $content = $content -replace 'src="assets/', 'src="../assets/'

    # Root navigation targets
    $content = $content -replace 'href="index.html"', 'href="../index.html"'
    $content = $content -replace 'href="shop.html"', 'href="../shop.html"'
    $content = $content -replace 'href="about.html"', 'href="../about.html"'
    $content = $content -replace 'href="contact.html"', 'href="../contact.html"'
    $content = $content -replace 'href="stores.html"', 'href="../stores.html"'
    $content = $content -replace 'href="nearby-stores.html"', 'href="../nearby-stores.html"'
    $content = $content -replace 'href="track-order.html"', 'href="../customer/track-order.html"'
    $content = $content -replace 'href="order-tracking.html"', 'href="../customer/order-tracking.html"'
    $content = $content -replace 'href="cart.html"', 'href="../customer/cart.html"'

    # Internal merchant links
    $content = $content -replace 'merchant-dashboard.html', 'dashboard.html'
    $content = $content -replace 'merchant-profile.html', 'profile.html'
    $content = $content -replace 'merchant-store.html', 'store.html'
    $content = $content -replace 'merchant-analytics.html', 'analytics.html'
    $content = $content -replace 'merchant-wallet.html', 'wallet.html'
    $content = $content -replace 'merchant-account.html', 'account.html'
    $content = $content -replace 'merchant-invoice.html', 'invoice.html'
    $content = $content -replace 'merchant-contact.html', 'contact.html'

    [System.IO.File]::WriteAllText($dst, $content, [System.Text.Encoding]::UTF8)
    Write-Host "Created $dst from $src"
}

# Create merchant/index.html that forwards to dashboard.html
$indexContent = @"
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="refresh" content="0; url=dashboard.html" />
  <title>Redirecting to Merchant Hub...</title>
  <script>location.replace('dashboard.html');</script>
</head>
<body>
  <p>Redirecting to <a href="dashboard.html">Merchant Dashboard</a>...</p>
</body>
</html>
"@
[System.IO.File]::WriteAllText("merchant/index.html", $indexContent, [System.Text.Encoding]::UTF8)
Write-Host "Created merchant/index.html"
