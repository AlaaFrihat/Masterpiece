(()=>{
  const $=id=>document.getElementById(id),form=$("opsForm"),tabs=$("opsTabs"),msg=$("opsMessage");
  const save=$("opsSave"),undo=$("opsUndo"),search=$("settingsSearch");
  const t=(en,ar)=>document.documentElement.lang==="ar"?ar:en;
  let source,p,changes,active=0,busy=false,dirty=false;
  function add(parent,tag,text="",cls=""){
    const n=document.createElement(tag);n.textContent=text;n.className=cls;parent.append(n);return n;
  }
  function button(parent,text,onClick,cls=""){
    const b=add(parent,"button",text,cls);b.type="button";b.onclick=onClick;return b;
  }
  function message(text,error=false){msg.textContent=text;msg.dataset.error=String(error);}
  function mark(value=true){
    dirty=value;save.disabled=undo.disabled=busy||!dirty;
    if(dirty)message(t("Unsaved changes","تغييرات غير محفوظة"));
  }
  function card(section,title,caption,wide=false){
    const a=add(section,"article","",wide?"wide":"");add(a,"h2",title);
    if(caption)add(a,"p",caption);return a;
  }
  function field(parent,label,obj,key,type="text",max=100,optional=false){
    const el=add(add(parent,"label",label),"input");
    el.type=type;el.required=!optional;el.value=obj[key]??"";
    if(type==="number"){
      el.step="0.01";el.min="0";el.max=String(max);el.dir="ltr";
    }else el.maxLength=max;
    el.oninput=()=>{obj[key]=type==="number"?(el.value===""?null:Number(el.value)):el.value;mark();};
    return el;
  }
  function toggle(parent,label,obj,key,callback){
    const row=add(parent,"label","","ops-row");add(row,"span",label);
    const c=add(row,"input");c.type="checkbox";c.checked=obj[key];
    c.onchange=()=>{obj[key]=c.checked;mark();callback?.(c.checked);};return c;
  }
  function select(parent,text,options,value,callback){
    const row=add(parent,"label","","ops-row");add(row,"span",text);
    const el=add(row,"select");
    for(const [key,label] of Object.entries(options))el.add(new Option(label,key));
    el.value=value;el.onchange=()=>{callback(el.value);mark();};return el;
  }
  function show(index){
    active=index;
    const term=search?.value.toLowerCase().trim();
    [...form.children].forEach((sec,i)=>{
      let matches=false;
      for(const a of sec.children){
        const words=a.textContent+" "+[...a.querySelectorAll("input")].map(x=>x.value).join(" ");
        a.hidden=!!term&&!words.toLowerCase().includes(term);matches||=!a.hidden;
      }
      sec.hidden=term?!matches:i!==index;
      tabs.children[i].setAttribute("aria-current",String(!term&&i===index));
    });
  }
  function render(){
    tabs.replaceChildren();form.replaceChildren();
    $("opsTitle").textContent=t("Platform & operations","إعدادات المنصة والعمليات");
    $("opsVersion").textContent=p.name+"  /  "+t("Revision ","نسخة ")+p.revision;
    save.textContent=t("Save changes","حفظ التعديلات");undo.textContent=t("Discard","إلغاء التعديلات");
    const sections=[t("Platform","المنصة"),t("Warehouse","المستودع"),t("Delivery","التوصيل"),t("Nurseries","المشاتل"),t("Payments & tax","الدفع والضريبة"),t("Team & alerts","الفريق والتنبيهات")].map((title,i)=>{
      button(tabs,title,()=>{if(search)search.value="";show(i);});
      return add(form,"section");
    });
    const [general,warehouse,delivery,nurseries,payment,team]=sections;
    const profile=card(general,t("Store profile","معلومات المنصة"),t("Public details for customers.","معلومات تظهر للزبائن."));
    const logo=add(profile,"img");logo.src=p.logo;logo.alt=p.name;
    field(profile,t("Platform name","اسم المنصة"),p,"name","text",80);
    const path=field(profile,t("Logo file under /assets/","مسار الشعار تحت /assets/"),p,"logo","text",300);
    path.onchange=()=>{if(/^\/assets\/[\w/-]+\.(svg|png|jpg|jpeg|webp)$/.test(p.logo))logo.src=p.logo;};
    field(profile,t("Customer email","بريد التواصل"),p,"email","email",200,true);
    field(profile,t("Telephone","الهاتف"),p,"phone","tel",35,true);
    const history=card(general,t("Save history","سجل الحفظ"),t("Last ten revisions · Amman time","آخر عشر نسخ بتوقيت عمّان"));
    if(!source.history.length)add(history,"p",t("Using original settings","الإعدادات الأصلية قيد الاستخدام"));
    for(const h of source.history){
      const row=add(history,"div","","ops-row");
      add(row,"strong","#"+h.revision+" · "+h.fullName);
      add(row,"small",new Date(h.savedUtc.replace(/Z?$/,"Z")).toLocaleString(undefined,{timeZone:"Asia/Amman"}));
    }
    const wh=card(warehouse,t("AgriSmart warehouse","مستودع أجري سمارت"),t("One warehouse, separate from partner inventory.","مستودع واحد مستقل عن مخزون المشاتل."));
    field(wh,t("City","المدينة"),p,"city","text",100);
    field(wh,t("Address","العنوان"),p,"address","text",300,true);
    field(wh,t("Alert at or below (units)","التنبيه عند هذه الكمية أو أقل"),p,"lowStock","number",100000).step="1";
    const pickup=card(warehouse,t("Pickup instructions","تعليمات الاستلام"),t("Shared with the nursery on its Orders page.","تظهر للمشتل في صفحة الطلبات."));
    field(pickup,t("Packing and handover","التجهيز والتسليم"),p,"pickup","text",400,true);
    const companies=card(delivery,t("Delivery companies","شركات التوصيل"),t("With no companies, delivery stays free and assignment is manual. Once configured, only covered regions are available. The lowest eligible fee applies once per order after discounts. Leave the free threshold blank to disable it.","دون شركات يبقى التوصيل مجانياً والتعيين يدوياً. عند إضافة شركات يُتاح الطلب للمحافظات المغطاة فقط. تُطبق أقل أجرة مرة واحدة بعد الخصم. اترك حد التوصيل المجاني فارغاً لتعطيله."),true);
    button(companies,t("+ Add company","+ إضافة شركة"),()=>{
      p.companies.push({name:"",enabled:true,rates:[]});mark();if(search)search.value="";active=2;render();
      delivery.lastElementChild.querySelector("input").focus();
    },"ops-primary");
    p.companies.forEach((c,i)=>{
      const box=card(delivery,c.name||t("New company","شركة جديدة"),"",true);
      field(box,t("Company name","اسم الشركة"),c,"name","text",120);
      toggle(box,t("Enabled","مفعّلة"),c,"enabled");
      for(const [region,ar] of Object.entries(source.regions)){
        const row=add(box,"div","","ops-rate");
        const existing=c.rates.find(r=>r.region===region);
        const rate=existing||{region,fee:0,freeFrom:null};
        const state={checked:!!existing};
        toggle(row,t(region,ar),state,"checked",enabled=>{
          if(enabled)c.rates.push(rate);else c.rates=c.rates.filter(r=>r.region!==region);
          fee.disabled=free.disabled=!enabled;
        });
        const fee=field(row,t("Fee ($)","الأجرة ($)"),rate,"fee","number",100000);
        const free=field(row,t("Free from ($)","مجاني بدءاً من ($)"),rate,"freeFrom","number",10000000,true);
        fee.disabled=free.disabled=!existing;
      }
      button(box,t("Remove from draft","إزالة من المسودة"),()=>{p.companies.splice(i,1);mark();render();});
    });
    const fee=card(nurseries,t("Partner policy","سياسة الشركاء"),t("Commission applies to new partner sales after discounts, excluding delivery and taxes.","تُحسب عمولة المبيعات الجديدة للمشاتل بعد الخصم وقبل التوصيل والضريبة."));
    toggle(fee,t("Accept new applications","فتح طلبات التسجيل"),p,"acceptApplications");
    field(fee,t("Commission (%)","نسبة العمولة (%)"),p,"commission","number");
    const names={APPROVED:t("Active","مفعّل"),PENDING:t("Awaiting approval","بانتظار الموافقة"),SUSPENDED:t("Suspended","معلّق"),REJECTED:t("Rejected","مرفوض")};
    for(const s of new Map(source.stores.map(s=>[s.merchantId,s])).values()){
      const options={[s.approvalStatus]:names[s.approvalStatus]};
      if(s.approvalStatus==="APPROVED")options.SUSPENDED=names.SUSPENDED;
      if(["PENDING","SUSPENDED"].includes(s.approvalStatus))options.APPROVED=names.APPROVED;
      select(fee,s.storeName,options,changes[s.merchantId]||s.approvalStatus,v=>changes[s.merchantId]=v);
    }
    const totals=card(nurseries,t("Delivered sales","مبيعات الطلبات المسلّمة"),t("All time · Commission starts with this update. Earlier orders retain their amounts.","كل الفترات · يبدأ احتساب العمولة مع التحديث وتبقى مبالغ الطلبات السابقة محفوظة."));
    const nursery=source.totals.find(x=>!x.warehouse);
    for(const [label,value] of [[t("Warehouse sales","مبيعات المستودع"),source.totals.find(x=>x.warehouse)?.sales],[t("Partner sales","مبيعات المشاتل"),nursery?.sales],[t("Commission income","دخل العمولات"),nursery?.fees]]){
      add(totals,"small",label);add(totals,"div","$"+(value||0).toFixed(2),"ops-number");
    }
    const methods=card(payment,t("Payment options","طرق الدفع"),t("Online checkout also requires configured provider credentials on the server.","الدفع الإلكتروني يتطلب إعداد بيانات المزود على الخادم."));
    toggle(methods,t("Cash on delivery","الدفع عند الاستلام"),p,"cod");
    const unavailable=t(" · Not configured"," · غير مهيّأ");
    toggle(methods,"Stripe"+(source.stripeReady?"":unavailable),p,"card");
    toggle(methods,"PayPal"+(source.paypalReady?"":unavailable),p,"payPal");
    toggle(methods,t("Allow customers to cancel new COD orders before preparation","السماح للزبون بإلغاء الدفع عند الاستلام قبل التجهيز"),p,"allowCancel");
    const expiry=field(methods,t("Unpaid timeout (35–1440 min)","مهلة الدفع بالدقائق (35–1440)"),p,"timeoutMinutes","number",1440);
    expiry.min="35";expiry.step="1";
    const tax=card(payment,t("Tax & currency","الضريبة والعملة"),t("Tax applies to discounted goods. Checkout and settlement remain in USD.","تُحسب الضريبة على المنتجات بعد الخصم. الدفع والتسوية بالدولار."));
    field(tax,t("Tax (%)","الضريبة (%)"),p,"tax","number");
    toggle(tax,t("Show JOD estimate at checkout","عرض ما يعادل المجموع بالدينار"),p,"showJod");
    const fx=field(tax,t("JOD per USD","دينار لكل دولار"),p,"jodPerUsd","number");
    fx.step="0.0001";fx.min="0.0001";
    const members=card(team,t("Staff permissions","صلاحيات الموظفين"),t("Existing admin accounts. Dispatch can update orders. Viewers cannot edit operations. Only full admins can change settings.","حسابات الإدارة الحالية. موظف التوصيل يعدّل الطلبات والمشاهد للقراءة فقط. إعدادات المنصة للمدير الكامل."));
    for(const u of source.users){
      const member=p.team.find(m=>m.userId===u.userId);
      select(members,u.fullName+" · "+u.email,{admin:t("Full admin","مدير كامل"),dispatch:t("Dispatch","إدارة التوصيل"),viewer:t("Viewer","مشاهدة")},member.access,v=>member.access=v).disabled=u.userId===source.me;
    }
    const alerts=card(team,t("Admin notifications","تنبيهات الإدارة"),t("Shown in the notification bell.","تظهر عند فتح جرس التنبيهات."));
    toggle(alerts,t("Order activity","حركة الطلبات"),p,"notifyOrders");
    toggle(alerts,t("Low warehouse stock","نقص مخزون المستودع"),p,"notifyStock");
    toggle(alerts,t("Pending nursery applications","طلبات تسجيل المشاتل"),p,"notifyRegistrations");
    show(active);
  }
  function reset(){
    p=structuredClone(source.policy);changes={};
    p.team=source.users.map(u=>({userId:u.userId,access:p.team.find(m=>m.userId===u.userId)?.access||"admin"}));
    if(search)search.value="";
    render();mark(false);
  }
  async function load(saved=false){
    const res=await fetch("/api/operations",{cache:"no-store"});
    if(!res.ok)throw Error(t("Unable to read settings. Check your permissions.","تعذرت قراءة الإعدادات. تحقق من الصلاحيات."));
    source=await res.json();reset();
    message(saved?t("Changes saved","تم حفظ التعديلات"):"");
  }
  form.onsubmit=e=>e.preventDefault();
  undo.onclick=()=>{reset();message(t("Draft discarded","تم إلغاء التعديلات"));};
  save.onclick=async()=>{
    if(!dirty||busy)return;
    const invalid=form.querySelector("input:invalid,select:invalid");
    if(invalid){
      if(search)search.value="";
      show([...form.children].indexOf(invalid.closest("section")));invalid.reportValidity();return;
    }
    const updates=Object.entries(changes).map(([id,to])=>({merchantId:+id,from:source.stores.find(s=>s.merchantId===+id).approvalStatus,to})).filter(x=>x.from!==x.to);
    let committed=false;
    busy=true;save.disabled=undo.disabled=true;form.inert=true;
    message(t("Saving…","جارٍ الحفظ…"));
    try{
      const res=await fetch("/api/operations",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({policy:p,changes:updates})});
      const body=await res.json().catch(()=>null);
      if(!res.ok||body?.revision!==p.revision+1)throw Error(body?.message||t("Save not confirmed. Reload and check settings.","لم يتأكد الحفظ. حدّث الصفحة وتحقق من الإعدادات."));
      committed=true;dirty=false;await load(true);
      const brand=$("opsBrand");if(brand){brand.src=p.logo;brand.alt=p.name;brand.title=p.name;}
    }catch(e){message(committed?t("Saved. Reload to refresh.","تم الحفظ. أعد تحميل الصفحة."):e.message,true);}
    finally{form.inert=false;busy=false;save.disabled=undo.disabled=!dirty;}
  };
  search?.addEventListener("input",()=>{if(p)show(active);});
  window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue="";}});
  window.addEventListener("agrismart:languagechange",()=>{if(p)render();});
  load().catch(e=>message(e.message,true));
})();
