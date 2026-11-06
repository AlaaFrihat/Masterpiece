$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$tempDir = "$env:TEMP\edge_agrismart_profile"

# 1. Create a setup HTML page that populates localStorage with:
# - Admin authenticated session
# - A submitted message from Alaa Frihat (matching user screenshot)
# - Another inquiry to demonstrate the list and filters
$setupHtml = @"
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body>
<script>
  // Admin Session
  localStorage.setItem('agrismartAdminSession', JSON.stringify({
    name: 'Alaa Frihat',
    email: 'alaafrihat52@gmail.com',
    role: 'admin',
    title: 'Operations Lead'
  }));

  // Contact Inquiries (including Alaa Frihat's inquiry from user request)
  const inquiries = [
    {
      id: "INQ-8821",
      name: "Alaa Frihat",
      firstName: "Alaa",
      lastName: "Frihat",
      email: "alaafrihat52@gmail.com",
      phone: "+962 6 555 0100",
      topic: "Order & Delivery",
      subject: "Order #AG-8821 Packaging & Dispatch Schedule",
      message: "Hello team, I would like to check on my Monstera order dispatch time and verify that hydration moss wrap is applied before courier pickup.",
      attachment: "order_receipt_8821.pdf",
      date: new Date().toISOString(),
      dateFormatted: "Just now",
      status: "new"
    },
    {
      id: "INQ-8762",
      name: "Rania Al-Majali",
      firstName: "Rania",
      lastName: "Al-Majali",
      email: "rania.majali@example.com",
      phone: "+962 7 9876 5432",
      topic: "Plant Health",
      subject: "Monstera lower leaf chlorosis inquiry",
      message: "Lower leaves showing slight yellowing after dry winter heating. Requesting botanical guidance on misting schedule.",
      attachment: "leaf_chlorosis.jpg",
      date: new Date(Date.now() - 3600000 * 5).toISOString(),
      dateFormatted: "5 hours ago",
      status: "replied"
    }
  ];
  localStorage.setItem('agrismart_contact_messages', JSON.stringify(inquiries));
  document.body.innerText = "STORAGE_INITIALIZED_OK";
</script>
</body>
</html>
"@

$setupPath = [System.IO.Path]::Combine((Get-Location).Path, "scratch\init_storage.html")
[System.IO.File]::WriteAllText($setupPath, $setupHtml, [System.Text.Encoding]::UTF8)

# Initialize the profile
$initArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "file:///" + $setupPath.Replace("\", "/")
)
Start-Process -FilePath $edgePath -ArgumentList $initArgs -Wait
Start-Sleep -Seconds 2

# Now capture screenshot of admin/customers.html
$adminShot = "$outDir\snap_admin_customers_inquiries.png"
$adminUrl = "file:///" + ([System.IO.Path]::Combine((Get-Location).Path, "admin\customers.html")).Replace("\", "/")
$adminArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "--hide-scrollbars",
    "--window-size=1280,1400",
    "--screenshot=$adminShot",
    $adminUrl
)
Start-Process -FilePath $edgePath -ArgumentList $adminArgs -Wait
Start-Sleep -Seconds 2

# Also capture contact.html
$contactShot = "$outDir\snap_contact_form.png"
$contactUrl = "file:///" + ([System.IO.Path]::Combine((Get-Location).Path, "contact.html")).Replace("\", "/")
$contactArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "--hide-scrollbars",
    "--window-size=1280,1200",
    "--screenshot=$contactShot",
    $contactUrl
)
Start-Process -FilePath $edgePath -ArgumentList $contactArgs -Wait
Start-Sleep -Seconds 2

Write-Host "Captured Admin to $adminShot and Contact to $contactShot"
