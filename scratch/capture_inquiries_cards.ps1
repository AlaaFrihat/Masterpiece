$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$shotInquiriesCards = "$outDir\snap_admin_customers_inquiries_cards.png"

$scrollScript = @"
<!DOCTYPE html>
<html>
<body>
<script>
  localStorage.setItem('agrismartAdminSession', JSON.stringify({
    name: 'Alaa Frihat',
    email: 'alaafrihat52@gmail.com',
    role: 'admin',
    title: 'Botanical Operations Director'
  }));
  location.href = '../admin/customers.html';
</script>
</body>
</html>
"@
$scrPath = [System.IO.Path]::Combine((Get-Location).Path, "scratch\scroll_customers.html")
[System.IO.File]::WriteAllText($scrPath, $scrollScript, [System.Text.Encoding]::UTF8)

# Run Edge with a large window and custom script to scroll directly into the inquiry-list
$runner = @"
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0; background:#f0f2f5;">
  <iframe id="cFrame" src="../admin/customers.html" style="width:1440px; height:1800px; border:none;"></iframe>
  <script>
    const iframe = document.getElementById('cFrame');
    iframe.onload = () => {
      setTimeout(() => {
        try {
          const doc = iframe.contentDocument || iframe.contentWindow.document;
          const panel = doc.getElementById('inquiriesPanel');
          if (panel) {
            panel.scrollIntoView({ block: 'start' });
          }
        } catch (e) {}
      }, 500);
    };
  </script>
</body>
</html>
"@
$runnerPath = [System.IO.Path]::Combine((Get-Location).Path, "scratch\test_runner_customers_scroll.html")
[System.IO.File]::WriteAllText($runnerPath, $runner, [System.Text.Encoding]::UTF8)

$args = @(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1440,1400",
    "--hide-scrollbars",
    "--screenshot=$shotInquiriesCards",
    "http://127.0.0.1:5501/scratch/test_runner_customers_scroll.html"
)
Start-Process -FilePath $edgePath -ArgumentList $args -Wait
Start-Sleep -Seconds 2

Write-Host "Captured: $shotInquiriesCards"
