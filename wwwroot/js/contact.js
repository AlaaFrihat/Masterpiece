document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  if (!form) return;
  const fileInput = form.querySelector('input[type="file"]');
  const uploadName = document.getElementById("uploadName");
  const status = document.getElementById("contactFormStatus");

  if (fileInput && uploadName) {
    fileInput.addEventListener("change", () => {
      uploadName.textContent =
        fileInput.files?.[0]?.name || "Choose a file or drop it here";
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const values = new FormData(form);
    const firstName = (values.get("firstName") || "").toString().trim();
    const lastName = (values.get("lastName") || "").toString().trim();
    const email = (values.get("email") || "").toString().trim();
    const phone = (values.get("phone") || "").toString().trim();
    const topic = (values.get("topic") || "General Question").toString().trim();
    const orderNumber = (values.get("orderNumber") || "").toString().trim();
    const subject = topic === "Order and delivery" && orderNumber ? `${topic} · ${orderNumber}` : topic;
    const message = (values.get("message") || "").toString().trim();
    const attachmentFile = fileInput?.files?.[0];
    const attachmentName = attachmentFile ? attachmentFile.name : null;

    const refId = "INQ-" + Math.floor(1000 + Math.random() * 9000);
    const now = new Date();
    const dateFormatted = now.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const newInquiry = {
      id: refId,
      name: `${firstName} ${lastName}`.trim() || "Patron",
      firstName,
      lastName,
      email,
      phone: phone || "Not provided",
      topic,
      subject,
      message,
      attachment: attachmentName,
      date: now.toISOString(),
      dateFormatted,
      status: "new",
    };

    // Store in localStorage for Admin Console access
    const storageKey = "agrismart_contact_messages";
    let storedMessages = [];
    try {
      const existing = localStorage.getItem(storageKey);
      storedMessages = existing ? JSON.parse(existing) : [];
      if (!Array.isArray(storedMessages)) storedMessages = [];
    } catch (err) {
      storedMessages = [];
    }

    storedMessages.unshift(newInquiry);
    localStorage.setItem(storageKey, JSON.stringify(storedMessages));

    // Show friendly success confirmation to user
    const isArabic =
      document.documentElement.lang === "ar" ||
      document.documentElement.getAttribute("dir") === "rtl" ||
      localStorage.getItem("agrismartLanguage") === "ar";

    if (status) {
      status.className = "contact-form-note is-success";
      if (isArabic) {
        status.innerHTML = `<strong>✓ تم إرسال رسالتك بنجاح إلى لوحة تحكم الإدارة!</strong><br />رقم المرجع: <code>#${refId}</code>. سيقوم فريق الدعم بمراجعة طلبك والرد على بريدك (${email}) قريباً.`;
      } else {
        status.innerHTML = `<strong>✓ Message sent to Admin Console successfully!</strong><br />Inquiry Reference: <code>#${refId}</code>. Our support team will review your message and reply to <em>${email}</em> shortly.`;
      }
      status.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    // Reset form inputs
    form.reset();
    if (uploadName) {
      uploadName.textContent = "Choose a file or drop it here";
    }
  });
});
