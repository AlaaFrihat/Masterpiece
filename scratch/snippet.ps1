Get-ChildItem admin-*.html | ForEach-Object {
    $c = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
    $idx = $c.IndexOf('data-section="categories"')
    if ($idx -ge 0) {
        $sub = $c.Substring($idx, [Math]::Min(220, $c.Length - $idx)).Replace("`r", "").Replace("`n", "\n")
        Write-Host "$($_.Name) -> $sub"
    }
}
