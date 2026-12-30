(()=>{
  const $=id=>document.getElementById(id);
  const t=(en,ar)=>document.documentElement.lang==="ar"?ar:en;
  // Keep the sign on the left of the number inside Arabic text.
  const money=n=>t("$"+n.toFixed(2),"\u2066$"+n.toFixed(2)+"\u2069");
  const day=iso=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Amman"}).format(new Date(iso));
  const date=iso=>new Date(iso).toLocaleString(t("en-GB","ar-JO-u-nu-latn"),{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Amman"});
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
  let orders=[],source="all",queue="needs",loading=false,again=false,submitting=false;
  let selected=null,shown="",limit=20,said="";
  const drafts=new Map(),filters={};
  const phone=window.matchMedia("(max-width:900px)");
  const notice=$("deskNotice"),dialog=$("deskDialog"),panel=$("deskPanel"),desk=$("deliveryDesk");
  // Each piece keeps its own direction, so an English name does not reorder an Arabic date.
  const line=(...parts)=>parts.filter(Boolean).map(x=>"\u2068"+x+"\u2069").join(" · ");
  const closed=o=>["PENDING_PAYMENT","CANCELLED","REFUNDED"].includes(o.orderStatus);
  const mine=p=>p.warehouse||p.suspended;
  const place=o=>t(o.region||o.city,o.regionAr||o.region||o.city);
  // The part waits for a step that only the admin can take.
  const needs=(o,p)=>p.payment==="REFUND_DUE"||!closed(o)&&(
    ["READY","FAILED"].includes(p.stage)||mine(p)&&["NEW","ACCEPTED","PACKING"].includes(p.stage)||
    p.stage==="IN_TRANSIT"&&overdue(p)||p.stage==="DELIVERED"&&p.payment==="UNCOLLECTED");
  const queues={
    needs:[["Needs action","تحتاج إجراء"],needs],
    nursery:[["With nurseries","عند المشاتل"],(o,p)=>!closed(o)&&!mine(p)&&["NEW","ACCEPTED","PACKING"].includes(p.stage)],
    transit:[["On the way","قيد التوصيل"],(o,p)=>p.stage==="IN_TRANSIT"],
    done:[["Finished","منتهية"],(o,p)=>!needs(o,p)&&["DELIVERED","RETURNED","CANCELLED"].includes(p.stage)],
    all:[["All","الكل"],()=>true]
  };
  function controls(){
    const bar=$("deskFilters");
    bar.replaceChildren();
    const parts=orders.flatMap(o=>o.parts);
    function control(key,name,values){
      const label=add(bar,"label",name);
      const field=add(label,values?"select":"input");
      if(values){
        field.add(new Option(t("All","الكل"),""));
        for(const value of new Set(values.filter(Boolean)))field.add(new Option(title(value),value));
      }else field.type="date";
      field.value=filters[key]||"";filters[key]=field.value;
      field.onchange=()=>{filters[key]=field.value;limit=20;render();};
    }
    const from=add(add(bar,"label",t("Seller","البائع")),"select");
    for(const [key,name] of [["all",t("All","الكل")],["warehouse",t("AgriSmart warehouse","مستودع أجري سمارت")],["nursery",t("Nurseries","المشاتل")]])from.add(new Option(name,key));
    from.value=source;from.onchange=()=>{source=from.value;limit=20;render();};
    control("stage",t("Fulfillment","الحالة"),["NEW","ACCEPTED","PACKING","READY","IN_TRANSIT","DELIVERED","FAILED","LATE","RETURNED","CANCELLED"]);
    control("date",t("Order date · Amman","تاريخ الطلب · عمّان"));
    control("carrier",t("Carrier","شركة التوصيل"),parts.map(p=>p.carrier));
    control("method",t("Payment method","طريقة الدفع"),orders.map(o=>o.method));
    control("payment",t("Payment status","حالة الدفع"),parts.map(p=>p.payment));
    button(bar,t("Clear filters","مسح الفلاتر"),()=>{
      for(const key in filters)delete filters[key];
      $("liveSearch").value="";source="all";limit=20;controls();render();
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
      [o.id,o.customer,o.phone,o.region,o.regionAr,o.city,o.address,p.store,p.carrier,p.reference,...p.items.flatMap(i=>[i.name,i.productId])]
        .join(" ").toLowerCase().includes(query)
    )})).filter(o=>o.parts.length);
  }
  function badge(root,o,p){
    const late=overdue(p)||["FAILED"].includes(p.stage)||p.payment==="REFUND_DUE";
    const text=p.payment==="REFUND_DUE"?title("REFUND_DUE"):o.orderStatus==="PENDING_PAYMENT"?title("PENDING_PAYMENT"):
      overdue(p)&&p.stage==="IN_TRANSIT"?title("LATE"):p.stage==="DELIVERED"&&p.payment==="UNCOLLECTED"?title("UNCOLLECTED"):title(p.stage);
    return add(root,"span",text,late?"pill late":"pill");
  }
  function render(){
    const list=view(),pairs=list.flatMap(o=>o.parts.map(p=>[o,p]));
    const stats=$("deskMetrics"),tabs=$("sourceTabs"),rows=$("deskResults");
    stats.replaceChildren();tabs.replaceChildren();
    tabs.setAttribute("aria-label",t("Order lists","قوائم الطلبات"));
    const metric=(name,n)=>add(add(stats,"article",name),"b",n);
    metric(t("Orders","الطلبات"),list.length);
    metric(t("Ready to ship","جاهزة للشحن"),pairs.filter(([,p])=>p.stage==="READY").length);
    metric(t("Overdue shipments","شحنات متأخرة"),pairs.filter(([,p])=>overdue(p)).length);
    const active=pairs.filter(([o,p])=>!closed(o)&&!["CANCELLED","RETURNED"].includes(p.stage));
    metric(t("Active & delivered value","قيمة الطلبات النشطة والمسلّمة"),money(active.reduce((n,[,p])=>n+p.total,0)));
    for(const [key,[name,test]] of Object.entries(queues)){
      const b=button(tabs,t(...name)+" ("+pairs.filter(x=>test(...x)).length+")",()=>{queue=key;limit=20;selected=null;said="";render();});
      b.setAttribute("aria-pressed",queue===key);
    }
    const found=pairs.filter(x=>queues[queue][1](...x));
    if(!selected&&!phone.matches&&found.length)selected=found[0][1].part;
    const focused=document.activeElement?.dataset?.part;
    rows.replaceChildren();
    for(const [o,p] of found.slice(0,limit)){
      const row=button(rows,"",()=>open(p.part),"desk-row");
      row.dataset.part=p.part;
      row.setAttribute("aria-current",String(p.part===selected));
      const text=add(row,"span","","desk-row-text");
      add(text,"b",line(o.id,o.customer));
      add(text,"small",line(p.warehouse?t("AgriSmart warehouse","مستودع أجري سمارت"):p.store,place(o),money(p.total)));
      badge(row,o,p);
      if(focused===String(p.part))row.focus({preventScroll:true});
    }
    if(found.length>limit)button(rows,t("Show more","عرض المزيد")+" ("+(found.length-limit)+")",()=>{limit+=20;render();},"desk-more");
    notice.textContent=found.length?t("Times are in Amman time","الأوقات بتوقيت عمّان"):
      queue==="needs"?t("Nothing needs action now","لا يوجد طلب يحتاج إجراء الآن"):t("No matching orders","لا توجد طلبات مطابقة");
    details();
  }
  function open(part){
    selected=part;said="";shown="";desk.classList.add("showing");render();
    if(phone.matches){panel.scrollIntoView({block:"start"});panel.querySelector("h2")?.focus();}
  }
  function back(){
    const part=selected;
    desk.classList.remove("showing");
    document.querySelector(`.desk-row[data-part="${part}"]`)?.focus();
  }
  // The list refreshes by itself. Redraw the panel only when its order changed, so typing is not interrupted.
  function details(){
    let o,p;
    for(const order of orders)for(const part of order.parts)if(part.part===selected)[o,p]=[order,part];
    const key=JSON.stringify([document.documentElement.lang,said,day(new Date()),p?overdue(p):"",o,p]);
    if(key===shown)return;
    shown=key;panel.replaceChildren();
    button(panel,t("Back to the list","رجوع للقائمة"),back,"desk-back");
    const result=add(panel,"p",said,"desk-said");result.setAttribute("role","status");
    if(!p){add(panel,"p",t("Choose an order from the list","اختر طلبًا من القائمة"));return;}
    const heading=add(panel,"div","","desk-line");
    add(heading,"h2",o.id).tabIndex=-1;badge(heading,o,p);
    add(panel,"p",line(p.warehouse?t("AgriSmart warehouse","مستودع أجري سمارت"):p.store,date(o.created)));
    if(p.suspended&&!["DELIVERED","CANCELLED","RETURNED"].includes(p.stage))
      add(panel,"span",t("Nursery suspended: you handle this part","المشتل معلّق: التجهيز عليك"),"pill late");
    const facts=add(panel,"dl");
    const fact=(name,value)=>{if(!value)return;add(facts,"dt",name);return add(facts,"dd",value);};
    fact(t("Customer","العميل"),o.customer);
    const call=fact(t("Phone","الهاتف"),o.phone);if(call)call.dir="ltr";
    fact(t("Address","العنوان"),line(place(o),o.city!==o.region?o.city:"",o.address));
    const goods=fact(t("Items","المنتجات"),p.items.length?" ":"");
    if(goods){goods.textContent="";for(const i of p.items)add(goods,"div",line(i.qty+" × "+i.name,money(i.qty*i.price)));}
    if(p.discount)fact(t("Discount","الخصم"),money(p.discount));
    fact(t("Total","المجموع"),money(p.total));
    fact(t("Payment","الدفع"),title(o.method)+" · "+title(p.payment));
    const shipping=!closed(o)&&["READY","FAILED"].includes(p.stage);
    if(!shipping)fact(t("Delivery","التوصيل"),line(p.carrier,p.reference));
    for(const [name,label] of [["ready",t("Ready","جاهز")],["pickup",t("Picked up","استلام الشركة")],["due",t("Due","الموعد")],["delivered",title("DELIVERED")],["closed",t("Closed","الإغلاق")]])
      if(p[name])fact(label,date(p[name]));
    fact(t("Reason","السبب"),p.reason);
    if(shipping)ship(o,p);
    const actions=add(panel,"div","","actions");
    const next=(status,label,style)=>button(actions,label,()=>change(o,p,status,label),style);
    if(p.payment==="REFUND_DUE")next("REFUNDED",t("Confirm refund","تأكيد إرجاع المبلغ"),"primary");
    if(!closed(o)){
      if(mine(p)&&["NEW","ACCEPTED"].includes(p.stage))next("PACKING",t("Start packing","بدء التجهيز"),"primary");
      if(mine(p)&&p.stage==="PACKING")next("READY",t("Mark ready","جاهز للاستلام"),"primary");
      if(!mine(p)&&["NEW","ACCEPTED","PACKING"].includes(p.stage))
        panel.insertBefore(Object.assign(document.createElement("p"),{textContent:t("The nursery prepares this order. You can ship it once it is ready.","المشتل يجهّز هذا الطلب. تستطيع شحنه بعد أن يصبح جاهزًا.")}),actions);
      if(p.stage==="IN_TRANSIT"){
        next("DELIVERED",t("Confirm delivery","تأكيد التسليم"),"primary");
        next("FAILED",t("Delivery failed","تعذّر التسليم"));
      }
      if(p.stage==="DELIVERED"&&p.payment==="UNCOLLECTED")next("COLLECT",t("Confirm collection","تأكيد التحصيل"),"primary");
      if(["FAILED","IN_TRANSIT","DELIVERED"].includes(p.stage))next("RETURNED",t("Record return","تسجيل مرتجع"));
      if((o.method==="COD"||p.suspended&&p.payment==="PAID")&&["NEW","ACCEPTED","PACKING","READY"].includes(p.stage))next("CANCELLED",t("Cancel part","إلغاء الجزء"));
    }
    const invoice=add(actions,"a",t("Invoice","فاتورة"));
    invoice.href="/Admin/Invoice?part="+p.part;invoice.target="_blank";invoice.rel="noopener";
  }
  // Until companies with prices are saved, choose from these names and any company used before.
  const starters=["Aramex","Swift Jo","Jordan Post"];
  const known=()=>{
    const names=new Map(starters.map(n=>[n.toLowerCase(),n]));
    for(const o of orders)for(const p of o.parts)
      if(p.carrier&&p.carrier!=="Sample carrier"&&!names.has(p.carrier.toLowerCase()))names.set(p.carrier.toLowerCase(),p.carrier);
    return [...names.values()];
  };
  const dayAfter=n=>day(new Date(Date.now()+n*86400000));
  function ship(o,p){
    const offers=o.carriers,names=offers?offers.map(c=>c.name):known();
    const best=names.includes(o.quotedCarrier)?o.quotedCarrier:offers&&names[0]||"";
    let draft=drafts.get(p.part);
    if(!draft){
      const dueDay=p.due&&day(p.due)>=dayAfter(0)?day(p.due):dayAfter(1);
      draft={carrier:p.carrier||best,reference:p.reference||o.id+"-"+p.part,day:dueDay,other:false,typed:false};
      drafts.set(p.part,draft);
    }
    if(!draft.typed&&!names.includes(draft.carrier))draft.carrier=best;
    const form=add(panel,"form","","desk-ship");
    add(form,"h3",t("Shipping details","بيانات الشحن"));
    if(offers&&!offers.length)add(form,"p",t("No active company covers this governorate.","لا توجد شركة مفعّلة تغطي هذه المحافظة."));
    else{
      const pick=add(add(form,"label",t("Delivery company","شركة التوصيل")),"select"),another="+";
      pick.required=true;
      pick.add(new Option(t("Choose a company","اختر شركة"),""));
      if(offers)for(const c of offers)pick.add(new Option(line(c.name,money(c.fee),offers.length>1&&c.name===best?t("Suggested","مقترحة"):""),c.name));
      else{
        for(const name of names)pick.add(new Option(name,name));
        pick.add(new Option(t("Another company…","شركة أخرى…"),another));
      }
      pick.value=draft.typed?another:draft.carrier;
      const typed=add(add(form,"label",t("Company name","اسم الشركة")),"input");
      typed.maxLength=120;typed.value=draft.typed?draft.carrier:"";
      typed.oninput=()=>{draft.carrier=typed.value;};
      const show=()=>{typed.parentElement.hidden=!draft.typed;typed.required=draft.typed;};
      pick.onchange=()=>{
        draft.typed=pick.value===another;
        draft.carrier=draft.typed?typed.value:pick.value;
        show();if(draft.typed)typed.focus();
      };
      show();
    }
    // Our own number, one for each order part; the company's number can replace it.
    const trackingLabel=add(form,"label",t("Tracking number","رقم التتبع")),tracking=add(trackingLabel,"input");
    add(trackingLabel,"small",t("Filled in from the order. Replace it if the company gives you its own number.","يُعبّأ تلقائيًا من الطلب. استبدله إذا أعطتك الشركة رقمًا خاصًا بها."));
    tracking.required=true;tracking.maxLength=120;tracking.dir="ltr";tracking.autocomplete="off";tracking.value=draft.reference;
    tracking.oninput=()=>{draft.reference=tracking.value;};
    const when=add(form,"fieldset");add(when,"legend",t("Expected delivery","موعد التسليم المتوقع"));
    const chips=add(when,"div","","desk-chips");
    const quick=[[dayAfter(0),t("Today","اليوم")],[dayAfter(1),t("Tomorrow","غدًا")],[dayAfter(2),t("In 2 days","بعد يومين")]];
    const other=add(when,"input");
    other.type="date";other.min=dayAfter(0);other.setAttribute("aria-label",t("Delivery date","تاريخ التسليم"));
    other.oninput=()=>{draft.day=other.value;};
    const paint=()=>{
      if(!quick.some(([d])=>d===draft.day))draft.other=true;
      buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(i<3?!draft.other&&quick[i][0]===draft.day:draft.other)));
      other.hidden=!draft.other;other.required=draft.other;other.value=draft.day;
    };
    const buttons=quick.map(([d,name])=>button(chips,name,()=>{draft.day=d;draft.other=false;paint();}));
    buttons.push(button(chips,t("Other date","تاريخ آخر"),()=>{draft.other=true;paint();other.focus();}));
    paint();
    const error=add(form,"p","","desk-error");error.role="alert";
    const bar=add(form,"div","","actions");
    const hand=add(bar,"button",t("Save and hand to company","حفظ وتسليم للشركة"),"primary"),only=add(bar,"button",t("Save only","حفظ فقط"));
    hand.type=only.type="submit";
    form.onsubmit=async e=>{
      e.preventDefault();
      if(submitting)return;
      error.textContent="";
      if(!draft.carrier.trim()||!draft.reference.trim()){error.textContent=t("Enter the company and the tracking number","أدخل الشركة ورقم التتبع");return;}
      if(!draft.day||draft.day<dayAfter(0)){error.textContent=t("Choose today or a later date","اختر تاريخ اليوم أو بعده");return;}
      const handing=e.submitter!==only;
      // The promise is a day, so it is late only after that day ends in Amman.
      const due=p.due&&day(p.due)===draft.day&&Date.parse(p.due)>Date.now()?p.due:draft.day+"T23:59:00+03:00";
      submitting=hand.disabled=only.disabled=true;
      let result=await send(o,p,"ASSIGN",{carrier:draft.carrier.trim(),reference:draft.reference.trim(),due});
      const saved=result==="ok";
      if(saved&&handing)result=await send(o,p,"IN_TRANSIT");
      submitting=hand.disabled=only.disabled=false;
      if(saved)drafts.delete(p.part);
      if(result==="ok")said=handing?t("Saved. The order is on the way.","تم الحفظ، والطلب الآن قيد التوصيل."):t("Shipping details saved.","تم حفظ بيانات الشحن.");
      else if(saved)said=t("The details were saved, but the hand-over was not recorded. Try again.","حُفظت البيانات، لكن لم يُسجَّل التسليم للشركة. حاول مجددًا.");
      else if(result==="conflict")said=t("The order or the company changed. Check the details and save again.","تغيّر الطلب أو الشركة. راجع البيانات واحفظ مجددًا.");
      else{
        error.textContent=result==="denied"?t("Your account cannot update orders.","حسابك لا يملك صلاحية تعديل الطلبات."):t("Not saved. Check the connection and try again.","لم يتم الحفظ. تحقق من الاتصال وحاول مجددًا.");
        return;
      }
      await load();
    };
  }
  async function send(o,p,status,input={}){
    try{
      const result=await fetch("/api/database/orders/status",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...input,part:p.part,orderId:o.id,expected:p.stage,status})});
      if(result.status===409)return "conflict";
      if(result.status===403)return "denied";
      return result.ok&&(await result.json()).success?"ok":"error";
    }catch{return "error";}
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
      input.collected=!!input.collected;
      submitting=close.disabled=save.disabled=true;
      try{
        const result=await fetch("/api/database/orders/status",{method:"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({...input,part:p.part,orderId:o.id,expected:p.stage,status})});
        if(result.status===409){
          dialog.close();await load();alert(t("Order changed. Check the latest status.","تغيّرت حالة الطلب. راجع آخر تحديث."));return;
        }
        if(!result.ok || !(await result.json()).success)throw Error();
        said=t("Saved.","تم الحفظ.");dialog.close();await load();
      }catch{error.textContent=t("Update not confirmed. Check the details and refresh.","لم يتأكد الحفظ. راجع التفاصيل وحدّث الصفحة.");}
      finally{submitting=close.disabled=save.disabled=false;}
    };
    dialog.showModal();
  }
  async function load(){
    if(loading){again=true;return;}
    if(dialog.open)return;
    loading=$("refreshDesk").disabled=true;
    try{
      const res=await fetch("/api/orderdesk/admin",{cache:"no-store"});
      if(!res.ok)throw Error();
      orders=await res.json();controls();render();
    }catch{notice.textContent=t("Could not refresh orders. Retry.","تعذّر تحديث الطلبات. حاول مجدداً.");}
    finally{loading=$("refreshDesk").disabled=false;}
    if(again){again=false;await load();}
  }
  dialog.oncancel=e=>{if(submitting)e.preventDefault();};
  $("refreshDesk").onclick=load;
  $("liveSearch").oninput=()=>{limit=20;selected=null;said="";render();};
  document.addEventListener("agrismart:languagechange",()=>{controls();render();});
  phone.addEventListener("change",render);
  setInterval(()=>{if(!document.hidden&&!submitting)load();},30000);
  load();
})();