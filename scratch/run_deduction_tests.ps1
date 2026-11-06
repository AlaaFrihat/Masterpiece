$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$shotResults = "$outDir\snap_purchase_deduction_test.png"

$args = @(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1440,1100",
    "--hide-scrollbars",
    "--screenshot=$shotResults",
    "http://127.0.0.1:5501/scratch/test_purchase_deduction.html"
)
Start-Process -FilePath $edge -ArgumentList $args -Wait
Start-Sleep -Seconds 3

Write-Host "Screenshot captured: $shotResults"
