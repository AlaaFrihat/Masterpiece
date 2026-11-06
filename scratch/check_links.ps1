$files = Get-ChildItem -Path . -Filter *.html
$missing = @()
foreach ($f in $files) {
    $content = [System.IO.File]::ReadAllText($f.FullName)
    $pattern = 'href=["'']([^"'']+\.html)(\?[^"'']*)?(#[^"'']*)?["'']'
    $matches = [System.Text.RegularExpressions.Regex]::Matches($content, $pattern)
    foreach ($m in $matches) {
        $link = $m.Groups[1].Value
        if (-not $link.StartsWith("http") -and -not (Test-Path $link)) {
            $missing += [PSCustomObject]@{ Source = $f.Name; Target = $link }
        }
    }
}
Write-Host "Missing links count: $($missing.Count)"
$missing | Format-Table -AutoSize
