$customerMap = @{
    "my-account.html"     = "customer/account.html"
    "cart.html"           = "customer/cart.html"
    "checkout.html"       = "customer/checkout.html"
    "payment.html"        = "customer/payment.html"
    "order-complete.html" = "customer/order-complete.html"
    "track-order.html"    = "customer/track-order.html"
    "order-tracking.html" = "customer/order-tracking.html"
}

foreach ($src in $customerMap.Keys) {
    $dst = $customerMap[$src]
    $content = [System.IO.File]::ReadAllText($src, [System.Text.Encoding]::UTF8)

    # Static assets
    $content = $content -replace 'href="css/', 'href="../css/'
    $content = $content -replace 'src="js/', 'src="../js/'
    $content = $content -replace 'href="assets/', 'href="../assets/'
    $content = $content -replace 'src="assets/', 'src="../assets/'

    # Root navigation targets
    $content = $content -replace 'href="index.html"', 'href="../index.html"'
    $content = $content -replace 'href="shop.html"', 'href="../shop.html"'
    $content = $content -replace 'href="product.html"', 'href="../product.html"'
    $content = $content -replace 'href="seeds.html"', 'href="../seeds.html"'
    $content = $content -replace 'href="pots-accessories.html"', 'href="../pots-accessories.html"'
    $content = $content -replace 'href="about.html"', 'href="../about.html"'
    $content = $content -replace 'href="contact.html"', 'href="../contact.html"'
    $content = $content -replace 'href="stores.html"', 'href="../stores.html"'
    $content = $content -replace 'href="store.html"', 'href="../store.html"'
    $content = $content -replace 'href="nearby-stores.html"', 'href="../nearby-stores.html"'
    $content = $content -replace 'href="ai-assistant.html"', 'href="../ai-assistant.html"'
    $content = $content -replace 'href="login.html"', 'href="../auth/login.html"'
    $content = $content -replace 'href="register.html"', 'href="../auth/register.html"'

    # Customer internal links
    $content = $content -replace 'href="my-account.html"', 'href="account.html"'
    $content = $content -replace 'my-account.html', 'account.html'

    [System.IO.File]::WriteAllText($dst, $content, [System.Text.Encoding]::UTF8)
    Write-Host "Created $dst from $src"
}

# Create customer/index.html that forwards to account.html
$indexContent = @"
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="refresh" content="0; url=account.html" />
  <title>Redirecting to Customer Account...</title>
  <script>location.replace('account.html');</script>
</head>
<body>
  <p>Redirecting to <a href="account.html">Customer Account</a>...</p>
</body>
</html>
"@
[System.IO.File]::WriteAllText("customer/index.html", $indexContent, [System.Text.Encoding]::UTF8)
Write-Host "Created customer/index.html"
