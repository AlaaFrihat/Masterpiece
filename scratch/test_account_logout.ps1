$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"

$testRunner = @"
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body>
<div id="status" style="font-size:20px; font-family:sans-serif; padding:15px;">Initializing...</div>
<iframe id="testFrame" style="width:1100px; height:700px; border:1px solid #ddd;"></iframe>
<script>
// 1. Set active session for customer
localStorage.setItem('agrismartSession', JSON.stringify({
    name: 'Agrismart Demo',
    email: 'demo@agrismart.com',
    accountType: 'personal'
}));

const status = document.getElementById('status');
const frame = document.getElementById('testFrame');

// 2. Load customer/account.html
frame.src = "customer/account.html";

frame.onload = function() {
    setTimeout(() => {
        try {
            const frameDoc = frame.contentDocument;
            const logoutBtn = frameDoc.querySelector('[data-account-logout]');
            if (!logoutBtn) {
                status.innerHTML = '<span style="color:red">FAIL: [data-account-logout] button not found</span>';
                return;
            }

            status.innerHTML = 'Found Logout button. Simulating click...';

            // Override alert in frame so it doesn't block headless
            frame.contentWindow.alert = function() {};

            // Click logout
            logoutBtn.click();

            // Check after click
            setTimeout(() => {
                const afterUrl = frame.contentWindow.location.href;
                const sessionAfter = localStorage.getItem('agrismartSession');
                if (!sessionAfter && (afterUrl.includes('index.html') || afterUrl.includes('login.html'))) {
                    status.innerHTML = '<span style="color:green; font-weight:bold;">LOGOUT SUCCESS! Session cleared. Navigated to: ' + afterUrl + '</span>';
                } else {
                    status.innerHTML = '<span style="color:red;">FAILED: sessionAfter=' + sessionAfter + ', url=' + afterUrl + '</span>';
                }
            }, 1000);
        } catch(e) {
            status.innerHTML = '<span style="color:red">Error: ' + e.message + '</span>';
        }
    }, 500);
};
</script>
</body>
</html>
"@

$runnerPath = [System.IO.Path]::Combine((Get-Location).Path, "scratch/test_account_logout.html")
[System.IO.File]::WriteAllText($runnerPath, $testRunner, [System.Text.Encoding]::UTF8)

$url = "file:///" + $runnerPath.Replace("\", "/")
$snap = "$outDir\snap_test_account_logout.png"

$args = @(
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=1200,850",
    "--screenshot=$snap",
    $url
)

Start-Process -FilePath $edgePath -ArgumentList $args -Wait
Start-Sleep -Seconds 2

Write-Host "Snapshot captured to $snap"
