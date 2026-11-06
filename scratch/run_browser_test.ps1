$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edgePath)) {
    $edgePath = "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
}

$job = Start-Job -ScriptBlock {
    $listener = New-Object System.Net.HttpListener
    $port = 8089
    $listener.Prefixes.Add("http://localhost:$port/")
    $listener.Start()
    $baseDir = "c:\Users\user\Desktop\Masterpiece"

    while ($listener.IsListening) {
        try {
            $context = $listener.GetContext()
            [System.Threading.ThreadPool]::QueueUserWorkItem({
                param($ctx, $dir)
                try {
                    $req = $ctx.Request
                    $res = $ctx.Response
                    
                    $localPath = $req.Url.LocalPath.TrimStart('/')
                    if ([string]::IsNullOrEmpty($localPath)) { $localPath = "index.html" }
                    
                    $fullPath = [System.IO.Path]::Combine($dir, $localPath.Replace('/', '\'))
                    
                    if ([System.IO.File]::Exists($fullPath)) {
                        $bytes = [System.IO.File]::ReadAllBytes($fullPath)
                        $ext = [System.IO.Path]::GetExtension($fullPath).ToLower()
                        $contentType = "text/plain"
                        switch ($ext) {
                            ".html" { $contentType = "text/html; charset=utf-8" }
                            ".js"   { $contentType = "application/javascript; charset=utf-8" }
                            ".css"  { $contentType = "text/css; charset=utf-8" }
                            ".svg"  { $contentType = "image/svg+xml" }
                            ".png"  { $contentType = "image/png" }
                            ".jpg"  { $contentType = "image/jpeg" }
                            ".json" { $contentType = "application/json" }
                        }
                        $res.ContentType = $contentType
                        $res.ContentLength64 = $bytes.Length
                        $res.OutputStream.Write($bytes, 0, $bytes.Length)
                    } else {
                        $res.StatusCode = 404
                        $notFound = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
                        $res.ContentLength64 = $notFound.Length
                        $res.OutputStream.Write($notFound, 0, $notFound.Length)
                    }
                    $res.Close()
                } catch {
                    try { $ctx.Response.Close() } catch {}
                }
            }, $context, $baseDir) | Out-Null
        } catch {
            break
        }
    }
}

Start-Sleep -Seconds 2

$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$testShot = "$outDir\snap_test_runner.png"
$contactShot = "$outDir\snap_contact_page.png"
$adminShot = "$outDir\snap_admin_customers_inquiries.png"

Write-Host "Running test runner in Edge..."
# We can run Edge with user data dir so it can complete async operations
$tempUserDir = "$env:TEMP\edge_test_profile_" + [System.Guid]::NewGuid().ToString()
& $edgePath --headless --disable-gpu --window-size=1280,1100 --user-data-dir=$tempUserDir --screenshot=$testShot "http://localhost:8089/scratch/test_runner.html"

Start-Sleep -Seconds 3

# Screenshot of contact page
& $edgePath --headless --disable-gpu --window-size=1280,1100 --user-data-dir=$tempUserDir --screenshot=$contactShot "http://localhost:8089/contact.html"

# Screenshot of admin customers page
& $edgePath --headless --disable-gpu --window-size=1280,1200 --user-data-dir=$tempUserDir --screenshot=$adminShot "http://localhost:8089/admin/customers.html"

# Stop background job
Stop-Job $job
Remove-Job $job
Remove-Item -Recurse -Force $tempUserDir -ErrorAction SilentlyContinue

Write-Host "Done!"
