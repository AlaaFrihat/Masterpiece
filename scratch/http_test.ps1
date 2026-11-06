$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:8989/")
$listener.Start()

$html = @"
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body>
<iframe id="frame" src="http://localhost:8989/index.html"></iframe>
<script>
localStorage.removeItem('agrismartSession');
localStorage.removeItem('agrismartAdminSession');

const frame = document.getElementById('frame');
frame.onload = function() {
    setTimeout(() => {
        const doc = frame.contentDocument;
        const btn = doc.querySelector('[data-auth-control]');
        if (!btn) {
            fetch('http://localhost:8989/report?msg=BTN_NOT_FOUND');
            return;
        }
        const hrefBefore = btn.href;
        btn.click();
        setTimeout(() => {
            fetch('http://localhost:8989/report?href=' + encodeURIComponent(hrefBefore) + '&after=' + encodeURIComponent(frame.contentWindow.location.href));
        }, 1000);
    }, 500);
};
</script>
</body>
</html>
"@

[System.IO.File]::WriteAllText("scratch/test_runner_auto.html", $html, [System.Text.Encoding]::UTF8)

$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$url = "http://localhost:8989/scratch/test_runner_auto.html"

Start-Process -FilePath $edgePath -ArgumentList @("--headless=new", "--disable-gpu", $url)

# Wait for requests
$done = $false
while (-not $done) {
    $context = $listener.GetContext()
    $req = $context.Request
    $res = $context.Response
    
    $localPath = $req.Url.LocalPath.TrimStart('/')
    if ($localPath -eq "report") {
        Write-Host "REPORT RECEIVED: " $req.Url.Query
        $res.StatusCode = 200
        $buffer = [System.Text.Encoding]::UTF8.GetBytes("OK")
        $res.ContentLength64 = $buffer.Length
        $res.OutputStream.Write($buffer, 0, $buffer.Length)
        $res.Close()
        $done = $true
    }
    elseif (Test-Path $localPath) {
        $bytes = [System.IO.File]::ReadAllBytes($localPath)
        $res.StatusCode = 200
        $res.ContentLength64 = $bytes.Length
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
        $res.Close()
    }
    else {
        $res.StatusCode = 404
        $res.Close()
    }
}

$listener.Stop()
Write-Host "Test complete."
