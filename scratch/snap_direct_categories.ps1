$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$snap = "$outDir\snap_direct_categories_page.png"
$url = "file:///c:/Users/user/Desktop/Masterpiece/admin/categories.html"
$tempDir = "$env:TEMP\edge_direct_cat"

# 1. Initialize profile with admin session
$initScript = @"
<!DOCTYPE html><html><body><script>
localStorage.setItem('agrismartAdminSession', JSON.stringify({
  name: 'Alaa Frihat',
  email: 'alaafrihat52@gmail.com',
  role: 'admin',
  title: 'Operations Lead'
}));
document.body.innerText = 'OK';
</script></body></html>
"@
$initPath = [System.IO.Path]::Combine((Get-Location).Path, "admin\init_direct.html")
[System.IO.File]::WriteAllText($initPath, $initScript, [System.Text.Encoding]::UTF8)

# Run init
$initArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "file:///" + $initPath.Replace("\", "/")
)
Start-Process -FilePath $edge -ArgumentList $initArgs -Wait
Start-Sleep -Seconds 1

# 2. Capture screenshot of categories.html
$pArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "--hide-scrollbars",
    "--window-size=1280,2400",
    "--screenshot=$snap",
    $url
)

$proc = Start-Process -FilePath $edge -ArgumentList $pArgs -PassThru
Start-Sleep -Seconds 4
if (-not $proc.HasExited) {
    Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
}
Remove-Item -Path $initPath -Force -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force $tempDir -ErrorAction SilentlyContinue

Write-Host "Snapshot: " (Test-Path $snap)
