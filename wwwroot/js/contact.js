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

  form.addEventListener("submit", async (event) => {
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
    values.set("sender",firstName+" "+lastName);
    values.set("subject",subject);
    values.set("body",[phone, message].filter(Boolean).join("\n"));
    const button=form.querySelector('[type="submit"]');
    if(button?.disabled)return;
    if(button)button.disabled=true;
    const ar=document.documentElement.lang==="ar";
    let limited=false;
    try{
      const res=await fetch("/api/support",{method:"POST",body:values});
      limited=res.status===429;
      if(!res.ok)throw Error();
      const {id}=await res.json();
      status.className="contact-form-note is-success";
      status.textContent=(ar?"تم حفظ الرسالة لدى الإدارة برقم ":"Message saved for admin · #")+id;
    }catch{
      status.className="contact-form-note is-error";
      status.textContent=limited?(ar?"أرسلت عدة رسائل. انتظر 10 دقائق ثم أعد المحاولة.":"You sent several messages. Wait 10 minutes, then try again."):ar?"تعذّر حفظ الرسالة. تحقق من الحقول والمرفق وأعد المحاولة.":"Could not save. Check fields and attachment, then retry.";
      return;
    }finally{if(button)button.disabled=false;status.hidden=false;}

    // Reset form inputs
    form.reset();
    if (uploadName) {
      uploadName.textContent = "Choose a file or drop it here";
    }
  });
});
