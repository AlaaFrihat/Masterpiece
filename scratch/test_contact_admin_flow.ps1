$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edgePath)) {
    $edgePath = "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
}

Write-Host "Found Edge at: $edgePath"

# Start a local http-server using powershell HttpListener for accurate cross-page localStorage testing
$script = @'
$listener = New-Object System.Net.HttpListener
$port = 8089
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
$baseDir = "c:\Users\user\Desktop\Masterpiece"

Write-Output "Server running at http://localhost:$port/"

while ($listener.IsListening) {
    $context = $listener.GetContext()
    $req = $context.Request
    $res = $context.Response
    
    $localPath = $req.Url.LocalPath.TrimStart('/')
    if ([string]::IsNullOrEmpty($localPath)) { $localPath = "index.html" }
    
    $fullPath = [System.IO.Path]::Combine($baseDir, $localPath.Replace('/', '\'))
    
    if ([System.IO.File]::Exists($fullPath)) {
        $bytes = [System.IO.File]::ReadAllBytes($fullPath)
        $ext = [System.IO.Path]::GetExtension($fullPath).ToLower()
        $contentType = "text/plain"
        switch ($ext) {
            ".html" { $contentType = "text/html; charset=utf-8" }
            ".js"   { $contentType = "application/javascript; charset=utf-8" }
            ".css"  { $contentType = "text/css; charset=utf-8" }
            ".svg"  { $contentType = "image/svg+xml" }
            ".png"  { $contentType = "image/png" }
            ".jpg"  { $contentType = "image/jpeg" }
            ".json" { $contentType = "application/json" }
        }
        $res.ContentType = $contentType
        $res.ContentLength64 = $bytes.Length
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
        $res.StatusCode = 404
        $notFound = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
        $res.ContentLength64 = $notFound.Length
        $res.OutputStream.Write($notFound, 0, $notFound.Length)
    }
    $res.Close()
}
'@

# We can also test headless Edge via remote debugging or evaluate script directly!
# Let's create an evaluation page that tests contact.js and admin-customers.js behavior in a browser DOM!
$testHtml = @'
<!DOCTYPE html>
<html>
<head><title>Test Contact & Admin Flow</title></head>
<body>
  <h1>Test Suite</h1>
  <div id="results"></div>

  <iframe id="contactFrame" src="contact.html" style="width:800px; height:600px;"></iframe>
  <iframe id="adminFrame" src="admin/customers.html" style="width:800px; height:600px;"></iframe>

  <script>
    const results = document.getElementById('results');
    function log(msg, pass) {
      const p = document.createElement('p');
      p.style.color = pass ? 'green' : 'red';
      p.textContent = (pass ? 'PASS: ' : 'FAIL: ') + msg;
      results.appendChild(p);
      console.log(p.textContent);
    }

    window.addEventListener('load', () => {
      setTimeout(() => {
        try {
          const contactDoc = document.getElementById('contactFrame').contentDocument;
          const adminDoc = document.getElementById('adminFrame').contentDocument;

          // 1. Check contact form exists
          const form = contactDoc.getElementById('contactForm');
          log('Contact form exists in contact.html', !!form);

          // 2. Fill form
          contactDoc.querySelector('input[name="firstName"]').value = "Alaa";
          contactDoc.querySelector('input[name="lastName"]').value = "Frihat";
          contactDoc.querySelector('input[name="email"]').value = "alaafrihat52@gmail.com";
          contactDoc.querySelector('input[name="phone"]').value = "+962 6 555 0100";
          contactDoc.querySelector('input[name="subject"]').value = "Delivery Packaging & Schedule";
          contactDoc.querySelector('textarea[name="message"]').value = "Please confirm the cold-hydration packaging for my order.";
          
          // Submit form
          form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));

          // Check status message
          const status = contactDoc.getElementById('contactFormStatus');
          const statusOk = status && status.classList.contains('is-success') && status.textContent.includes('INQ-');
          log('Form submit succeeded and generated reference ID: ' + (status ? status.textContent : 'none'), statusOk);

          // Check localStorage
          const raw = localStorage.getItem('agrismart_contact_messages');
          const messages = JSON.parse(raw || '[]');
          const hasSaved = messages.length > 0 && messages[0].email === 'alaafrihat52@gmail.com';
          log('Message saved to localStorage (count: ' + messages.length + ')', hasSaved);

          // Reload admin frame to check inquiries
          document.getElementById('adminFrame').src = 'admin/customers.html';
          setTimeout(() => {
            const adminDoc2 = document.getElementById('adminFrame').contentDocument;
            const inqList = adminDoc2.getElementById('inquiryList');
            const inqBadge = adminDoc2.getElementById('inquiryCountBadge');
            
            log('Admin inquiries panel container exists', !!inqList);
            log('Inquiries badge count: ' + (inqBadge ? inqBadge.textContent : 'none'), !!inqBadge);
            
            const cards = inqList ? inqList.querySelectorAll('.inquiry-card') : [];
            log('Admin rendered inquiry cards (found: ' + cards.length + ')', cards.length >= 1);

            const hasAlaaCard = Array.from(cards).some(c => c.textContent.includes('alaafrihat52@gmail.com'));
            log('Admin displays Alaa Frihat message', hasAlaaCard);

            window.__TEST_DONE__ = true;
          }, 1200);

        } catch (e) {
          log('Exception in test: ' + e.message, false);
          window.__TEST_DONE__ = true;
        }
      }, 1500);
    });
  </script>
</body>
</html>
'@

$testHtml | Out-File -FilePath "c:\Users\user\Desktop\Masterpiece\scratch\test_runner.html" -Encoding utf8
Write-Host "Wrote scratch/test_runner.html"
