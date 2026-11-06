$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$out = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e\snap_admin_inquiries_panel.png"
$url = "file:///c:/Users/user/Desktop/Masterpiece/admin/test_inquiries_view.html"

$pArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=1280,2400",
    "--screenshot=$out",
    $url
)

Start-Process -FilePath $edge -ArgumentList $pArgs -Wait
Start-Sleep -Seconds 2
Write-Host "Exists:" (Test-Path $out)
