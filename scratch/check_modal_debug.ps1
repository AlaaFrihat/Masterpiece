$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

$testHtml = @"
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body>
<iframe id="catFrame" src="categories.html" style="width: 1280px; height: 1200px;"></iframe>
<pre id="out"></pre>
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
      document.getElementById('out').textContent += 'Found editBtn: ' + !!editBtn + '\n';
      
      const modal = doc.getElementById('categoryModal');
      document.getElementById('out').textContent += 'Before click, modal hidden: ' + modal.hidden + ', display: ' + modal.style.display + '\n';

      editBtn.click();

      setTimeout(() => {
        document.getElementById('out').textContent += 'After click, modal hidden: ' + modal.hidden + ', display: ' + modal.style.display + '\n';
        document.getElementById('out').textContent += 'Computed display: ' + frame.contentWindow.getComputedStyle(modal).display + '\n';
        document.getElementById('out').textContent += 'Computed zIndex: ' + frame.contentWindow.getComputedStyle(modal).zIndex + '\n';
      }, 300);

    } catch(err) {
      document.getElementById('out').textContent += 'ERROR: ' + err.message + '\n';
    }
  }, 800);
};
</script>
</body>
</html>
"@

$runnerPath = [System.IO.Path]::Combine((Get-Location).Path, "admin\test_modal_debug.html")
[System.IO.File]::WriteAllText($runnerPath, $testHtml, [System.Text.Encoding]::UTF8)

$url = "file:///" + $runnerPath.Replace("\", "/")
$snap = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e\snap_modal_debug.png"
$tempDir = "$env:TEMP\edge_debug_snap"

$pArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "--screenshot=$snap",
    $url
)

$proc = Start-Process -FilePath $edge -ArgumentList $pArgs -PassThru
Start-Sleep -Seconds 4
if (-not $proc.HasExited) {
    Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
}
Remove-Item -Path $runnerPath -Force -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force $tempDir -ErrorAction SilentlyContinue
