document.addEventListener("DOMContentLoaded", () => {
  const byId = id => document.getElementById(id);
  const body = byId("ordersTableBody");
  if (!body) return;
  const msg = document.createElement("p");
  msg.role="status";
  (document.querySelector(".merchant-main") || body.closest("table").parentNode).prepend(msg);
  const t = (en,ar)=>document.documentElement.lang==="ar"?ar:en;
  const filter = byId("orderStatusFilter");
  const search = byId("orderSearchInput");
  let rows=[], tab="all", busy=false;
  const columns = row=>[row.id+" · "+new Date(row.createdAt).toLocaleDateString(),
    row.customer+" · "+row.phone,row.items.map(i=>i.name+" × "+i.qty).join(", "),
    row.city,"$"+row.amount.toFixed(2),({new:t("New","جديد"),packing:t("Packing","تجهيز"),
      ready:t("Ready for pickup","جاهز للاستلام"),returned:t("Returned","مرتجع"),failed:t("Delivery failed","تعذّر التسليم"),transit:t("In transit","بالطريق"),delivered:t("Delivered","تم التسليم"),cancelled:t("Cancelled","ملغي")})[row.status]];
  function visible(){
    const selected=filter?.value || tab;
    const term=search?.value.trim().toLowerCase() || "";
    return rows.filter(r=>(selected==="all" || r.status===selected) && columns(r).join(" ").toLowerCase().includes(term));
  }
  async function advance(r,status){
    if(busy || (status==="CANCELLED" && !confirm(t("Cancel this order?","إلغاء هذا الطلب؟"))))return;
    busy=true;
    try{
      const res=await fetch("/api/database/orders/status",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({orderId:r.id,part:r.part,expected:r.expected,status})});
      if(!res.ok)throw Error();
    }catch{alert(t("Could not update. Check the latest status.","تعذر التحديث. راجع حالة الطلب الحالية."));}
    finally{busy=false;await load();}
  }
  function render(){
    body.replaceChildren();
    const list=visible();
    if(!list.length){
      const cell=body.insertRow().insertCell();
      cell.colSpan=7; cell.textContent=t("No matching orders","لا توجد طلبات مطابقة");
    }
    for(const row of list){
      const tr=body.insertRow();
      columns(row).forEach(v=>tr.insertCell().textContent=v);
      const actions=tr.insertCell();
      const link=document.createElement("a");
      link.href="/Merchant/Invoice?"+new URLSearchParams({id:row.id,part:row.part});
      link.textContent=t("Invoice","فاتورة");
      actions.append(link);
      const button=(status,label)=>{
        const btn=document.createElement("button");
        btn.type="button";btn.className="btn-order-advance";btn.textContent=label;
        btn.onclick=()=>advance(row,status);
        actions.append(" ",btn);
      };
      if(["NEW","ACCEPTED"].includes(row.expected))button("PACKING",t("Pack","تجهيز"));
      if(row.expected==="PACKING")button("READY",t("Ready for pickup","جاهز للاستلام"));
    }
    for(const id of ["badgeOrdersCount","kpiActiveOrders"])
      if(byId(id))byId(id).textContent=rows.filter(r=>!["delivered","cancelled","returned"].includes(r.status)).length;
  }
  async function load(){
    if(busy || document.hidden)return;
    busy=true;
    try{
      const res=await fetch("/api/orderdesk/merchant",{cache:"no-store"});
      if(!res.ok)throw Error();
      const data=await res.json();
      const terms=document.getElementById("merchantTerms");
      if(terms)terms.textContent=(document.documentElement.lang==="ar"?"عمولة الطلبات الجديدة ":"New order commission ")+data.commission+"% · "+data.pickup;
      const a=data.account;
      if(a)window.dispatchEvent(new CustomEvent("agrismart:merchant-account",{detail:a}));
      msg.textContent=a?.approvalStatus==="APPROVED"?"":a?.approvalStatus==="PENDING"?
        t("Awaiting approval before publishing.","طلبك قيد المراجعة. النشر بعد الموافقة."):
        [a?.approvalStatus || t("Store not linked","لا يوجد مشتل مرتبط"),a?.decisionReason].join(" ");
      rows=data.rows;
      window.dispatchEvent(new CustomEvent("agrismart:orders-loaded",{detail:rows}));
      render();
    }catch{msg.textContent=t("Orders could not be refreshed","تعذّر تحديث الطلبات");}
    finally{busy=false;}
  }
  document.querySelectorAll("#filterTabs [data-filter]").forEach(btn=>btn.onclick=()=>{
    tab=btn.dataset.filter;
    btn.parentNode.querySelectorAll("[data-filter]").forEach(b=>b.classList.toggle("active",b===btn));
    render();
  });
  filter?.addEventListener("change",render);
  search?.addEventListener("input",render);
  window.exportOrdersCSV=()=>{
    const csv=visible().map(r=>columns(r).map(v=>'"'+String(v).replace(/^([=+@-])/,"'$1").replaceAll('"','""')+'"').join(",")).join("\r\n");
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv"}));
    a.download="orders.csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  };
  window.addEventListener("agrismart:languagechange",render);
  document.addEventListener("visibilitychange",load);
  load();setInterval(load,15000);
});
