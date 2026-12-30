(()=>{
  const by=id=>document.getElementById(id);
  const t=(en,ar)=>document.documentElement.lang==="ar"?ar:en;
  const failed=()=>t("Unable to complete request. Retry.","تعذّر إكمال العملية. حاول مجدداً.");
  const empty=()=>t("No reviews yet","لا توجد تقييمات بعد");
  const add=(root,tag,value="")=>{
    const el=document.createElement(tag);
    el.textContent=value;
    root.append(el);return el;
  };
  const button=(root,label,fn)=>{
    const el=add(root,"button",label);
    el.type="button";
    el.style.cssText="padding:.45rem .8rem;margin:.3rem;border:1px solid #769d87;border-radius:1rem;cursor:pointer";
    el.onclick=async()=>{
      el.disabled=true;
      try{await fn();}catch{alert(failed());}finally{el.disabled=false;}
    };
  };
  async function request(path,data){
    const res=await fetch("/api/"+path,data===undefined?{cache:"no-store"}:{
      method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)
    });
    if(!res.ok)throw Error();
    if(res.headers.get("content-type")?.includes("json"))return res.json();
  }
  function card(root){
    const box=add(root,"article");
    box.style.cssText="padding:16px;margin:8px 0;border:1px solid #91ad993d;border-radius:14px;overflow-wrap:anywhere;line-height:1.7";
    return box;
  }
  const average=rows=>rows.length?"★ "+(rows.reduce((a,r)=>a+r.rating,0)/rows.length).toFixed(1)+" ("+rows.length+")":empty();
  function review(root,r,mode){
    const box=card(root);
    add(box,"strong",[r.storeName,r.label,"★ "+r.rating+"/5",t("Verified Purchase","شراء موثّق")].filter(Boolean).join(" · "));
    add(box,"p",r.comment);
    JSON.parse(r.photos).forEach(src=>{const img=add(box,"img");img.src=src;img.width=130;img.loading="lazy";img.alt=t("Review photo","صورة التقييم");});
    if(r.reply)add(box,"p",t("Seller reply · ","رد التاجر · ")+r.reply);
    const post=async(action,text)=>request("reviews/"+r.id+"/"+action,{text});
    if(mode==="merchant"){
      button(box,t("Reply","الرد"),async()=>{
        const text=prompt(t("Your reply","ردّك"),r.reply||"");
        if(text!==null){await post("reply",text);await manage();}
      });
      return;
    }
    if(mode==="admin"){
      add(box,"small","#"+r.id+(r.reported?t(" · Open complaint"," · شكوى مفتوحة"):""));
      if(r.hiddenReason)add(box,"p",t("Hidden · ","مخفي · ")+r.hiddenReason);
      button(box,r.hiddenReason?t("Restore","إظهار"):t("Hide","إخفاء"),async()=>{
        const text=r.hiddenReason?null:prompt(t("Reason","سبب الإخفاء"));
        if(!r.hiddenReason && !text?.trim())return;
        await post("moderate",text);await manage();
      });
    }
    button(box,mode==="admin"?t("Open complaint","فتح شكوى"):t("Report","إبلاغ"),async()=>{
      if(!JSON.parse(document.body.dataset.identity||"null"))return alert(t("Sign in to report","سجّل الدخول للإبلاغ"));
      const text=prompt(t("Describe the problem","اشرح المشكلة"));
      if(text?.trim()){
        await post("report",text);
        if(mode==="admin"){await tickets();await manage();}
        alert(t("Report saved","تم تسجيل البلاغ"));
      }
    });
  }
  window.publishedReviews=async(root,summary,query)=>{
    if(!root)return;
    const key=new URLSearchParams(query).toString();
    root.dataset.query=key;
    try{
      const rows=await request("reviews/public?"+key);
      if(root.dataset.query!==key)return;
      root.replaceChildren();
      if(summary)summary.textContent=average(rows);
      if(!rows.length)root.textContent=empty();
      rows.forEach(r=>review(root,r,"public"));
    }catch{root.textContent=failed();if(summary)summary.textContent="—";}
  };
  async function manage(){
    const root=by("reviewGrid")||by("merchantReviews");
    if(!root)return;
    const admin=!!by("reviewGrid");
    try{
      const rows=await request("reviews/manage");
      const published=rows.filter(r=>!r.hiddenReason);
      if(by("reviewKpi"))by("reviewKpi").textContent=average(published);
      root.replaceChildren();root.style.display="block";
      add(root,"strong",average(published));
      if(!rows.length)return;
      const controls=add(root,"div"),list=add(root,"div");
      function select(title,choices){
        const sel=add(controls,"select");sel.ariaLabel=title;
        sel.style.cssText="padding:.55rem;margin:.4rem;max-width:95%;border-radius:.6rem";
        sel.add(new Option(title,""));
        choices.forEach(([value,name])=>sel.add(new Option(name,value)));
        sel.onchange=draw;return sel;
      }
      const stores=select(t("All stores","كل المتاجر"),[...new Map(rows.map(r=>[r.storeId,r.storeName]))]);
      const type=select(t("All types","كل الأنواع"),[["product",t("Product","منتج")],["packing",t("Packaging","تغليف")],["delivery",t("Delivery","توصيل")]]);
      const stars=select(t("All ratings","كل التقييمات"),[1,2,3,4,5].map(n=>[n,n+" ★"]));
      const issues=admin?select(t("All reviews","كل المراجعات"),[["low",t("1–2 stars","نجمة أو نجمتان")],["open",t("Reported","بلاغات مفتوحة")],["hidden",t("Hidden","مخفي")]]):null;
      function draw(){
        list.replaceChildren();
        const filtered=rows.filter(r=>(!stores.value||+stores.value===r.storeId)&&(!type.value||type.value===r.kind)&&
          (!stars.value||+stars.value===r.rating)&&(!issues?.value||{low:r.rating<=2,open:r.reported,hidden:r.hiddenReason}[issues.value]));
        const products=new Map();
        for(const r of filtered.filter(r=>r.kind==="product"&&!r.hiddenReason)){
          const key=r.storeId+":"+(r.productId??r.label);
          if(!products.has(key))products.set(key,[]);
          products.get(key).push(r);
        }
        products.forEach(items=>add(list,"p",items[0].label+" · "+average(items)));
        if(!filtered.length)add(list,"p",empty());
        filtered.forEach(r=>review(list,r,admin?"admin":"merchant"));
      }
      draw();
    }catch{root.textContent=failed();}
  }
  let filter="all";
  async function tickets(){
    const root=by("inquiryList");if(!root)return;
    try{
      const rows=await request("support");
      for(const id of ["inquiryCountBadge","navInquiryBadge"])if(by(id))by(id).textContent=rows.filter(r=>!r.closed).length;
      function render(){
        root.replaceChildren();
        const search=by("inquirySearch")?.value.toLowerCase()||"";
        for(const r of rows){
          if(!({all:true,merchants:r.merchantUserId,customers:!r.merchantUserId,new:!r.closed,replied:r.closed})[filter])continue;
          if(![r.id,r.subject,r.sender,r.email,r.message].join(" ").toLowerCase().includes(search))continue;
          const box=card(root);
          add(box,"strong","#"+r.id+" · "+r.subject+" · "+(r.closed?t("Resolved","مغلق"):t("Open","مفتوح")));
          add(box,"p",[r.sender,r.email,new Date(r.created).toLocaleDateString()].join(" · "));
          add(box,"p",r.message).style.whiteSpace="pre-wrap";
          if(r.extension)add(box,"a",t("Attachment","المرفق")).href="/api/support/"+r.id+"/attachment";
          button(box,r.closed?t("Reopen","إعادة فتح"):t("Resolve","إغلاق"),async()=>{
            await request("support/"+r.id+"/state",!r.closed);await tickets();if(r.reviewId)await manage();
          });
        }
        if(!root.childElementCount)add(root,"p",t("No tickets","لا توجد رسائل"));
      }
      document.querySelectorAll(".inquiry-filter-tabs [data-filter]").forEach(btn=>btn.onclick=()=>{
        filter=btn.dataset.filter;
        btn.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("active",b===btn));render();
      });
      if(by("inquirySearch"))by("inquirySearch").oninput=render;
      render();
    }catch{root.textContent=failed();}
  }
  async function applications(){
    const root=by("pendingApplications");if(!root)return;
    try{
      const rows=await request("support/applications");
      window.dispatchEvent(new CustomEvent("agrismart:applications",{detail:rows}));
      const active=by("approvedApplications"),rejected=by("rejectedApplications");
      const search=by("nurserySearchInput"),city=by("cityFilter");
      for(const box of [root,active,rejected])box.replaceChildren();
      const filter=()=>{
        const term=search?.value.toLowerCase().trim()||"";
        for(const el of document.querySelectorAll("[data-real-merchant]")){
          el.hidden=!el.textContent.toLowerCase().includes(term) || (!!city?.value && city.value!=="all" && !el.dataset.realMerchant.includes(city.value.toLowerCase()));
        }
      };
      if(search)search.oninput=filter;
      if(city)city.onchange=filter;
      for(const r of rows){
        const box=card(r.approvalStatus==="PENDING"?root:r.approvalStatus==="APPROVED"?active:rejected);
        box.dataset.realMerchant=r.city?.toLowerCase()||"";
        add(box,"strong",[r.businessName,r.city,r.phone,r.contactEmail].filter(Boolean).join(" · "));
        add(box,"p",[r.approvalStatus,r.decisionReason].filter(Boolean).join(" · "));
        if(r.approvalStatus!=="PENDING")continue;
        for(const approve of [true,false])button(box,approve?t("Approve","قبول"):t("Reject","رفض"),async()=>{
          const reason=approve?null:prompt(t("Rejection reason","سبب الرفض"));
          if(!approve&&!reason?.trim())return;
          await request("support/applications/"+r.merchantId,{approve,reason});await applications();
        });
      }
      filter();
    }catch{root.textContent=failed();}
  }
  const init=()=>{manage();tickets();applications();};
  document.addEventListener("DOMContentLoaded",init);
  document.addEventListener("agrismart:languagechange",init);
})();
