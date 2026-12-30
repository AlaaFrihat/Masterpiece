(()=>{
  const $=id=>document.getElementById(id);
  const t=(en,ar)=>document.documentElement.lang==="ar"?ar:en;
  const money=n=>"$"+n.toFixed(2);
  const day=iso=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Amman"}).format(new Date(iso));
  const date=iso=>new Date(iso).toLocaleString(t("en-GB","ar-JO"),{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Amman"});
  const stageNames={
    NEW:["New","جديد"],ACCEPTED:["Accepted","مقبول"],PACKING:["Packing","قيد التجهيز"],READY:["Ready","جاهز للاستلام"],
    IN_TRANSIT:["In transit","قيد التوصيل"],DELIVERED:["Delivered","تم التسليم"],RETURNED:["Returned","مرتجع"],
    CANCELLED:["Cancelled","ملغي"],FAILED:["Delivery failed","تعذّر التسليم"],LATE:["Overdue","متأخر"],
    COD:["Cash on delivery","الدفع عند الاستلام"],PAID:["Paid","مدفوع"],PENDING:["Pending","معلّق"],
    REFUNDED:["Refunded","مسترد"],REFUND_DUE:["Refund due","مبلغ مستحق الإرجاع"],COLLECTED:["Collected","تم التحصيل"],UNCOLLECTED:["Not collected","غير محصّل"],
    VOID:["Void","ملغي"],CARD:["Card","بطاقة"],PENDING_PAYMENT:["Awaiting payment","بانتظار الدفع"]
  };
  const title=v=>stageNames[v]?t(...stageNames[v]):v;
  const overdue=p=>p.due && Date.parse(p.due)<Date.now() && !["DELIVERED","CANCELLED","RETURNED"].includes(p.stage);
  function add(root,tag,value="",style=""){
    const el=document.createElement(tag);
    el.className=style;el.textContent=value;root.append(el);return el;
  }
  function button(root,label,action,style){
    const b=add(root,"button",label,style);
    b.type="button";b.onclick=action;return b;
  }
  let orders=[],source="all",loading=false,submitting=false;
  const filters={};
  const notice=$("deskNotice"),dialog=$("deskDialog");
  function controls(){
    const tabs=$("sourceTabs"),bar=$("deskFilters");
    tabs.replaceChildren();bar.replaceChildren();
    for(const [key,name] of [["all",t("All orders","كل الطلبات")],["warehouse",t("AgriSmart warehouse","مستودع أجري سمارت")],["nursery",t("Nurseries","المشاتل")]]){
      const b=button(tabs,name,()=>{source=key;controls();render();});
      b.setAttribute("aria-pressed",source===key);
    }
    const parts=orders.flatMap(o=>o.parts);
    function control(key,name,values){
      const label=add(bar,"label",name);
      const field=add(label,values?"select":"input");
      if(values){
        field.add(new Option(t("All","الكل"),""));
        for(const value of new Set(values.filter(Boolean)))field.add(new Option(title(value),value));
      }else field.type="date";
      field.value=filters[key]||"";filters[key]=field.value;
      field.onchange=()=>{filters[key]=field.value;render();};
    }
    control("stage",t("Fulfillment","الحالة"),["NEW","ACCEPTED","PACKING","READY","IN_TRANSIT","DELIVERED","FAILED","LATE","RETURNED","CANCELLED"]);
    control("date",t("Order date · Amman","تاريخ الطلب · عمّان"));
    control("carrier",t("Carrier","شركة التوصيل"),parts.map(p=>p.carrier));
    control("method",t("Payment method","طريقة الدفع"),orders.map(o=>o.method));
    control("payment",t("Payment status","حالة الدفع"),parts.map(p=>p.payment));
    button(tabs,t("Clear filters","مسح الفلاتر"),()=>{
      for(const key in filters)delete filters[key];
      $("liveSearch").value="";source="all";controls();render();
    });
  }
  function view(){
    const query=$("liveSearch").value.trim().toLowerCase();
    return orders.map(o=>({...o,parts:o.parts.filter(p=>
      (source==="all"||p.warehouse===(source==="warehouse"))&&
      (!filters.stage||(filters.stage==="LATE"?overdue(p):filters.stage===p.stage))&&
      (!filters.date||day(o.created)===filters.date)&&
      (!filters.carrier||p.carrier===filters.carrier)&&
      (!filters.method||o.method===filters.method)&&
      (!filters.payment||p.payment===filters.payment)&&
      [o.id,o.customer,o.phone,o.region,o.city,o.address,p.store,p.carrier,p.reference,...p.items.flatMap(i=>[i.name,i.productId])]
        .join(" ").toLowerCase().includes(query)
    )})).filter(o=>o.parts.length);
  }
  function render(){
    const list=view(),parts=list.flatMap(o=>o.parts);
    const stats=$("deskMetrics"),results=$("deskResults");
    stats.replaceChildren();results.replaceChildren();
    const metric=(name,n)=>add(add(stats,"article",name),"b",n);
    metric(t("Orders","الطلبات"),list.length);
    metric(t("Parts ready","أجزاء جاهزة"),parts.filter(p=>p.stage==="READY").length);
    metric(t("Overdue shipments","شحنات متأخرة"),parts.filter(overdue).length);
    const active=list.filter(o=>!["REFUNDED","PENDING_PAYMENT","CANCELLED"].includes(o.orderStatus))
      .flatMap(o=>o.parts).filter(p=>!["CANCELLED","RETURNED"].includes(p.stage));
    metric(t("Active & delivered value","قيمة الطلبات النشطة والمسلّمة"),money(active.reduce((n,p)=>n+p.total,0)));
    notice.textContent=list.length?t("Showing matching parts · times in Amman","الأجزاء المطابقة · الأوقات بتوقيت عمّان"):t("No matching orders","لا توجد طلبات مطابقة");
    for(const o of list){
      const box=add(results,"article","","delivery-order");
      const heading=add(box,"div","","desk-line");
      add(heading,"h2",o.id+" · "+o.customer);
      add(heading,"strong",title(o.method)+" · "+date(o.created));
      add(box,"p",[o.phone,o.region,o.city,o.address].join(" · "));
      for(const p of o.parts){
        const row=add(box,"section","","delivery-part");
        const sourceBox=add(row,"div"),items=add(row,"div"),delivery=add(row,"div");
        add(sourceBox,"span",p.warehouse?t("AgriSmart warehouse","مستودع أجري سمارت"):p.store,p.warehouse?"pill warehouse":"pill");
        add(sourceBox,"p",title(p.stage)+" · "+title(p.payment));
        add(sourceBox,"strong",money(p.total));
        if(p.suspended && !["DELIVERED","CANCELLED","RETURNED"].includes(p.stage))
          add(sourceBox,"span",t("Nursery suspended: you handle this part","المشتل معلّق: التجهيز عليك"),"pill late");
        if(p.payment==="REFUND_DUE")add(sourceBox,"span",title("REFUND_DUE"),"pill late");
        if(overdue(p))add(sourceBox,"span",title("LATE"),"pill late");
        for(const item of p.items)add(items,"p",item.qty+" × "+item.name+" · "+money(item.qty*item.price));
        if(p.discount)add(items,"small",t("Discount ","الخصم ")+money(p.discount));
        add(delivery,"strong",[p.carrier,p.reference].filter(Boolean).join(" · ")||t("No carrier assigned","لم تُعيّن شركة توصيل"));
        for(const [key,name] of [["ready",t("Ready","جاهز")],["pickup",t("Picked up","استلام الشركة")],["due",t("Due","الموعد")],["delivered",title("DELIVERED")],["closed",t("Closed","الإغلاق")]])
          if(p[key])add(delivery,"small",name+" · "+date(p[key]));
        if(p.reason)add(delivery,"p",p.reason);
        const actions=add(box,"div","","actions");
        const invoice=add(actions,"a",t("Invoice","فاتورة"));
        invoice.href="/Admin/Invoice?part="+p.part;invoice.target="_blank";invoice.rel="noopener";
        const next=(status,label,style)=>button(actions,label,()=>change(o,p,status,label),style);
        if(p.payment==="REFUND_DUE")next("REFUNDED",t("Confirm refund","تأكيد إرجاع المبلغ"),"primary");
        if(["PENDING_PAYMENT","CANCELLED","REFUNDED"].includes(o.orderStatus))continue;
        const mine=p.warehouse||p.suspended;
        if(mine && ["NEW","ACCEPTED"].includes(p.stage))next("PACKING",t("Start packing","بدء التجهيز"),"primary");
        if(mine && p.stage==="PACKING")next("READY",t("Mark ready","جاهز للاستلام"),"primary");
        if(["READY","FAILED"].includes(p.stage)){
          next("ASSIGN",p.carrier?t("Edit carrier","تعديل الشركة"):t("Assign carrier","تعيين شركة توصيل"),"primary");
          if(p.carrier&&p.reference)next("IN_TRANSIT",t("Confirm pickup","تأكيد استلام الشركة"));
        }
        if(p.stage==="IN_TRANSIT"){
          next("DELIVERED",t("Confirm delivery","تأكيد التسليم"),"primary");
          next("FAILED",t("Delivery failed","تعذّر التسليم"));
        }
        if(p.stage==="DELIVERED" && p.payment==="UNCOLLECTED")next("COLLECT",t("Confirm collection","تأكيد التحصيل"));
        if(["FAILED","IN_TRANSIT","DELIVERED"].includes(p.stage))next("RETURNED",t("Record return","تسجيل مرتجع"));
        if((o.method==="COD" || p.suspended && p.payment==="PAID") && ["NEW","ACCEPTED","PACKING","READY"].includes(p.stage))next("CANCELLED",t("Cancel part","إلغاء الجزء"));
      }
    }
  }
  function change(o,p,status,label){
    dialog.replaceChildren();
    const form=add(dialog,"form");
    add(form,"h2",label);add(form,"p",o.id+" · "+p.store+" · "+money(p.total));
    function field(name,caption,value="",type="text"){
      const el=add(add(form,"label",caption),"input");
      el.name=name;el.type=type;el.required=type!=="checkbox";el.maxLength=name==="reason"?500:120;
      if(type!=="checkbox")el.value=value;
      return el;
    }
    if(status==="ASSIGN"){
      if(Array.isArray(o.carriers)){
        const select=add(add(form,"label",t("Delivery company","شركة التوصيل")),"select");
        select.name="carrier";select.required=true;
        for(const name of o.carriers)select.add(new Option(name,name));
        select.value=p.carrier||o.quotedCarrier||o.carriers[0]||"";
        if(!o.carriers.length)add(form,"p",t("No carrier covers this region. Check settings.","لا توجد شركة تغطي المحافظة. راجع الإعدادات."));
      }else field("carrier",t("Delivery company","شركة التوصيل"),p.carrier||"");
      field("reference",t("Shipment reference","مرجع الشحنة"),p.reference||"");
      field("due",t("Expected delivery · Amman time","موعد التسليم المتوقع بتوقيت عمّان"),
        p.due?new Date(Date.parse(p.due)+10800000).toISOString().slice(0,16):"","datetime-local");
    }
    if(["CANCELLED","RETURNED","FAILED"].includes(status))field("reason",t("Reason","السبب"));
    if(status==="CANCELLED"&&p.payment==="PAID")add(form,"p",t("This part is paid. The site does not refund it: send the amount back in Stripe or PayPal, then press Confirm refund.","هذا الجزء مدفوع. الموقع لا يُرجع المبلغ: أرجعه من Stripe أو PayPal، ثم اضغط «تأكيد إرجاع المبلغ»."));
    if(status==="REFUNDED"){
      add(form,"p",t("Send the amount back in Stripe or PayPal first. This only records it.","أرجع المبلغ من Stripe أو PayPal أولًا. هذه الخطوة تسجّله فقط."));
      field("reference",t("Refund number from Stripe or PayPal","رقم عملية الإرجاع من Stripe أو PayPal"));
    }
    if(status==="RETURNED")add(form,"p",t("This records a return. Refund and stock inspection are separate.","هذا يسجّل المرتجع. رد المبلغ وفحص البضاعة خطوتان منفصلتان."));
    if(status==="DELIVERED"&&o.method==="COD")field("collected",t("Payment collected for this part","تم تحصيل مبلغ هذا الجزء"),"","checkbox");
    const error=add(form,"p");error.role="alert";
    const buttons=add(form,"div","","actions");
    const close=button(buttons,t("Back","رجوع"),()=>dialog.close());
    const save=add(buttons,"button",t("Confirm","تأكيد"),"primary");save.type="submit";
    form.onsubmit=async e=>{
      e.preventDefault();
      if(submitting)return;
      const input=Object.fromEntries(new FormData(form));
      if(input.due){
        input.due+="+03:00";
        if(Date.parse(input.due)<=Date.now()){error.textContent=t("Choose a future delivery time","اختر موعد تسليم مستقبلي");return;}
      }
      input.collected=!!input.collected;
      submitting=close.disabled=save.disabled=true;
      try{
        const result=await fetch("/api/database/orders/status",{method:"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({...input,part:p.part,orderId:o.id,expected:p.stage,status})});
        if(result.status===409){
          dialog.close();await load();alert(t("Order changed. Check the latest status.","تغيّرت حالة الطلب. راجع آخر تحديث."));return;
        }
        if(!result.ok || !(await result.json()).success)throw Error();
        dialog.close();await load();
      }catch{error.textContent=t("Update not confirmed. Check the details and refresh.","لم يتأكد الحفظ. راجع التفاصيل وحدّث الصفحة.");}
      finally{submitting=close.disabled=save.disabled=false;}
    };
    dialog.showModal();
  }
  async function load(){
    if(loading||dialog.open)return;
    loading=$("refreshDesk").disabled=true;
    try{
      const res=await fetch("/api/orderdesk/admin",{cache:"no-store"});
      if(!res.ok)throw Error();
      orders=await res.json();controls();render();
    }catch{notice.textContent=t("Could not refresh orders. Retry.","تعذّر تحديث الطلبات. حاول مجدداً.");}
    finally{loading=$("refreshDesk").disabled=false;}
  }
  dialog.oncancel=e=>{if(submitting)e.preventDefault();};
  $("refreshDesk").onclick=load;
  $("liveSearch").oninput=render;
  document.addEventListener("agrismart:languagechange",()=>{controls();render();});
  setInterval(()=>{if(!document.hidden&&!submitting)load();},30000);
  load();
})();