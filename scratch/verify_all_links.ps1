$allHtmlFiles = Get-ChildItem -Path . -Recurse -Filter *.html | Where-Object { 
    $_.FullName -notmatch '\\\.test_profile' -and 
    $_.FullName -notmatch '\\_root_legacy_backup'
}
$broken = @()

foreach ($f in $allHtmlFiles) {
    $dir = $f.DirectoryName
    $content = [System.IO.File]::ReadAllText($f.FullName)
    $pattern = 'href=["'']([^"'']+\.html)(\?[^"'']*)?(#[^"'']*)?["'']'
    $matches = [System.Text.RegularExpressions.Regex]::Matches($content, $pattern)
    foreach ($m in $matches) {
        $link = $m.Groups[1].Value
        if (-not $link.StartsWith("http") -and -not $link.StartsWith("//")) {
            $targetPath = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($dir, $link))
            if (-not [System.IO.File]::Exists($targetPath)) {
                $broken += [PSCustomObject]@{
                    Source = $f.FullName.Replace((Get-Location).Path + "\", "")
                    Link = $link
                    ResolvedPath = $targetPath
                }
            }
        }
    }
}

Write-Host "Scanned $($allHtmlFiles.Count) HTML files."
Write-Host "Total broken links: $($broken.Count)"
if ($broken.Count -gt 0) {
    $broken | Format-Table -AutoSize
}
