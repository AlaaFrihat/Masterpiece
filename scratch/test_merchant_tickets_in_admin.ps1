$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"
$tempDir = "$env:TEMP\edge_tickets_test_profile"

if (Test-Path $tempDir) {
    Remove-Item -Recurse -Force $tempDir -ErrorAction SilentlyContinue
}

# 1. Create initialization page
$initHtml = @"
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
    title: 'Botanical Operations Lead'
  }));

  // Merchant tickets matching user's exact screenshot
  const tickets = [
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
  localStorage.setItem('agrismartMerchantTickets', JSON.stringify(tickets));

  // Customer contact message
  const inquiries = [
    {
      id: "INQ-8821",
      name: "Alaa Frihat",
      firstName: "Alaa",
      lastName: "Frihat",
      email: "alaafrihat52@gmail.com",
      phone: "+962 6 555 0100",
      topic: "Order & Delivery",
      subject: "Delivery status and packaging inquiry",
      message: "Hello team, I would like to inquire about express delivery times in Amman and confirm whether cold-pack hydration wraps are included with the Monstera order.",
      date: new Date().toISOString(),
      dateFormatted: "Today, 11:30 AM",
      status: "new"
    }
  ];
  localStorage.setItem('agrismart_contact_messages', JSON.stringify(inquiries));
  document.body.innerText = "INITIALIZED_SUCCESSFULLY";
</script>
</body>
</html>
"@

$initPath = [System.IO.Path]::Combine((Get-Location).Path, "scratch\init_tickets_test.html")
[System.IO.File]::WriteAllText($initPath, $initHtml, [System.Text.Encoding]::UTF8)

# Initialize localStorage
$initArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "file:///" + $initPath.Replace("\", "/")
)
Start-Process -FilePath $edgePath -ArgumentList $initArgs -Wait
Start-Sleep -Seconds 1

# 2. Test runner page for Nurseries & Partners tickets tab
$nurseriesTestRunner = @"
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0; background:#f0f2f5;">
  <iframe id="testFrame" src="../admin/nurseries.html" style="width:1440px; height:1200px; border:none;"></iframe>
  <script>
    const iframe = document.getElementById('testFrame');
    iframe.onload = () => {
      setTimeout(() => {
        try {
          const doc = iframe.contentDocument || iframe.contentWindow.document;
          // Click tickets tab
          const tabBtn = doc.getElementById('tabBtnTickets');
          if (tabBtn) tabBtn.click();
        } catch (e) {
          console.error(e);
        }
      }, 500);
    };
  </script>
</body>
</html>
"@

$runnerPath = [System.IO.Path]::Combine((Get-Location).Path, "scratch\test_runner_nurseries_tickets.html")
[System.IO.File]::WriteAllText($runnerPath, $nurseriesTestRunner, [System.Text.Encoding]::UTF8)

# Capture Screenshot of admin/nurseries.html tickets tab
$nurseriesShot = "$outDir\snap_admin_nurseries_tickets.png"
$runnerUrl = "file:///" + $runnerPath.Replace("\", "/")
$runnerArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "--allow-file-access-from-files",
    "--disable-web-security",
    "--hide-scrollbars",
    "--window-size=1440,1200",
    "--screenshot=$nurseriesShot",
    $runnerUrl
)
Start-Process -FilePath $edgePath -ArgumentList $runnerArgs -Wait
Start-Sleep -Seconds 2

# Capture Screenshot of admin/customers.html inquiries & tickets panel
$customersShot = "$outDir\snap_admin_customers_tickets.png"
$custUrl = "file:///" + ([System.IO.Path]::Combine((Get-Location).Path, "admin\customers.html")).Replace("\", "/")
$custArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "--allow-file-access-from-files",
    "--disable-web-security",
    "--hide-scrollbars",
    "--window-size=1440,1350",
    "--screenshot=$customersShot",
    $custUrl
)
Start-Process -FilePath $edgePath -ArgumentList $custArgs -Wait
Start-Sleep -Seconds 2

Write-Host "Screenshots captured:"
Write-Host " - Nurseries tickets: $nurseriesShot"
Write-Host " - Customers & tickets: $customersShot"
