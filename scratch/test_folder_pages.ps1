$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"

function Take-Snap($file, $outName, $theme = "light", $lang = "en", $accType = "business") {
    $url = "file:///" + (Resolve-Path $file).Path.Replace("\", "/")
    $tempFile = [System.IO.Path]::GetTempFileName() + ".html"
    
    $sessName = if ($accType -eq "business") { "Al-Rawabi Botanical Nursery" } else { "Agrismart Demo" }
    $sessEmail = if ($accType -eq "business") { "trader@agrismart.com" } else { "demo@agrismart.com" }

    $initHtml = @"
<!DOCTYPE html>
<html>
<head>
<script>
localStorage.setItem('agrismartAdminSession', JSON.stringify({name:'Sarah Alaa',email:'admin@agrismart.com',role:'admin',title:'Operations Lead'}));
localStorage.setItem('agrismartSession', JSON.stringify({name:'$sessName', email:'$sessEmail', accountType:'$accType'}));
localStorage.setItem('agrismartTheme', '$theme');
localStorage.setItem('theme', '$theme');
localStorage.setItem('agrismartLanguage', '$lang');
localStorage.setItem('agrismartAdminLang', '$lang');
location.replace('$url');
</script>
</head>
<body></body>
</html>
"@
    [System.IO.File]::WriteAllText($tempFile, $initHtml, [System.Text.Encoding]::UTF8)
    $tempUrl = "file:///" + $tempFile.Replace("\", "/")

    $args = @(
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--window-size=1366,1000",
        "--screenshot=$outDir\$outName",
        $tempUrl
    )

    Start-Process -FilePath $edgePath -ArgumentList $args -Wait
    Start-Sleep -Seconds 1
    if (Test-Path $tempFile) { Remove-Item $tempFile -Force }
    Write-Host "Captured $outName for $file"
}

Take-Snap "admin/dashboard.html" "snap_admin_dashboard.png" "light" "en"
Take-Snap "merchant/dashboard.html" "snap_merchant_dashboard.png" "light" "en"
Take-Snap "merchant/orders.html" "snap_merchant_orders.png" "light" "en"
Take-Snap "customer/account.html" "snap_customer_account.png" "light" "en" "personal"
Take-Snap "auth/login.html" "snap_auth_login.png" "light" "en"
Take-Snap "index.html" "snap_index_storefront.png" "light" "en"

Write-Host "All role snapshots captured!"
