# Agrismart Custom Discount End-to-End Verification Test Script
$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edgePath)) {
  $edgePath = "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
}

Write-Output "Using Edge: $edgePath"
$artifactsDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"

# 1. Run Headless Edge on test_custom_discount.html
$testUrl = "http://127.0.0.1:5501/scratch/test_custom_discount.html"
$outSnapTest = Join-Path $artifactsDir "snap_custom_discount_test_results.png"
Write-Output "Running automated test suite..."
$proc = Start-Process -FilePath $edgePath -ArgumentList "--headless=new", "--disable-gpu", "--window-size=1280,1100", "--screenshot=$outSnapTest", "$testUrl" -PassThru
Start-Sleep -Seconds 12
if (-not $proc.HasExited) { Stop-Process -Id $proc.Id -Force }

# 2. Take screenshot of Admin Inventory with Modal Open
$adminUrl = "http://127.0.0.1:5501/admin/inventory.html"
$outSnapAdmin = Join-Path $artifactsDir "snap_admin_discount_applied.png"
$proc2 = Start-Process -FilePath $edgePath -ArgumentList "--headless=new", "--disable-gpu", "--window-size=1280,900", "--screenshot=$outSnapAdmin", "$adminUrl" -PassThru
Start-Sleep -Seconds 4
if (-not $proc2.HasExited) { Stop-Process -Id $proc2.Id -Force }

# 3. Take screenshot of Shop Page showing the discounted botanical specimens
$shopUrl = "http://127.0.0.1:5501/shop.html"
$outSnapShop = Join-Path $artifactsDir "snap_shop_discount_applied.png"
$proc3 = Start-Process -FilePath $edgePath -ArgumentList "--headless=new", "--disable-gpu", "--window-size=1280,950", "--screenshot=$outSnapShop", "$shopUrl" -PassThru
Start-Sleep -Seconds 4
if (-not $proc3.HasExited) { Stop-Process -Id $proc3.Id -Force }

# 4. Take screenshot of Shopping Cart showing discounted prices
$cartUrl = "http://127.0.0.1:5501/customer/cart.html"
$outSnapCart = Join-Path $artifactsDir "snap_cart_discount_applied.png"
$proc4 = Start-Process -FilePath $edgePath -ArgumentList "--headless=new", "--disable-gpu", "--window-size=1280,950", "--screenshot=$outSnapCart", "$cartUrl" -PassThru
Start-Sleep -Seconds 4
if (-not $proc4.HasExited) { Stop-Process -Id $proc4.Id -Force }

Write-Output "Verification runs completed!"
