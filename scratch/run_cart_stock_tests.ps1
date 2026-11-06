$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"

$shotTest = "$outDir\snap_cart_stock_test_results.png"
$shotCartLimit = "$outDir\snap_cart_stock_limit_live.png"

# Run automated tests
$args1 = @(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1440,1100",
    "--hide-scrollbars",
    "--screenshot=$shotTest",
    "http://127.0.0.1:5501/scratch/test_cart_stock.html"
)
Start-Process -FilePath $edge -ArgumentList $args1 -Wait
Start-Sleep -Seconds 2

Write-Host "Cart stock test screenshot captured: $shotTest"
