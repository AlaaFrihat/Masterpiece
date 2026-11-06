$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\0878d488-4080-4ef2-9255-8912e5983c80"

$file = "admin/nurseries.html"
$url = "file:///" + (Resolve-Path $file).Path.Replace("\", "/")
$tempFile = [System.IO.Path]::GetTempFileName() + ".html"
$initHtml = @"
<!DOCTYPE html>
<html>
<head>
<script>
localStorage.setItem('agrismartAdminSession', JSON.stringify({name:'Sarah Alaa',email:'admin@agrismart.com',role:'admin',title:'Operations Lead'}));
localStorage.setItem('agrismartTheme', 'dark');
localStorage.setItem('theme', 'dark');
localStorage.setItem('agrismartLanguage', 'ar');
localStorage.setItem('agrismartAdminLang', 'ar');
location.replace('$url');
</script>
</head>
<body></body>
</html>
"@
[System.IO.File]::WriteAllText($tempFile, $initHtml, [System.Text.Encoding]::UTF8)
$tempUrl = "file:///" + $tempFile.Replace("\", "/")

$args = @(
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=1366,1200",
    "--screenshot=$outDir\check_nurseries_final_ar.png",
    $tempUrl
)

Start-Process -FilePath $edgePath -ArgumentList $args -Wait
Start-Sleep -Seconds 1
if (Test-Path $tempFile) { Remove-Item $tempFile -Force }

Write-Host "Final verified screenshot captured!"
