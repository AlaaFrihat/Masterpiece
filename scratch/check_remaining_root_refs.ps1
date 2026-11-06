$rootDuplicates = @(
    "admin-analytics.html",
    "admin-categories.html",
    "admin-customers.html",
    "admin-dashboard-live.html",
    "admin-dashboard.html",
    "admin-inventory.html",
    "admin-login.html",
    "admin-nurseries.html",
    "admin-settings.html",
    "merchant-account.html",
    "merchant-analytics.html",
    "merchant-contact.html",
    "merchant-dashboard.html",
    "merchant-invoice.html",
    "merchant-orders.html",
    "merchant-profile.html",
    "merchant-store.html",
    "merchant-wallet.html",
    "my-account.html",
    "cart.html",
    "checkout.html",
    "payment.html",
    "order-complete.html",
    "order-tracking.html",
    "track-order.html",
    "login.html",
    "register.html"
)

$allHtmlFiles = Get-ChildItem -Path . -Recurse -Filter *.html | Where-Object { 
    $_.FullName -notmatch '\\\.test_profile' -and 
    $rootDuplicates -notcontains $_.Name 
}

$hits = @()

foreach ($f in $allHtmlFiles) {
    $dir = $f.DirectoryName
    $c = [System.IO.File]::ReadAllText($f.FullName)
    foreach ($dup in $rootDuplicates) {
        # Check if the file contains a link specifically to root $dup
        # e.g. href="$dup" when $f is in root, or href="../$dup" when $f is in subfolder
        $pattern1 = 'href=["'']' + [regex]::Escape($dup) + '(["''\?#])'
        $pattern2 = 'href=["'']\.\./' + [regex]::Escape($dup) + '(["''\?#])'
        
        if ($c -match $pattern1 -or $c -match $pattern2) {
            $hits += [PSCustomObject]@{
                Source = $f.FullName.Replace((Get-Location).Path + "\", "")
                ReferencedRootFile = $dup
            }
        }
    }
}

Write-Host "Remaining references to root duplicates in active files: $($hits.Count)"
if ($hits.Count -gt 0) {
    $hits | Format-Table -AutoSize
}
