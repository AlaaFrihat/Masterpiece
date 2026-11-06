$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"

$testRunnerHtml = @"
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Contact to Admin Inquiries Test</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 16px; background: #f0fdf4; margin:0; }
    h2 { margin: 0 0 10px; color: #166534; font-size: 20px; }
    .log-box { background: #fff; border: 1.5px solid #86efac; border-radius: 8px; padding: 12px 16px; margin-bottom: 14px; font-family: monospace; box-shadow: 0 2px 6px rgba(0,0,0,0.04); }
    .log-item { padding: 3px 0; font-size: 13.5px; }
    .pass { color: #15803d; font-weight: bold; }
    .fail { color: #b91c1c; font-weight: bold; }
    .frames { display: flex; gap: 14px; }
    iframe { width: 50%; height: 650px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; }
  </style>
</head>
<body>
  <h2>Agrismart: Contact Form to Admin Console Live Sync Test</h2>
  <div class="log-box" id="logs"></div>
  <div class="frames">
    <iframe id="contactFrame" src="../contact.html"></iframe>
    <iframe id="adminFrame"></iframe>
  </div>

  <script>
    // 1. Establish Admin Session so admin/customers.html stays authenticated
    localStorage.setItem('agrismartAdminSession', JSON.stringify({
      name: 'Sarah Alaa',
      email: 'admin@agrismart.com',
      role: 'admin',
      title: 'Operations Lead'
    }));

    const logs = document.getElementById('logs');
    function log(msg, isPass) {
      const div = document.createElement('div');
      div.className = 'log-item ' + (isPass ? 'pass' : 'fail');
      div.textContent = (isPass ? '✔ [PASS] ' : '✘ [FAIL] ') + msg;
      logs.appendChild(div);
      console.log(div.textContent);
    }

    // Load admin frame after session established
    document.getElementById('adminFrame').src = "../admin/customers.html";

    window.addEventListener('load', () => {
      setTimeout(() => {
        try {
          const contactFrame = document.getElementById('contactFrame');
          const adminFrame = document.getElementById('adminFrame');
          const cDoc = contactFrame.contentDocument;

          // Step 1: Check form exists in contact.html
          const form = cDoc.getElementById('contactForm');
          log('contact.html contains #contactForm', !!form);

          // Step 2: Fill in test message details (matching user requirements)
          cDoc.querySelector('input[name="firstName"]').value = "Alaa";
          cDoc.querySelector('input[name="lastName"]').value = "Frihat";
          cDoc.querySelector('input[name="email"]').value = "alaafrihat52@gmail.com";
          cDoc.querySelector('input[name="phone"]').value = "+962 6 555 0100";
          cDoc.querySelector('input[name="subject"]').value = "Delivery Packaging & Order Schedule";
          cDoc.querySelector('textarea[name="message"]').value = "Hello, please confirm cold hydration packaging for my Monstera order.";

          // Select topic radio
          const orderTopicRadio = cDoc.querySelector('input[name="topic"][value="Order and delivery"]');
          if (orderTopicRadio) orderTopicRadio.checked = true;

          // Step 3: Trigger submit
          form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));

          // Step 4: Verify contact feedback
          const statusEl = cDoc.getElementById('contactFormStatus');
          const hasSuccessClass = statusEl && statusEl.classList.contains('is-success');
          const hasRefId = statusEl && statusEl.textContent.includes('INQ-');
          log('Form submission status updated with is-success class and reference ID: ' + (statusEl ? statusEl.innerText.replace(/\\n/g, ' ') : ''), hasSuccessClass && hasRefId);

          // Step 5: Verify saved in localStorage
          const savedData = JSON.parse(localStorage.getItem('agrismart_contact_messages') || '[]');
          const firstInq = savedData[0];
          const matchesEmail = firstInq && firstInq.email === 'alaafrihat52@gmail.com';
          const matchesName = firstInq && firstInq.name === 'Alaa Frihat';
          log('Inquiry saved to localStorage (Total: ' + savedData.length + ', Latest sender: ' + (firstInq ? firstInq.name : 'none') + ')', matchesEmail && matchesName);

          // Step 6: Reload admin customers frame and check inquiry panel
          adminFrame.src = "../admin/customers.html";
          setTimeout(() => {
            const aDoc2 = adminFrame.contentDocument;
            const inqList = aDoc2.getElementById('inquiryList');
            const inqBadge = aDoc2.getElementById('inquiryCountBadge');

            log('Admin inquiries panel (#inquiryList) exists in DOM', !!inqList);
            log('Inquiry count badge updated: ' + (inqBadge ? inqBadge.textContent : 'none'), !!inqBadge && inqBadge.textContent.includes('New'));

            const cards = inqList ? aDoc2.querySelectorAll('.inquiry-card') : [];
            log('Inquiry cards rendered: ' + cards.length, cards.length >= 1);

            const hasAlaaCard = Array.from(cards).some(card => card.textContent.includes('Alaa Frihat') && card.textContent.includes('alaafrihat52@gmail.com'));
            log('Inquiry card for Alaa Frihat appears in Admin console', hasAlaaCard);

            const replyBtn = inqList ? inqList.querySelector('.inquiry-btn-reply') : null;
            const hasMailto = replyBtn && replyBtn.getAttribute('href').startsWith('mailto:alaafrihat52@gmail.com');
            log('Reply button configured with valid mailto link for Admin', !!hasMailto);

            // Step 7: Test toggle status button (Mark as Replied)
            const toggleBtn = inqList ? inqList.querySelector('.inquiry-btn-toggle') : null;
            if (toggleBtn) {
              toggleBtn.click();
              setTimeout(() => {
                const refreshedInqs = JSON.parse(localStorage.getItem('agrismart_contact_messages') || '[]');
                const toggled = refreshedInqs.find(item => item.id === firstInq.id);
                log('Toggle status: marked inquiry as ' + (toggled ? toggled.status : 'unknown'), toggled && toggled.status === 'replied');
                window.__TEST_DONE__ = true;
              }, 400);
            } else {
              window.__TEST_DONE__ = true;
            }

          }, 1200);

        } catch (err) {
          log('Test error: ' + err.message, false);
          window.__TEST_DONE__ = true;
        }
      }, 1000);
    });
  </script>
</body>
</html>
"@

$runnerPath = [System.IO.Path]::Combine((Get-Location).Path, "scratch\test_contact_to_admin.html")
[System.IO.File]::WriteAllText($runnerPath, $testRunnerHtml, [System.Text.Encoding]::UTF8)

$url = "file:///" + $runnerPath.Replace("\", "/")
$snap = "$outDir\snap_contact_to_admin_test.png"

$tempDir = "$env:TEMP\edge_test_" + [System.Guid]::NewGuid().ToString()

$args = @(
    "--headless=new",
    "--disable-gpu",
    "--disable-web-security",
    "--user-data-dir=$tempDir",
    "--hide-scrollbars",
    "--window-size=1360,980",
    "--screenshot=$snap",
    $url
)

Write-Host "Running Edge against $url..."
# Run Edge with a short wait to allow async tests to finish completely
$proc = Start-Process -FilePath $edgePath -ArgumentList $args -PassThru
Start-Sleep -Seconds 7
if (-not $proc.HasExited) {
    Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
}
Remove-Item -Recurse -Force $tempDir -ErrorAction SilentlyContinue

Write-Host "Test snapshot captured to $snap"
