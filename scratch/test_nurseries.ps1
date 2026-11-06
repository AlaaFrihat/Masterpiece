$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\0878d488-4080-4ef2-9255-8912e5983c80"

function Take-NurseriesSnap($outName, $theme = "dark", $lang = "ar") {
    $file = "admin/nurseries.html"
    $url = "file:///" + (Resolve-Path $file).Path.Replace("\", "/")
    $tempFile = [System.IO.Path]::GetTempFileName() + ".html"
    $initHtml = @"
<!DOCTYPE html>
<html>
<head>
<script>
localStorage.setItem('agrismartAdminSession', JSON.stringify({name:'Sarah Alaa',email:'admin@agrismart.com',role:'admin',title:'Operations Lead'}));
localStorage.setItem('agrismartTheme', '$theme');
localStorage.setItem('theme', '$theme');
localStorage.setItem('agrismartLanguage', '$lang');
localStorage.setItem('agrismartAdminLang', '$lang');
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
        "--screenshot=$outDir\$outName",
        $tempUrl
    )

    Start-Process -FilePath $edgePath -ArgumentList $args -Wait
    Start-Sleep -Seconds 1
    if (Test-Path $tempFile) { Remove-Item $tempFile -Force }
}

Take-NurseriesSnap "check_nurseries_dark_ar.png" "dark" "ar"
Take-NurseriesSnap "check_nurseries_dark_en.png" "dark" "en"
Take-NurseriesSnap "check_nurseries_light_ar.png" "light" "ar"

Write-Host "Nurseries snapshots captured!"
