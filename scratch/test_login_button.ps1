$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"

$testHtml = @"
<!DOCTYPE html>
<html>
<head>
<script>
// Clear session so user is logged out
localStorage.removeItem('agrismartSession');
localStorage.removeItem('agrismartAdminSession');

// Navigate to index.html
window.location.href = "index.html";
</script>
</head>
<body></body>
</html>
"@

$tempInit = [System.IO.Path]::Combine((Get-Location).Path, "test_click_init.html")
[System.IO.File]::WriteAllText($tempInit, $testHtml, [System.Text.Encoding]::UTF8)

# Now test opening index.html and clicking the button via an injected script
$clickTestScript = @"
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Click Test</title>
</head>
<body>
<iframe id="testFrame" src="index.html" style="width:1200px; height:800px;"></iframe>
<div id="result" style="font-size:24px; font-weight:bold; padding:20px;"></div>
<script>
localStorage.removeItem('agrismartSession');
localStorage.removeItem('agrismartAdminSession');

const frame = document.getElementById('testFrame');
frame.onload = function() {
    try {
        const frameDoc = frame.contentDocument || frame.contentWindow.document;
        const btn = frameDoc.getElementById('loginPageButton');
        if (!btn) {
            document.getElementById('result').textContent = "ERROR: loginPageButton not found in frame!";
            return;
        }
        const initialHref = btn.href;
        document.getElementById('result').textContent = "Initial btn.href = " + initialHref;

        // Click the button
        setTimeout(() => {
            btn.click();
            setTimeout(() => {
                const currentLoc = frame.contentWindow.location.href;
                document.getElementById('result').textContent = "After click, frame location = " + currentLoc;
            }, 800);
        }, 500);
    } catch(err) {
        document.getElementById('result').textContent = "CORS/FRAME ERROR: " + err.message;
    }
};
</script>
</body>
</html>
"@

$testFile = [System.IO.Path]::Combine((Get-Location).Path, "scratch/test_login_click.html")
[System.IO.File]::WriteAllText($testFile, $clickTestScript, [System.Text.Encoding]::UTF8)

$url = "file:///" + $testFile.Replace("\", "/")
$snapPath = "$outDir\snap_test_login_click.png"

$args = @(
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=1200,900",
    "--screenshot=$snapPath",
    $url
)

Start-Process -FilePath $edgePath -ArgumentList $args -Wait
Start-Sleep -Seconds 2

if (Test-Path $tempInit) { Remove-Item $tempInit -Force }
Write-Host "Snapshot captured to $snapPath"
