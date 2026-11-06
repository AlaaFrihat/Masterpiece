$allHtmlFiles = Get-ChildItem -Path . -Recurse -Filter *.html | Where-Object { 
    $_.FullName -notmatch '\\\.test_profile' -and 
    $_.FullName -notmatch '\\_root_legacy_backup'
}
$brokenAssets = @()

foreach ($f in $allHtmlFiles) {
    $dir = $f.DirectoryName
    $content = [System.IO.File]::ReadAllText($f.FullName)
    
    # CSS
    $matchesCss = [System.Text.RegularExpressions.Regex]::Matches($content, '<link[^>]+href=["'']([^"'']+\.css)(\?[^"'']*)?["'']')
    foreach ($m in $matchesCss) {
        $link = $m.Groups[1].Value
        if (-not $link.StartsWith("http") -and -not $link.StartsWith("//")) {
            $targetPath = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($dir, $link))
            if (-not [System.IO.File]::Exists($targetPath)) {
                $brokenAssets += [PSCustomObject]@{ Source = $f.FullName.Replace((Get-Location).Path + "\", ""); Type = "CSS"; Path = $link }
            }
        }
    }

    # JS
    $matchesJs = [System.Text.RegularExpressions.Regex]::Matches($content, '<script[^>]+src=["'']([^"'']+\.js)(\?[^"'']*)?["'']')
    foreach ($m in $matchesJs) {
        $link = $m.Groups[1].Value
        if (-not $link.StartsWith("http") -and -not $link.StartsWith("//")) {
            $targetPath = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($dir, $link))
            if (-not [System.IO.File]::Exists($targetPath)) {
                $brokenAssets += [PSCustomObject]@{ Source = $f.FullName.Replace((Get-Location).Path + "\", ""); Type = "JS"; Path = $link }
            }
        }
    }
}

Write-Host "Total broken assets (CSS/JS): $($brokenAssets.Count)"
if ($brokenAssets.Count -gt 0) {
    $brokenAssets | Format-Table -AutoSize
}
