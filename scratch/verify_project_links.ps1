$files = Get-ChildItem -Recurse -Filter *.html | Where-Object { $_.FullName -notmatch 'scratch|\.git' }
$broken = 0
foreach ($f in $files) {
    $content = Get-Content $f.FullName -Raw
    $matches = [regex]::Matches($content, 'href=["'']([^"'']+)["'']')
    foreach ($m in $matches) {
        $link = $m.Groups[1].Value.Split('#')[0].Split('?')[0]
        if ([string]::IsNullOrWhiteSpace($link) -or $link -match '^(https?:|mailto:|tel:|javascript:)') { continue }
        $target = [System.IO.Path]::Combine($f.DirectoryName, $link.Replace('/', '\'))
        if (-not (Test-Path $target)) {
            Write-Host "Broken link in $($f.FullName): $link"
            $broken++
        }
    }
}
Write-Host "Total broken links: $broken"
