/**
 * Agrismart - Merchant Support & Nursery Operations Desk Controller
 */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Sync Merchant Identity
  const session = window.AgrismartAuth
    ? window.AgrismartAuth.currentUser()
    : null;
  const profile = JSON.parse(
    localStorage.getItem("agrismartMerchantProfile") || "{}",
  );

  const isArabic = () =>
    document.documentElement.lang === "ar" ||
    document.documentElement.getAttribute("dir") === "rtl";

  const defaultStoreEn = "Al-Rawabi Botanical Nursery";
  const defaultStoreAr = "مشتل الروابي النباتي";

  let businessName =
    profile.storeName || session?.businessName || session?.name;
  if (
    !businessName ||
    businessName === defaultStoreEn ||
    businessName === defaultStoreAr
  ) {
    businessName = isArabic() ? defaultStoreAr : defaultStoreEn;
  }

  const topStripStoreName = document.getElementById("topStripStoreName");
  if (topStripStoreName) topStripStoreName.textContent = businessName;

  const formStoreName = document.getElementById("ticketStoreName");
  if (formStoreName) formStoreName.value = businessName;

  const formContactPerson = document.getElementById("ticketContactPerson");
  if (formContactPerson && !formContactPerson.value) {
    formContactPerson.value =
      profile.managerName || session?.name || "Tareq Al-Rawabi";
  }

  const formPhone = document.getElementById("ticketPhone");
  if (formPhone && !formPhone.value) {
    formPhone.value = profile.phone || session?.phone || "+962 7 9811 2233";
  }

  let tickets=[];
  const container=document.getElementById("ticketsListContainer");
  function renderTickets(){
    if(!container)return;
    container.replaceChildren();
    if(!tickets.length)container.textContent=isArabic()?"لا توجد تذاكر":"No tickets yet";
    for(const t of tickets){
      const el=document.createElement("article");el.className="ticket-item";
      el.textContent="#"+t.id+" · "+(t.closed?(isArabic()?"مغلق":"Resolved"):(isArabic()?"مفتوح":"Open"))+" · "+t.subject+" — "+t.message;
      container.append(el);
    }
  }
  async function reload(){
    try{
      const res=await fetch("/api/orderdesk/tickets",{cache:"no-store"});
      if(!res.ok)throw Error();
      tickets=await res.json();renderTickets();
    }catch{if(container)container.textContent="Tickets unavailable · تعذّر تحميل التذاكر";}
  }
  reload();

  // 4. Handle Form Submission
  const form = document.getElementById("merchantTicketForm");
  const toast = document.getElementById("merchantToast");

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => {
      toast.classList.remove("show");
    }, 4500);
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const isAr = isArabic();

      const departmentSelect = document.getElementById("ticketDepartment");
      const department = departmentSelect
        ? departmentSelect.options[departmentSelect.selectedIndex].text
        : "General Support";
      const departmentValue = departmentSelect
        ? departmentSelect.value
        : "general";
      const priority =
        document.getElementById("ticketPriority")?.value || "normal";
      const orderId =
        document.getElementById("ticketOrderId")?.value.trim() || "";
      const subject =
        document.getElementById("ticketSubject")?.value.trim() ||
        (isAr ? "استفسار دعم مشتل" : "Nursery Partner Inquiry");
      const message =
        document.getElementById("ticketMessage")?.value.trim() || "";

      const data=new FormData();
      const user=JSON.parse(document.body.dataset.identity);
      data.set("sender",user.name || user.email);
      data.set("email",user.email);
      data.set("subject",[department,priority,orderId,subject].filter(Boolean).join(" · "));
      data.set("body",message);
      let newTicketId;
      if(form.dataset.busy)return;
      form.dataset.busy="1";
      try{
        const res=await fetch("/api/support",{method:"POST",body:data});
        if(res.status===429){showToast(isAr?"أرسلت عدة رسائل. انتظر 10 دقائق ثم أعد المحاولة.":"You sent several messages. Wait 10 minutes, then try again.");return;}
        if(!res.ok)throw Error();
        newTicketId=(await res.json()).id;
        await reload();
      }catch{showToast(isAr?"تعذّر الحفظ":"Unable to save");return;}
      finally{delete form.dataset.busy;}

      // Clear non-identity inputs
      if (document.getElementById("ticketSubject"))
        document.getElementById("ticketSubject").value = "";
      if (document.getElementById("ticketMessage"))
        document.getElementById("ticketMessage").value = "";
      if (document.getElementById("ticketOrderId"))
        document.getElementById("ticketOrderId").value = "";

      showToast(
        isAr
          ? `✅ تم إرسال تذكرة المشتل (${newTicketId}) بنجاح! سيتم التواصل معكم فوراً.`
          : `✅ Merchant Ticket (${newTicketId}) submitted successfully! Our dispatch team is on it.`,
      );
    });
  }

  // 5. FAQ Accordion Logic
  document.querySelectorAll(".faq-item").forEach((item) => {
    const questionBtn = item.querySelector(".faq-question");
    if (questionBtn) {
      questionBtn.addEventListener("click", () => {
        const isOpen = item.classList.contains("is-open");
        document
          .querySelectorAll(".faq-item")
          .forEach((other) => other.classList.remove("is-open"));
        if (!isOpen) {
          item.classList.add("is-open");
        }
      });
    }
  });

  // 6. Listen for language changes to re-render
  window.addEventListener("languagechange", () => {
    renderTickets();
    const isAr = isArabic();
    if (topStripStoreName) {
      topStripStoreName.textContent = isAr ? defaultStoreAr : defaultStoreEn;
    }
  });

  window.addEventListener("focus",reload);
});
