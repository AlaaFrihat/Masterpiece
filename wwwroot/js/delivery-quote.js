(() => {
  const $=id=>document.getElementById(id);
  const tr=(en,ar)=>document.documentElement.lang==="ar"?ar:en;
  const key="agriDeliveryRegion";
  const state=$("state");
  const profile=window.agriProfile||fetch("/api/operations/public",{cache:"no-store"}).then(r=>r.ok?r.json():null).catch(()=>null);
  const money=n=>"$"+Number(n).toFixed(2);
  // Inside an Arabic sentence the amount is isolated, or the $ sign moves to the wrong side.
  const inline=text=>tr(text,"\u2066"+text+"\u2069");
  const limit=n=>inline("$"+(Number.isInteger(Number(n))?Number(n):Number(n).toFixed(2)));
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
  // Lists the governorates and picks the one the customer chose before.
  function fill(list,regions){
    const raw=sessionStorage.getItem(key)||list.value||localStorage.getItem("agrismartPreferredCity");
    const region=({AMM:"Amman",ZAR:"Zarqa",IRB:"Irbid",AQB:"Aqaba"})[raw]||raw;
    list.replaceChildren();
    for(const [en,ar] of Object.entries(regions))list.add(new Option(tr(en,ar),en));
    list.value=Object.hasOwn(regions,region)?region:"Amman";
    list.dataset.regions="1";
  }
  const ask=body=>fetch("/api/database/quote",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})
    .then(async r=>({status:r.status,data:await r.json()})).catch(()=>({status:0,data:{}}));
  // What the order would hold if this product were added to the signed-in customer's cart.
  function basket({stock,...item}){
    const cart=window.AgrismartAuth?.currentUser?.()?window.readCartForCurrentUser?.()||{}:{};
    const items=Object.entries(cart).filter(([,i])=>i&&Number(i.qty)>0)
      .map(([id,i])=>({id,productId:Number(i.productId)||0,name:i.name,qty:Number(i.qty)}));
    if(!items.length)return null;
    const same=items.find(i=>i.id===item.id);
    if(same)same.qty=Math.max(same.qty,Math.min(same.qty+item.qty,stock||Infinity));
    else items.push(item);
    let couponCode="";
    try{couponCode=JSON.parse(localStorage.getItem("agrismartAppliedCoupon")||"null")?.code||"";}catch{}
    return {items,couponCode};
  }
  // Delivery price on a product page, counting what is already in the cart.
  function product(box,item){
    const list=box.querySelector("select"),fee=box.querySelector("[data-fee]"),total=box.querySelector("[data-total]");
    const row=total.parentElement,why=box.querySelector("[data-why]");
    let turn=0;
    async function update(){
      const stamp=++turn,p=await profile;
      if(!p||stamp!==turn)return;
      fill(list,p.regions);
      for(const el of box.querySelectorAll("[data-text-en]"))el.textContent=tr(el.dataset.textEn,el.dataset.textAr);
      const {stock,...one}=item(),order=basket({stock,...one}),region=list.value;
      const [{status,data},whole]=await Promise.all([ask({region,items:[one]}),order&&ask({region,...order})]);
      if(stamp!==turn)return;
      const quote=status===200?data.quote:null;
      const uncovered=status===400&&/governorate/.test(data.message||"");
      // Any other answer means this product cannot be priced now, so nothing is promised here.
      box.hidden=!quote&&!uncovered;
      row.style.display=quote?"":"none";
      const all=whole?.status===200?whole.data:data,shipping=quote?all.quote.shipping:0,from=quote?all.quote.freeFrom:null;
      fee.textContent=quote?(shipping>0?money(shipping):tr("Free","مجاني")):tr("Not available","غير متاح");
      total.textContent=quote?money(quote.total-quote.shipping+shipping):"";
      const sum=all===data?0:all.subtotal-all.discount;
      why.textContent=from==null?"":shipping===0&&quote.shipping>0&&sum>=from
        ?tr("Your cart with this plant comes to "+money(sum)+", and delivery is free from "+limit(from),
          "سلتك مع هذه النبتة "+inline(money(sum))+"، والتوصيل مجاني من "+limit(from))
        :tr("Free delivery for orders from ","توصيل مجاني للطلبات من ")+limit(from);
    }
    list.onchange=()=>{sessionStorage.setItem(key,list.value);update();};
    document.addEventListener("agrismart:languagechange",()=>setTimeout(update,60));
    window.addEventListener("agrismart:cartchange",update);
    update();
    return update;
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
      if(!select.dataset.regions)fill(select,p.regions);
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
      if(q.shipping===0){
        const cell=$(prefix+"Shipping");
        cell.textContent=tr("Free","مجاني");
        if(q.freeFrom!=null&&data.subtotal-data.discount>=q.freeFrom){
          const reason=document.createElement("small");
          reason.style.cssText="display:block;font-weight:400;font-size:12px;opacity:.75";
          reason.textContent=tr("Your order is "+limit(q.freeFrom)+" or more","طلبك "+limit(q.freeFrom)+" أو أكثر");
          cell.style.textAlign="end";cell.append(reason);
        }
      }
      const messages=[];
      if(q.carrier)messages.push(tr("Delivery via ","التوصيل عبر ")+q.carrier);
      if(q.freeFrom!=null && q.shipping>0)messages.push(tr("Free delivery for orders from ","توصيل مجاني للطلبات من ")+limit(q.freeFrom));
      if(data.showJod)messages.push("≈ "+(q.total*data.jodPerUsd).toFixed(3)+" JOD · "+tr("Charged in USD","الدفع بالدولار"));
      note.className="delivery-note";note.textContent=messages.join(" · ");
      current=q;button.disabled=false;
    }catch(e){
      if(stamp!==version)return;
      for(const part of ["Shipping","Taxes","Total"])$(prefix+part).textContent="—";
      note.className="delivery-note delivery-note--error";note.textContent=e.message;
    }
  }
  document.addEventListener("agrismart:languagechange",()=>setTimeout(()=>refresh?.(),60));
  window.agriQuote={render,product,get current(){return current;}};
})();
