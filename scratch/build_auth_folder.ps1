$authMap = @{
    "login.html"       = "auth/login.html"
    "register.html"    = "auth/register.html"
    "admin-login.html" = "auth/admin-login.html"
}

foreach ($src in $authMap.Keys) {
    $dst = $authMap[$src]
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
    $content = $content -replace 'href="track-order.html"', 'href="../customer/track-order.html"'

    [System.IO.File]::WriteAllText($dst, $content, [System.Text.Encoding]::UTF8)
    Write-Host "Created $dst from $src"
}

# Create auth/index.html that forwards to login.html
$indexContent = @"
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="refresh" content="0; url=login.html" />
  <title>Redirecting to Login...</title>
  <script>location.replace('login.html');</script>
</head>
<body>
  <p>Redirecting to <a href="login.html">Login</a>...</p>
</body>
</html>
"@
[System.IO.File]::WriteAllText("auth/index.html", $indexContent, [System.Text.Encoding]::UTF8)
Write-Host "Created auth/index.html"
