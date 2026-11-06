try {
  $resp = Invoke-WebRequest -Uri 'http://127.0.0.1:5501/admin/inventory.html' -UseBasicParsing -TimeoutSec 3
  Write-Output "Server is UP: $($resp.StatusCode)"
} catch {
  Write-Output "Server NOT up: $($_.Exception.Message)"
}
