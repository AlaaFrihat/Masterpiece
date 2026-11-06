$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$shotCust = "$outDir\snap_admin_customers_inquiries_full.png"

$prepScript = @"
<!DOCTYPE html>
<html>
<body>
<script>
  localStorage.setItem('agrismartAdminSession', JSON.stringify({
    name: 'Alaa Frihat',
    email: 'alaafrihat52@gmail.com',
    role: 'admin',
    title: 'Botanical Operations Director'
  }));

  const sampleTickets = [
    {
      id: "TKT-2026-3237",
      subject: "dsasd",
      message: "asds",
      department: "Courier & Driver Dispatch",
      departmentAr: "مندوبو التوصيل واستلام الشتلات",
      priority: "normal",
      status: "open",
      date: "Today, 03:31 PM",
      dateAr: "اليوم، 03:31 PM",
      merchantName: "Rawabi Jerash Greenhouses",
      merchantNameAr: "مشتل روابي جرش"
    },
    {
      id: "TKT-2026-8239",
      subject: "saasd",
      message: "dasdd",
      department: "Courier & Driver Dispatch",
      departmentAr: "مندوبو التوصيل واستلام الشتلات",
      priority: "normal",
      status: "open",
      date: "Today, 03:31 PM",
      dateAr: "اليوم، 03:31 PM",
      merchantName: "Rawabi Jerash Greenhouses",
      merchantNameAr: "مشتل روابي جرش"
    },
    {
      id: "TKT-2026-0849",
      subject: "Driver Crate Exchange at Greenhouse Gate",
      message: "Driver arrived without insulated horticultural carriers for delicate orchids. Requested dispatch support.",
      department: "Courier & Driver Dispatch",
      departmentAr: "مندوبو التوصيل واستلام الشتلات",
      priority: "high",
      status: "open",
      date: "Today, 10:15 AM",
      dateAr: "اليوم، 10:15 ص",
      orderId: "#AG-M804",
      merchantName: "Petra Heritage Wild Flora",
      merchantNameAr: "مشتل البتراء للنباتات البرية"
    }
  ];
  localStorage.setItem('agrismartMerchantTickets', JSON.stringify(sampleTickets));

  // Redirect to customers.html and filter to merchant tickets
  location.href = '../admin/customers.html';
</script>
</body>
</html>
"@

$prepPath = [System.IO.Path]::Combine((Get-Location).Path, "scratch\prep_customers_view.html")
[System.IO.File]::WriteAllText($prepPath, $prepScript, [System.Text.Encoding]::UTF8)

# Run Edge with full page screenshot or large height
$args = @(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1440,2400",
    "--hide-scrollbars",
    "--screenshot=$shotCust",
    "http://127.0.0.1:5501/scratch/prep_customers_view.html"
)
Start-Process -FilePath $edgePath -ArgumentList $args -Wait
Start-Sleep -Seconds 2

Write-Host "Captured Customers: $shotCust"
