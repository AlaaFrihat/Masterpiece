$adminMap = @{
    "admin-dashboard.html"      = "admin/dashboard.html"
    "admin-dashboard-live.html" = "admin/live.html"
    "admin-analytics.html"      = "admin/analytics.html"
    "admin-inventory.html"      = "admin/inventory.html"
    "admin-categories.html"     = "admin/categories.html"
    "admin-customers.html"      = "admin/customers.html"
    "admin-nurseries.html"      = "admin/nurseries.html"
    "admin-settings.html"       = "admin/settings.html"
    "admin-login.html"          = "admin/login.html"
}

foreach ($src in $adminMap.Keys) {
    $dst = $adminMap[$src]
    $content = [System.IO.File]::ReadAllText($src, [System.Text.Encoding]::UTF8)

    # Adjust asset and static paths
    $content = $content -replace 'href="css/', 'href="../css/'
    $content = $content -replace 'src="js/', 'src="../js/'
    $content = $content -replace 'href="assets/', 'href="../assets/'
    $content = $content -replace 'src="assets/', 'src="../assets/'
    $content = $content -replace 'href="index.html"', 'href="../index.html"'
    $content = $content -replace 'href="ai-assistant.html"', 'href="../ai-assistant.html"'
    $content = $content -replace 'href="admin-login.html"', 'href="login.html"'

    # Adjust internal admin links
    $content = $content -replace 'admin-dashboard-live.html', 'live.html'
    $content = $content -replace 'admin-dashboard.html', 'dashboard.html'
    $content = $content -replace 'admin-analytics.html', 'analytics.html'
    $content = $content -replace 'admin-inventory.html', 'inventory.html'
    $content = $content -replace 'admin-categories.html', 'categories.html'
    $content = $content -replace 'admin-customers.html', 'customers.html'
    $content = $content -replace 'admin-nurseries.html', 'nurseries.html'
    $content = $content -replace 'admin-settings.html', 'settings.html'

    [System.IO.File]::WriteAllText($dst, $content, [System.Text.Encoding]::UTF8)
    Write-Host "Created $dst from $src"
}

# Also create admin/index.html that forwards to dashboard.html
$indexContent = @"
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="refresh" content="0; url=dashboard.html" />
  <title>Redirecting to Admin Dashboard...</title>
  <script>location.replace('dashboard.html');</script>
</head>
<body>
  <p>Redirecting to <a href="dashboard.html">Admin Dashboard</a>...</p>
</body>
</html>
"@
[System.IO.File]::WriteAllText("admin/index.html", $indexContent, [System.Text.Encoding]::UTF8)
Write-Host "Created admin/index.html"
