$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) {
  $edge = "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
}

$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$tempDir = "$env:TEMP\edge_discount_flow"

if (Test-Path $tempDir) {
  Remove-Item -Recurse -Force $tempDir -ErrorAction SilentlyContinue
}

# 1. Init Profile Script
$initHtml = @"
<!DOCTYPE html><html><body><script>
localStorage.setItem('agrismartAdminSession', JSON.stringify({
  name: 'Sarah Alaa',
  email: 'admin@agrismart.com',
  role: 'admin',
  title: 'Operations Lead'
}));
localStorage.setItem('agrismartLanguage', 'en');
localStorage.removeItem('agrismartDiscounts');
localStorage.removeItem('agrismartAdminPlants');
document.body.innerText = 'INITIALIZED';
</script></body></html>
"@
$initPath = "c:\Users\user\Desktop\Masterpiece\scratch\init_profile.html"
[System.IO.File]::WriteAllText($initPath, $initHtml, [System.Text.Encoding]::UTF8)

Write-Host "1. Initializing profile..."
$pInit = Start-Process -FilePath $edge -ArgumentList @("--headless=new", "--disable-gpu", "--user-data-dir=$tempDir", "http://127.0.0.1:5501/scratch/init_profile.html") -PassThru
Start-Sleep -Seconds 2
if (-not $pInit.HasExited) { Stop-Process -Id $pInit.Id -Force }

# 2. Capture Discount Modal Open
Write-Host "2. Capturing discount modal..."
$shotModal = "$outDir\snap_admin_discount_modal.png"
$pModal = Start-Process -FilePath $edge -ArgumentList @("--headless=new", "--disable-gpu", "--user-data-dir=$tempDir", "--window-size=1280,950", "--screenshot=$shotModal", "http://127.0.0.1:5501/admin/inventory.html?open_discount=1") -PassThru
Start-Sleep -Seconds 3
if (-not $pModal.HasExited) { Stop-Process -Id $pModal.Id -Force }

# 3. Apply 20% Discount
Write-Host "3. Applying 20% discount and capturing admin table..."
$shotApplied = "$outDir\snap_admin_discount_applied.png"
$pApply = Start-Process -FilePath $edge -ArgumentList @("--headless=new", "--disable-gpu", "--user-data-dir=$tempDir", "--window-size=1280,950", "--screenshot=$shotApplied", "http://127.0.0.1:5501/admin/inventory.html?apply_discount_20=1") -PassThru
Start-Sleep -Seconds 3
if (-not $pApply.HasExited) { Stop-Process -Id $pApply.Id -Force }

# 4. Capture Storefront shop.html
Write-Host "4. Capturing shop.html storefront reflection..."
$shotShop = "$outDir\snap_shop_discount_applied.png"
$pShop = Start-Process -FilePath $edge -ArgumentList @("--headless=new", "--disable-gpu", "--user-data-dir=$tempDir", "--window-size=1280,950", "--screenshot=$shotShop", "http://127.0.0.1:5501/shop.html") -PassThru
Start-Sleep -Seconds 3
if (-not $pShop.HasExited) { Stop-Process -Id $pShop.Id -Force }

# 5. Populate cart with discounted item & Capture Cart Page
Write-Host "5. Capturing cart page with discounted botanical..."
$initCartHtml = @"
<!DOCTYPE html><html><body><script>
localStorage.setItem('agrismartSession', JSON.stringify({
  email: 'demo@agrismart.com',
  name: 'Demo User',
  accountType: 'personal'
}));
localStorage.setItem('agrismartLanguage', 'en');
var testCart = {
  'shop_0': {
    name: 'Fiddle Leaf Fig',
    price: 23.19,
    oldPrice: 28.99,
    discount: '20%',
    qty: 1,
    stock: 48,
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA_L4cTO3ar9Qc7G98PzFmzbuGdY6qTgulnq3k7CDjmFsmgD_DaJIe6dNINqe8vDZ-G0qfc0pJdxNny4bkz0E4HaF7lk5yIdZQs9NojIEQ9swpJF6dzpp5ctCQmpO6CkByYxiThWF_1BBnXFAtayAh4RS9y5v5QF3pJkrZ7uZSHmm_nBUUrGUT96GCSh58kqHau4NJZlxoiZrCkQHvh28Kas-_XPbfJLAiglezWvBU'
  }
};
localStorage.setItem('agrismartCart', JSON.stringify(testCart));
localStorage.setItem('agrismartCart:demo%40agrismart.com', JSON.stringify(testCart));
document.body.innerText = 'CART_INITIALIZED';
</script></body></html>
"@
$initCartPath = "c:\Users\user\Desktop\Masterpiece\scratch\init_cart.html"
[System.IO.File]::WriteAllText($initCartPath, $initCartHtml, [System.Text.Encoding]::UTF8)

$pCartInit = Start-Process -FilePath $edge -ArgumentList @("--headless=new", "--disable-gpu", "--user-data-dir=$tempDir", "http://127.0.0.1:5501/scratch/init_cart.html") -PassThru
Start-Sleep -Seconds 2
if (-not $pCartInit.HasExited) { Stop-Process -Id $pCartInit.Id -Force }

$shotCart = "$outDir\snap_cart_discount_applied.png"
$pCart = Start-Process -FilePath $edge -ArgumentList @("--headless=new", "--disable-gpu", "--user-data-dir=$tempDir", "--window-size=1280,950", "--screenshot=$shotCart", "http://127.0.0.1:5501/customer/cart.html") -PassThru
Start-Sleep -Seconds 3
if (-not $pCart.HasExited) { Stop-Process -Id $pCart.Id -Force }

# 6. Capture Arabic Discount Modal
Write-Host "6. Capturing Arabic discount modal..."
$initArHtml = @"
<!DOCTYPE html><html><body><script>
localStorage.setItem('agrismartLanguage', 'ar');
document.body.innerText = 'AR_SET';
</script></body></html>
"@
$initArPath = "c:\Users\user\Desktop\Masterpiece\scratch\init_ar.html"
[System.IO.File]::WriteAllText($initArPath, $initArHtml, [System.Text.Encoding]::UTF8)

$pArInit = Start-Process -FilePath $edge -ArgumentList @("--headless=new", "--disable-gpu", "--user-data-dir=$tempDir", "http://127.0.0.1:5501/scratch/init_ar.html") -PassThru
Start-Sleep -Seconds 2
if (-not $pArInit.HasExited) { Stop-Process -Id $pArInit.Id -Force }

$shotArModal = "$outDir\snap_admin_discount_modal_ar.png"
$pArModal = Start-Process -FilePath $edge -ArgumentList @("--headless=new", "--disable-gpu", "--user-data-dir=$tempDir", "--window-size=1280,950", "--screenshot=$shotArModal", "http://127.0.0.1:5501/admin/inventory.html?open_discount=1") -PassThru
Start-Sleep -Seconds 3
if (-not $pArModal.HasExited) { Stop-Process -Id $pArModal.Id -Force }

Write-Host "All flow captures completed successfully!"
