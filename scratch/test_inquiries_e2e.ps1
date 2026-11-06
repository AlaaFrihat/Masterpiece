$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"

$testHtml = @"
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>E2E Contact Form to Admin Verification</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 20px; background: #f8fafc; }
    #statusBox { background: #ffffff; border: 2px solid #22c55e; border-radius: 10px; padding: 18px; margin-bottom: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
    h2 { margin: 0 0 10px; color: #15803d; }
    .step { padding: 4px 0; font-size: 15px; font-weight: 500; }
    .step.ok { color: #16a34a; }
    .step.fail { color: #dc2626; }
    iframe { width: 100%; height: 600px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; }
  </style>
</head>
<body>
  <div id="statusBox">
    <h2>Agrismart Contact Form → Admin Customers Test</h2>
    <div id="steps"></div>
  </div>
  <iframe id="testFrame" src="../contact.html"></iframe>

  <script>
    // Set admin session in advance
    localStorage.setItem('agrismartAdminSession', JSON.stringify({
      name: 'Alaa Frihat',
      email: 'alaafrihat52@gmail.com',
      role: 'admin',
      title: 'Operations Lead'
    }));

    const steps = document.getElementById('steps');
    function log(text, ok) {
      const div = document.createElement('div');
      div.className = 'step ' + (ok ? 'ok' : 'fail');
      div.textContent = (ok ? '✔ ' : '✘ ') + text;
      steps.appendChild(div);
      console.log(div.textContent);
    }

    const frame = document.getElementById('testFrame');
    let phase = 1;

    frame.onload = function() {
      try {
        const doc = frame.contentDocument || frame.contentWindow.document;

        if (phase === 1) {
          log("Loaded contact.html", true);
          const form = doc.getElementById('contactForm');
          if (!form) {
            log("contactForm not found", false);
            return;
          }

          // Fill out form
          doc.querySelector('input[name="firstName"]').value = "Alaa";
          doc.querySelector('input[name="lastName"]').value = "Frihat";
          doc.querySelector('input[name="email"]').value = "alaafrihat52@gmail.com";
          doc.querySelector('input[name="phone"]').value = "+962 6 555 0100";
          doc.querySelector('input[name="subject"]').value = "Order & Packaging Confirmation";
          doc.querySelector('textarea[name="message"]').value = "Hello, please verify my recent plant order packaging and delivery timing.";

          // Submit form
          const submitBtn = form.querySelector('button[type="submit"]');
          submitBtn.click();

          setTimeout(() => {
            const statusEl = doc.getElementById('contactFormStatus');
            const hasSuccess = statusEl && statusEl.classList.contains('is-success');
            const hasRef = statusEl && statusEl.textContent.includes('INQ-');
            log("Form submitted. Success note displayed: " + (statusEl ? statusEl.innerText.replace(/\\n/g, ' ') : ''), hasSuccess && hasRef);

            // Check localStorage
            const stored = JSON.parse(localStorage.getItem('agrismart_contact_messages') || '[]');
            const savedInq = stored.find(i => i.email === 'alaafrihat52@gmail.com');
            log("Saved to localStorage (ID: " + (savedInq ? savedInq.id : 'none') + ", sender: " + (savedInq ? savedInq.name : 'none') + ")", !!savedInq);

            // Move to Phase 2: Load Admin customers page
            phase = 2;
            frame.src = "../admin/customers.html";
          }, 800);

        } else if (phase === 2) {
          setTimeout(() => {
            log("Loaded admin/customers.html", true);
            const inqList = doc.getElementById('inquiryList');
            const inqBadge = doc.getElementById('inquiryCountBadge');

            log("Admin inquiries list container exists", !!inqList);
            log("Inquiry count badge: " + (inqBadge ? inqBadge.textContent : 'none'), !!inqBadge && inqBadge.textContent.includes('New'));

            const cards = inqList ? doc.querySelectorAll('.inquiry-card') : [];
            log("Rendered inquiry cards in Admin panel: " + cards.length, cards.length >= 1);

            const hasAlaaCard = Array.from(cards).some(c => c.textContent.includes('Alaa Frihat') && c.textContent.includes('alaafrihat52@gmail.com'));
            log("Alaa Frihat's inquiry appears with details, email and phone in Admin", hasAlaaCard);

            const replyBtn = inqList ? inqList.querySelector('.inquiry-btn-reply') : null;
            log("Email reply button ready with target mailto: " + (replyBtn ? replyBtn.getAttribute('href') : 'none'), !!replyBtn && replyBtn.getAttribute('href').includes('alaafrihat52@gmail.com'));

            // Toggle status test
            const toggleBtn = inqList ? inqList.querySelector('.inquiry-btn-toggle') : null;
            if (toggleBtn) {
              toggleBtn.click();
              setTimeout(() => {
                const refreshed = JSON.parse(localStorage.getItem('agrismart_contact_messages') || '[]');
                const alaaInq = refreshed.find(i => i.email === 'alaafrihat52@gmail.com');
                log("Mark as Replied toggle successfully updated status to: " + (alaaInq ? alaaInq.status : 'unknown'), alaaInq && alaaInq.status === 'replied');
              }, 400);
            }
          }, 1000);
        }
      } catch (e) {
        log("Test error: " + e.message, false);
      }
    };
  </script>
</body>
</html>
"@

$runnerPath = [System.IO.Path]::Combine((Get-Location).Path, "scratch\test_inquiries_e2e.html")
[System.IO.File]::WriteAllText($runnerPath, $testHtml, [System.Text.Encoding]::UTF8)

$url = "file:///" + $runnerPath.Replace("\", "/")
$snap = "$outDir\snap_inquiries_e2e_result.png"

$tempDir = "$env:TEMP\edge_inq_" + [System.Guid]::NewGuid().ToString()

$args = @(
    "--headless=new",
    "--disable-gpu",
    "--allow-file-access-from-files",
    "--disable-web-security",
    "--user-data-dir=$tempDir",
    "--hide-scrollbars",
    "--window-size=1280,1050",
    "--screenshot=$snap",
    $url
)

Write-Host "Running Edge against $url..."
$proc = Start-Process -FilePath $edgePath -ArgumentList $args -PassThru
Start-Sleep -Seconds 7
if (-not $proc.HasExited) {
    Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
}
Remove-Item -Recurse -Force $tempDir -ErrorAction SilentlyContinue

Write-Host "E2E Snapshot captured to $snap"
