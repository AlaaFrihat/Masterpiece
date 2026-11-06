$files = Get-ChildItem -Path . -Recurse -Filter *.html | Where-Object { 
    $_.FullName -notmatch '\\\.test_profile' -and 
    $_.FullName -notmatch '\\scratch' 
}
foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText($f.FullName)
    if ($c -match 'data-auth-control') {
        $rel = $f.FullName.Replace((Get-Location).Path + '\', '')
        Write-Host $rel
    }
}
