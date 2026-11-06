$files = @(
  'css/admin-inventory.css',
  'js/admin-inventory.js',
  'js/shop.js',
  'js/script.js',
  'js/product.js',
  'js/cart-page.js',
  'js/cart.js',
  'admin/inventory.html'
)

foreach ($f in $files) {
  if (Test-Path $f) {
    $content = [System.IO.File]::ReadAllText((Resolve-Path $f), [System.Text.Encoding]::UTF8)
    $content = $content.Replace("`r`n", "`n")
    [System.IO.File]::WriteAllText((Resolve-Path $f), $content, [System.Text.Encoding]::UTF8)
    Write-Output "Normalized $f"
  }
}
