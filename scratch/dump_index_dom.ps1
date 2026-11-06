$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$url = "file:///" + (Resolve-Path "index.html").Path.Replace("\", "/")
$out = Start-Process -FilePath $edgePath -ArgumentList @("--headless=new", "--disable-gpu", "--dump-dom", $url) -NoNewWindow -Wait -RedirectStandardOutput "scratch/dom_out.txt"
$dom = [System.IO.File]::ReadAllText("scratch/dom_out.txt")
$matches = [System.Text.RegularExpressions.Regex]::Matches($dom, '<a[^>]+id=["'']loginPageButton["''][^>]*>([\s\S]*?)<\/a>')
foreach ($m in $matches) {
    Write-Host "Found loginPageButton HTML:"
    Write-Host $m.Value
}
