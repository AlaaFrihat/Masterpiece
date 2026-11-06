$storefrontFiles = @(
    "index.html",
    "shop.html",
    "product.html",
    "seeds.html",
    "pots-accessories.html",
    "stores.html",
    "store.html",
    "nearby-stores.html",
    "about.html",
    "contact.html",
    "ai-assistant.html"
)

$report = @()
$pattern = 'href=["''](admin-[^"'']+|merchant-[^"'']+|cart\.html|checkout\.html|payment\.html|order-[^"'']+|track-order\.html|my-account\.html|login\.html|register\.html)(\?[^"'']*)?(#[^"'']*)?["'']'

foreach ($f in $storefrontFiles) {
    if (Test-Path $f) {
        $c = [System.IO.File]::ReadAllText($f)
        $matches = [System.Text.RegularExpressions.Regex]::Matches($c, $pattern)
        foreach ($m in $matches) {
            $report += [PSCustomObject]@{
                File = $f
                Match = $m.Value
                Target = $m.Groups[1].Value
            }
        }
    }
}

Write-Host "Total storefront references found: $($report.Count)"
$report | Group-Object Target | Select-Object Name, Count | Format-Table -AutoSize
