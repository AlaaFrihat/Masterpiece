$path = "c:\Users\user\Desktop\Masterpiece\seeds.html"
$c = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)

# 1. Fix broken characters
$heart = [char]0x2661
$bullet = [char]0x00B7

$c = $c.Replace("â™¡", $heart.ToString())
$c = $c.Replace("Â·", $bullet.ToString())
$c = $c.Replace("A·", $bullet.ToString())

# 2. Fix prices by extracting data-price from each product-column
# Pattern: (class="col product-column"[\s\S]*?data-price="([^"]+)"[\s\S]*?<div class="product-price">)<span>[^<]*</span>
$regex = [regex]'(class="col product-column"[\s\S]*?data-price="([^"]+)"[\s\S]*?<div class="product-price">)<span>[^<]*</span>'
$evaluator = [System.Text.RegularExpressions.MatchEvaluator]{
    param($m)
    $prefix = $m.Groups[1].Value
    $price = $m.Groups[2].Value
    # Form: $prefix + '<span>$' + [decimal price formatted to 2 decimals] + '</span>'
    $num = [double]::Parse($price, [System.Globalization.CultureInfo]::InvariantCulture)
    $formatted = '$' + $num.ToString("0.00", [System.Globalization.CultureInfo]::InvariantCulture)
    return $prefix + '<span>' + $formatted + '</span>'
}

$c = $regex.Replace($c, $evaluator)

[System.IO.File]::WriteAllText($path, $c, [System.Text.Encoding]::UTF8)
Write-Host "Fixed encoding and all prices successfully!"
