$path = "c:\Users\user\Desktop\Masterpiece\seeds.html"
$c = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)

# Map product names to their exact prices
$priceMap = @{
    "Damask Rose Seeds" = '$4.50'
    "Royal Black Iris Seeds" = '$4.75'
    "Golden Chamomile Seeds" = '$3.25'
    "Royal Petunia Mix Seeds" = '$3.50'
    "Sweet Bell Pepper Seeds" = '$3.25'
    "Crisp Garden Cucumber Seeds" = '$2.95'
    "Black Beauty Eggplant Seeds" = '$3.50'
    "Tender Baby Zucchini Seeds" = '$3.00'
    "Wild Mountain Thyme Seeds" = '$3.25'
    "Mediterranean Rosemary Seeds" = '$3.50'
    "Mountain Medicinal Sage Seeds" = '$2.95'
    "Italian Flat-Leaf Parsley Seeds" = '$2.50'
    "Sweet Cantaloupe Melon Seeds" = '$3.95'
    "Crimson Sweet Watermelon Seeds" = '$3.75'
    "Golden Cape Gooseberry Seeds" = '$4.25'
    "Tropical Passion Fruit Seeds" = '$4.75'
}

foreach ($item in $priceMap.GetEnumerator()) {
    $name = $item.Key
    $price = $item.Value
    # Replace price block for that specific product
    # Pattern: <h3>$name</h3>\s*<div class="product-price"><span>[^<]+</span></div>
    $pattern = '<h3>' + [regex]::Escape($name) + '</h3>\s*<div class="product-price"><span>[^<]+</span></div>'
    $replacement = '<h3>' + $name + '</h3>' + "`r`n                    " + '<div class="product-price"><span>' + $price + '</span></div>'
    $c = [regex]::Replace($c, $pattern, $replacement)
}

# Fix garbled wishlist button text or bullets if any
$c = $c.Replace('T', '♡')
$c = [regex]::Replace($c, 'A\s*·|A·|Â·', '·')

[System.IO.File]::WriteAllText($path, $c, [System.Text.Encoding]::UTF8)
Write-Host "Fixed all prices and symbols in seeds.html successfully!"
