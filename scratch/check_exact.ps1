$files = @("admin-categories.html", "admin-dashboard-live.html", "admin-inventory.html", "admin-settings.html")
foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    $idx = $c.IndexOf('data-section="categories"')
    if ($idx -ge 0) {
        $sub = $c.Substring($idx, 90)
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($sub)
        Write-Host "$f => " + ($sub -replace "`r", "\r" -replace "`n", "\n")
    }
}
