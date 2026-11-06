$testScript = @"
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body>
<iframe id="f" src="index.html"></iframe>
<script>
localStorage.removeItem('agrismartSession');
const frame = document.getElementById('f');
frame.onload = () => {
    const doc = frame.contentDocument;
    const btn = doc.getElementById('loginPageButton');
    const href = btn ? btn.href : 'NOT FOUND';
    const tag = btn ? btn.tagName : 'NONE';
    const inner = btn ? btn.innerHTML : '';
    document.title = 'RESULT: ' + href;
};
</script>
</body>
</html>
"@
$p = [System.IO.Path]::Combine((Get-Location).Path, "scratch/check_button_href.html")
[System.IO.File]::WriteAllText($p, $testScript, [System.Text.Encoding]::UTF8)

# Check with Edge dump-dom
$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$url = "file:///" + $p.Replace("\", "/")
$args = @("--headless=new", "--disable-gpu", "--dump-dom", $url)
$output = & $edgePath $args
Write-Host "DOM Output:"
$output | Select-String -Pattern "RESULT:"
