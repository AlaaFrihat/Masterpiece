$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$shotFlowers = "$outDir\snap_seeds_flowers_filtered.png"
$shotFruits = "$outDir\snap_seeds_fruits_filtered.png"
$shotArabic = "$outDir\snap_seeds_arabic_view.png"

# 1. Flowers filter runner
$runnerFlowers = @"
<!DOCTYPE html>
<html>
<body style="margin:0">
  <iframe id="f" src="../seeds.html" style="width:1440px; height:1200px; border:none;"></iframe>
  <script>
    const f = document.getElementById('f');
    f.onload = () => {
      setTimeout(() => {
        const doc = f.contentDocument || f.contentWindow.document;
        const cb = doc.querySelector('.category-filter[value="flowers"]');
        if (cb) cb.click();
      }, 600);
    };
  </script>
</body>
</html>
"@
$p1 = [System.IO.Path]::Combine((Get-Location).Path, "scratch\run_flowers_filter.html")
[System.IO.File]::WriteAllText($p1, $runnerFlowers, [System.Text.Encoding]::UTF8)

$args1 = @(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1440,1200",
    "--hide-scrollbars",
    "--screenshot=$shotFlowers",
    "http://127.0.0.1:5501/scratch/run_flowers_filter.html"
)
Start-Process -FilePath $edgePath -ArgumentList $args1 -Wait
Start-Sleep -Seconds 2

# 2. Fruits filter runner
$runnerFruits = @"
<!DOCTYPE html>
<html>
<body style="margin:0">
  <iframe id="f" src="../seeds.html" style="width:1440px; height:1200px; border:none;"></iframe>
  <script>
    const f = document.getElementById('f');
    f.onload = () => {
      setTimeout(() => {
        const doc = f.contentDocument || f.contentWindow.document;
        const cb = doc.querySelector('.category-filter[value="fruits"]');
        if (cb) cb.click();
      }, 600);
    };
  </script>
</body>
</html>
"@
$p2 = [System.IO.Path]::Combine((Get-Location).Path, "scratch\run_fruits_filter.html")
[System.IO.File]::WriteAllText($p2, $runnerFruits, [System.Text.Encoding]::UTF8)

$args2 = @(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1440,1200",
    "--hide-scrollbars",
    "--screenshot=$shotFruits",
    "http://127.0.0.1:5501/scratch/run_fruits_filter.html"
)
Start-Process -FilePath $edgePath -ArgumentList $args2 -Wait
Start-Sleep -Seconds 2

# 3. Arabic language view
$runnerAr = @"
<!DOCTYPE html>
<html>
<body style="margin:0">
  <script>
    localStorage.setItem('agrismartLanguage', 'ar');
    location.href = '../seeds.html';
  </script>
</body>
</html>
"@
$p3 = [System.IO.Path]::Combine((Get-Location).Path, "scratch\run_ar_seeds.html")
[System.IO.File]::WriteAllText($p3, $runnerAr, [System.Text.Encoding]::UTF8)

$args3 = @(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1440,1200",
    "--hide-scrollbars",
    "--screenshot=$shotArabic",
    "http://127.0.0.1:5501/scratch/run_ar_seeds.html"
)
Start-Process -FilePath $edgePath -ArgumentList $args3 -Wait
Start-Sleep -Seconds 2

Write-Host "Captured Flowers, Fruits, and Arabic screenshots!"
