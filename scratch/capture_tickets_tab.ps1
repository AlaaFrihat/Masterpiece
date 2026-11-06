$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$shotNurseries = "$outDir\snap_admin_nurseries_tickets_full.png"
$shotCustomers = "$outDir\snap_admin_customers_tickets_panel.png"

# Setup wrapper to ensure localStorage has admin session and sample tickets on 127.0.0.1:5501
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
    },
    {
      id: "TKT-2026-0812",
      subject: "CliQ Payout Settlement Verification",
      message: "Settlement of 145 JOD transferred successfully to RAWABI-PLANTS CliQ alias.",
      department: "CliQ Payouts & Finance",
      departmentAr: "أرباح كليك والتحويلات المالية",
      priority: "normal",
      status: "resolved",
      date: "Yesterday, 04:30 PM",
      dateAr: "أمس، 04:30 م",
      orderId: "#AG-M801",
      merchantName: "Rawabi Jerash Greenhouses",
      merchantNameAr: "مشتل روابي جرش"
    }
  ];
  localStorage.setItem('agrismartMerchantTickets', JSON.stringify(sampleTickets));
  location.href = '../admin/nurseries.html?tab=tickets';
</script>
</body>
</html>
"@

$prepPath = [System.IO.Path]::Combine((Get-Location).Path, "scratch\prep_and_go.html")
[System.IO.File]::WriteAllText($prepPath, $prepScript, [System.Text.Encoding]::UTF8)

# 1. Capture Nurseries Tickets Tab
$args1 = @(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1440,1100",
    "--hide-scrollbars",
    "--screenshot=$shotNurseries",
    "http://127.0.0.1:5501/scratch/prep_and_go.html"
)
Start-Process -FilePath $edgePath -ArgumentList $args1 -Wait
Start-Sleep -Seconds 2

# 2. Capture Customers Inquiries & Tickets Panel
$custScript = @"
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
  location.href = '../admin/customers.html#inquiriesPanel';
</script>
</body>
</html>
"@
$custPath = [System.IO.Path]::Combine((Get-Location).Path, "scratch\prep_customers.html")
[System.IO.File]::WriteAllText($custPath, $custScript, [System.Text.Encoding]::UTF8)

$args2 = @(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1440,1400",
    "--hide-scrollbars",
    "--screenshot=$shotCustomers",
    "http://127.0.0.1:5501/scratch/prep_customers.html"
)
Start-Process -FilePath $edgePath -ArgumentList $args2 -Wait
Start-Sleep -Seconds 2

Write-Host "Captured both screenshots!"
