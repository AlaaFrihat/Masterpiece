$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$shot = "$outDir\snap_admin_tickets_live_verification.png"

$args = @(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1600,1050",
    "--hide-scrollbars",
    "--screenshot=$shot",
    "http://127.0.0.1:5501/scratch/test_live_tickets.html"
)

# Wait 3 seconds inside by launching and sleeping then taking screenshot
Start-Process -FilePath $edgePath -ArgumentList $args -Wait
Start-Sleep -Seconds 2

if (Test-Path $shot) {
    Write-Host "Snapshot captured successfully: $shot"
} else {
    Write-Host "Snapshot failed to save"
}
