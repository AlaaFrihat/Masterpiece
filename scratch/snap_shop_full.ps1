$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$tempDir = "$env:TEMP\edge_discount_flow"
$shot = "$outDir\snap_shop_discount_all_cards.png"
Start-Process -FilePath $edge -ArgumentList @("--headless=new", "--disable-gpu", "--user-data-dir=$tempDir", "--window-size=1280,1400", "--screenshot=$shot", "http://127.0.0.1:5501/shop.html") -Wait
Write-Host "Captured full shop page"
