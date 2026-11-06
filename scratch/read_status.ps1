$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$runnerPath = [System.IO.Path]::Combine((Get-Location).Path, "scratch/test_login_flow.html")
$url = "file:///" + $runnerPath.Replace("\", "/")

# Let's read the DOM of runner after running
$args = @(
    "--headless=new",
    "--disable-gpu",
    "--dump-dom",
    $url
)
$dom = Start-Process -FilePath $edgePath -ArgumentList $args -NoNewWindow -Wait -RedirectStandardOutput "scratch/runner_dom.txt"
$text = [System.IO.File]::ReadAllText("scratch/runner_dom.txt")
$matches = [System.Text.RegularExpressions.Regex]::Matches($text, '<div id="status"[^>]*>([\s\S]*?)<\/div>')
foreach ($m in $matches) {
    Write-Host "Status output: " $m.Groups[1].Value
}
