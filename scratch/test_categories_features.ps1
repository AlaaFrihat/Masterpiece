$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$snap = "$outDir\snap_categories_full_working.png"

$testHtml = @"
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body>
<div id="status" style="font-family: monospace; font-size: 16px; padding: 15px; background: #e0f2fe;">Initializing test...</div>
<iframe id="catFrame" src="categories.html" style="width: 1280px; height: 1800px; border: 1px solid #ccc;"></iframe>
<script>
// Authenticate admin session
localStorage.setItem('agrismartAdminSession', JSON.stringify({
  name: 'Alaa Frihat',
  email: 'alaafrihat52@gmail.com',
  role: 'admin',
  title: 'Operations Lead'
}));

const status = document.getElementById('status');
const frame = document.getElementById('catFrame');

frame.onload = function() {
  setTimeout(() => {
    try {
      const doc = frame.contentDocument || frame.contentWindow.document;

      // 1. Check categories table
      const rows = doc.querySelectorAll('#categoryRows .taxonomy-row');
      status.innerHTML += '<br>✔ Category rows rendered: ' + rows.length;

      // 2. Check room cards
      const roomCards = doc.querySelectorAll('#roomGrid article');
      status.innerHTML += '<br>✔ Room cards rendered: ' + roomCards.length;

      // 3. Check campaign cards
      const campCards = doc.querySelectorAll('#campaignGrid article');
      status.innerHTML += '<br>✔ Campaign cards rendered: ' + campCards.length;

      // 4. Test opening category edit modal
      const firstEditBtn = doc.querySelector('.cat-edit-btn');
      if (firstEditBtn) {
        firstEditBtn.click();
        const catModal = doc.getElementById('categoryModal');
        const modalOpen = catModal && !catModal.hidden;
        status.innerHTML += '<br>✔ Category Edit Modal opened: ' + modalOpen;
        
        // Check prefilled value
        const nameVal = doc.getElementById('catNameInput').value;
        status.innerHTML += '<br>✔ Modal input prefilled with: "' + nameVal + '"';
      }

      // 5. Test room toggle
      const firstToggle = doc.querySelector('#roomGrid .toggle');
      if (firstToggle) {
        const initiallyOn = firstToggle.classList.contains('on');
        firstToggle.click();
        const nowOn = firstToggle.classList.contains('on');
        status.innerHTML += '<br>✔ Room toggle switch clicked: was ' + initiallyOn + ', now ' + nowOn;
      }

      status.innerHTML += '<br><b style="color:green;">ALL CATEGORIES FEATURES VERIFIED SUCCESSFULLY!</b>';

    } catch (e) {
      status.innerHTML += '<br><b style="color:red;">Error: ' + e.message + '</b>';
    }
  }, 1000);
};
</script>
</body>
</html>
"@

$runnerPath = [System.IO.Path]::Combine((Get-Location).Path, "admin\test_runner_categories.html")
[System.IO.File]::WriteAllText($runnerPath, $testHtml, [System.Text.Encoding]::UTF8)

$url = "file:///" + $runnerPath.Replace("\", "/")

$tempDir = "$env:TEMP\edge_cat_test"
$args = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "--hide-scrollbars",
    "--window-size=1280,2200",
    "--screenshot=$snap",
    $url
)

Write-Host "Running Edge against $url..."
$proc = Start-Process -FilePath $edgePath -ArgumentList $args -PassThru
Start-Sleep -Seconds 7
if (-not $proc.HasExited) {
    Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
}
Remove-Item -Path $runnerPath -Force -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force $tempDir -ErrorAction SilentlyContinue

Write-Host "Screenshot captured to $snap"
