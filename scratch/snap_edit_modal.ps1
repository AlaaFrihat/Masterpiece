$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$snap = "$outDir\snap_categories_edit_modal.png"

$testHtml = @"
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body>
<iframe id="catFrame" src="categories.html" style="width: 1280px; height: 1200px; border: none;"></iframe>
<script>
localStorage.setItem('agrismartAdminSession', JSON.stringify({
  name: 'Alaa Frihat',
  email: 'alaafrihat52@gmail.com',
  role: 'admin',
  title: 'Operations Lead'
}));

const frame = document.getElementById('catFrame');
frame.onload = function() {
  setTimeout(() => {
    try {
      const doc = frame.contentDocument || frame.contentWindow.document;
      const editBtn = doc.querySelector('#categoryRows .cat-edit-btn');
      if (editBtn) {
        editBtn.click();
      }
    } catch(e) {}
  }, 1000);
};
</script>
</body>
</html>
"@

$runnerPath = [System.IO.Path]::Combine((Get-Location).Path, "admin\test_modal_snap.html")
[System.IO.File]::WriteAllText($runnerPath, $testHtml, [System.Text.Encoding]::UTF8)

$url = "file:///" + $runnerPath.Replace("\", "/")
$tempDir = "$env:TEMP\edge_modal_snap"

$pArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "--hide-scrollbars",
    "--window-size=1280,1200",
    "--screenshot=$snap",
    $url
)

$proc = Start-Process -FilePath $edge -ArgumentList $pArgs -PassThru
Start-Sleep -Seconds 5
if (-not $proc.HasExited) {
    Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
}
Remove-Item -Path $runnerPath -Force -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force $tempDir -ErrorAction SilentlyContinue

Write-Host "Snapshot: " (Test-Path $snap)
