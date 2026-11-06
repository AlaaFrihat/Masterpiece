$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$shotTestSuite = "$outDir\snap_seeds_filter_test_results.png"
$shotSeedsPage = "$outDir\snap_seeds_page_updated.png"

# 1. Run automated test suite
$args1 = @(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1500,1100",
    "--hide-scrollbars",
    "--screenshot=$shotTestSuite",
    "http://127.0.0.1:5501/scratch/test_seeds_filtering.html"
)
Start-Process -FilePath $edgePath -ArgumentList $args1 -Wait
Start-Sleep -Seconds 2

# 2. Capture direct seeds.html storefront page
$args2 = @(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1440,1200",
    "--hide-scrollbars",
    "--screenshot=$shotSeedsPage",
    "http://127.0.0.1:5501/seeds.html"
)
Start-Process -FilePath $edgePath -ArgumentList $args2 -Wait
Start-Sleep -Seconds 2

Write-Host "Captured both test screenshots!"
