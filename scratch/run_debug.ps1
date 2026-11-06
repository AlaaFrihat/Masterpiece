$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$shot = "$outDir\snap_debug_output.png"

$args = @(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1200,1000",
    "--screenshot=$shot",
    "http://127.0.0.1:5501/scratch/debug_filter.html"
)
Start-Process -FilePath $edgePath -ArgumentList $args -Wait
Start-Sleep -Seconds 2

Write-Host "Captured debug output!"
