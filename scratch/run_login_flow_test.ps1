$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"

# We create a small test runner HTML that opens index.html in an iframe, waits for renderControls to finish, reads the href, clicks it, and records the new URL
$runnerHtml = @"
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body>
<div id="status" style="font-size:20px; font-family:sans-serif; padding:10px;">Starting test...</div>
<iframe id="appFrame" src="index.html" style="width:1000px; height:600px; border:1px solid #ccc;"></iframe>
<script>
localStorage.removeItem('agrismartSession');
localStorage.removeItem('agrismartAdminSession');

const status = document.getElementById('status');
const frame = document.getElementById('appFrame');

frame.onload = function() {
    setTimeout(() => {
        try {
            const frameDoc = frame.contentDocument || frame.contentWindow.document;
            const loginBtn = frameDoc.querySelector('[data-auth-control]');
            if (!loginBtn) {
                status.innerHTML = '<span style="color:red">FAIL: data-auth-control not found</span>';
                return;
            }
            const href = loginBtn.href;
            const text = loginBtn.textContent.trim();
            status.innerHTML = 'Found Button: text="' + text + '", href="' + href + '". Clicking now...';

            // Simulate click
            loginBtn.click();

            // After click, monitor navigation
            let checks = 0;
            const timer = setInterval(() => {
                checks++;
                try {
                    const currentUrl = frame.contentWindow.location.href;
                    if (currentUrl.includes('auth/login.html') || currentUrl.includes('login.html')) {
                        clearInterval(timer);
                        status.innerHTML = '<span style="color:green; font-weight:bold;">SUCCESS! Navigated to: ' + currentUrl + '</span>';
                    }
                } catch(e) {
                    // cross origin or navigating
                }
                if (checks > 15) {
                    clearInterval(timer);
                    status.innerHTML += ' (Done checking)';
                }
            }, 300);

        } catch(err) {
            status.innerHTML = '<span style="color:red">Error: ' + err.message + '</span>';
        }
    }, 400);
};
</script>
</body>
</html>
"@

$runnerPath = [System.IO.Path]::Combine((Get-Location).Path, "scratch/test_login_flow.html")
[System.IO.File]::WriteAllText($runnerPath, $runnerHtml, [System.Text.Encoding]::UTF8)

$url = "file:///" + $runnerPath.Replace("\", "/")
$snapPath = "$outDir\snap_login_flow_result.png"

$args = @(
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=1200,800",
    "--screenshot=$snapPath",
    $url
)

Start-Process -FilePath $edgePath -ArgumentList $args -Wait
Start-Sleep -Seconds 2

Write-Host "Flow snapshot captured to $snapPath"
