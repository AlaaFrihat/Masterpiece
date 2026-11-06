$files = Get-ChildItem -Path . -Filter *.html
$links = @()
$targetsRegex = 'href=["''](admin-[^"'']+|merchant-[^"'']+|cart\.html|checkout\.html|payment\.html|order-[^"'']+|track-order\.html|my-account\.html|login\.html|register\.html)(\?[^"'']*)?(#[^"'']*)?["'']'

foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText($f.FullName)
    $m = [System.Text.RegularExpressions.Regex]::Matches($c, $targetsRegex)
    foreach ($match in $m) {
        $links += [PSCustomObject]@{ File = $f.Name; Target = $match.Groups[1].Value }
    }
}

Write-Host "Total references to root role/checkout files: $($links.Count)"
$links | Group-Object Target | Select-Object Name, Count | Sort-Object Count -Descending | Format-Table -AutoSize
