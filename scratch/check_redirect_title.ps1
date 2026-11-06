$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$accountUrl = "file:///" + (Resolve-Path "customer/account.html").Path.Replace("\", "/")

# In headless Edge, open customer/account.html directly without session
$proc = Start-Process -FilePath $edgePath -ArgumentList @("--headless=new", "--disable-gpu", "--dump-dom", $accountUrl) -NoNewWindow -Wait -RedirectStandardOutput "scratch/dom_account.txt"
$text = [System.IO.File]::ReadAllText("scratch/dom_account.txt")
$matches = [System.Text.RegularExpressions.Regex]::Matches($text, '<title>(.*?)<\/title>')
foreach ($m in $matches) {
    Write-Host "Page Title: " $m.Groups[1].Value
}
