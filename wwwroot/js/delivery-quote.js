(() => {
  const $=id=>document.getElementById(id);
  const tr=(en,ar)=>document.documentElement.lang==="ar"?ar:en;
  const key="agriDeliveryRegion";
  const state=$("state");
  const profile=window.agriProfile||fetch("/api/operations/public",{cache:"no-store"}).then(r=>r.ok?r.json():null).catch(()=>null);
  const money=n=>"$"+Number(n).toFixed(2);
  let version=0, current=null, select, note, refresh;
  function controls(prefix){
    if(select)return;
    select=state||document.createElement("select");
    if(!state){
      const label=document.createElement("label");
      label.style.cssText="display:block;margin:12px 0;font-size:13px;font-weight:600";
      label.textContent=tr("Delivery governorate","محافظة التوصيل");
      select.style.cssText="display:block;width:100%;border:1px solid #bed4c5;padding:9px;border-radius:8px;margin-top:5px;background:white;color:#123a2a";
      select.setAttribute("aria-label",label.textContent);label.append(select);
      $(prefix+"Subtotal").parentElement.before(label);
    }else{
      const title=document.querySelector('label[for="state"]');
      if(title)title.textContent=tr("Delivery governorate*","محافظة التوصيل*");
    }
    note=document.createElement("div");
    note.setAttribute("role","status");
    note.style.cssText="font-size:13px;line-height:1.6;margin:10px 0;white-space:pre-line";
    $(prefix+"Total").parentElement.after(note);
    select.addEventListener("change",()=>{sessionStorage.setItem(key,select.value);refresh();});
  }
  async function render(prefix,items,coupon,button){
    const stamp=++version;
    current=null;
    controls(prefix);
    refresh=()=>render(prefix,items,coupon,button);
    button.disabled=true;
    if(!items.length){note.textContent="";return;}
    for(const part of ["Shipping","Taxes","Total"])$(prefix+part).textContent="…";
    note.textContent=tr("Checking delivery…","جارٍ حساب التوصيل…");
    try{
      const p=await profile;
      if(stamp!==version)return;
      if(!p)throw Error(tr("Reload to check delivery.","أعد تحميل الصفحة لحساب التوصيل."));
      if(!select.dataset.regions){
        const raw=sessionStorage.getItem(key)||select.value||localStorage.getItem("agrismartPreferredCity");
        const region=({AMM:"Amman",ZAR:"Zarqa",IRB:"Irbid",AQB:"Aqaba"})[raw]||raw;
        select.replaceChildren();
        for(const [en,ar] of Object.entries(p.regions))select.add(new Option(tr(en,ar),en));
        select.value=Object.hasOwn(p.regions,region)?region:"Amman";
        select.dataset.regions="1";
      }
      const region=select.value;
      sessionStorage.setItem(key,region);
      const response=await fetch("/api/database/quote",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({region,couponCode:coupon?.code||"",items:items.map(i=>({
          id:String(i.id||""),productId:Number(i.productId)||0,name:i.name,qty:Number(i.qty)
        }))})});
      const data=await response.json();
      if(stamp!==version)return;
      if(!response.ok)throw Error(data.message||tr("Check cart details.","تحقق من السلة."));
      const q=data.quote;
      for(const [field,value] of Object.entries({Subtotal:data.subtotal,Shipping:q.shipping,Taxes:q.tax,Total:q.total,Discount:data.discount})){
        const el=$(prefix+field);
        if(el)el.textContent=(field==="Discount"?"−":"")+money(value);
      }
      const messages=[];
      if(q.carrier)messages.push(tr("Delivery via ","التوصيل عبر ")+q.carrier);
      if(q.freeFrom!=null && q.shipping>0)messages.push(tr("Free delivery from ","التوصيل مجاني من ")+money(q.freeFrom));
      if(data.showJod)messages.push("≈ "+(q.total*data.jodPerUsd).toFixed(3)+" JOD · "+tr("Charged in USD","الدفع بالدولار"));
      note.style.color="#176043";note.textContent=messages.join("\n");
      current=q;button.disabled=false;
    }catch(e){
      if(stamp!==version)return;
      for(const part of ["Shipping","Taxes","Total"])$(prefix+part).textContent="—";
      note.style.color="#a83221";note.textContent=e.message;
    }
  }
  window.agriQuote={render,get current(){return current;}};
})();
