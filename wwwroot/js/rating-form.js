window.setupRatings=async order=>{
  const el=id=>document.getElementById(id);
  const form=el("orderReviewForm"), submit=el("submitReviewBtn"), notice=el("reviewSaveNotice");
  const t=(en,ar)=>document.documentElement.lang==="ar"?ar:en;
  const target=document.createElement("select");
  target.className="review-textarea";
  target.ariaLabel=t("Review for","التقييم لـ");
  form.prepend(target);
  const parts=new Map();
  for(const i of order.items.filter(i=>i.delivered)){
    target.add(new Option(i.name+" · "+i.storeName,"product:"+i.orderItemId));
    parts.set(i.storeOrderId,i.storeName);
  }
  for(const [id,name] of parts){
    target.add(new Option(t("Packaging","التغليف")+" · "+name,"packing:"+id));
    target.add(new Option(t("Delivery","التوصيل")+" · "+name,"delivery:"+id));
  }
  const uploader=document.createElement("input");
  uploader.type="file";uploader.accept="image/jpeg,image/png,image/webp";uploader.multiple=true;
  const label=document.createElement("label");
  label.textContent=t("Up to 3 photos · 5 MB each ","حتى ٣ صور، ٥ ميغابايت لكل صورة ");
  const preview=document.createElement("div");
  label.append(uploader,preview);
  form.querySelector(".review-submit-wrap").before(label);
  const show=message=>{notice.hidden=false;notice.textContent=message;};
  const stars=[...form.querySelectorAll(".star-btn")], tags=[...form.querySelectorAll(".review-tag")];
  let rating=0,photos=[],reviews=[],ready=false;
  function rate(value){
    rating=value;
    el("selectedStarRating").value=value;
    stars.forEach(b=>{b.classList.toggle("is-active",Number(b.dataset.star)<=value);b.setAttribute("aria-pressed",Number(b.dataset.star)===value);});
    el("starRatingText").textContent=value?value+" / 5":t("Select rating","اختر عدد النجوم");
  }
  stars.forEach(b=>b.onclick=()=>rate(Number(b.dataset.star)));
  tags.forEach(b=>b.onclick=()=>b.classList.toggle("is-selected"));
  function draw(){
    preview.replaceChildren();
    photos.forEach((src,i)=>{
      const img=new Image(76);img.src=src;
      const remove=document.createElement("button");remove.type="button";remove.textContent="×";
      remove.onclick=()=>{photos.splice(i,1);draw();};
      preview.append(img,remove);
    });
  }
  function select(){
    const r=reviews.find(r=>r.kind+":"+r.target===target.value);
    rate(r?.rating||0);
    tags.forEach(b=>b.classList.remove("is-selected"));
    el("reviewComment").value=r?.comment||"";
    photos=JSON.parse(r?.photos||"[]");
    draw();uploader.value="";notice.hidden=true;
    el("reviewStatusPill").hidden=!r;
    submit.querySelector("span").textContent=r?t("Update review","تعديل التقييم"):t("Submit review","إرسال التقييم");
  }
  target.onchange=select;
  async function convert(file){
    if(file.size>5242880 || !["image/png","image/jpeg","image/webp"].includes(file.type))throw Error();
    const img=await createImageBitmap(file);
    const canvas=document.createElement("canvas"), scale=Math.min(1,720/Math.max(img.width,img.height));
    canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
    canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);img.close();
    const data=canvas.toDataURL("image/jpeg",0.75);
    if(data.length>350000)throw Error();
    return data;
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    if(!ready || submit.disabled)return;
    if(!rating)return show(t("Choose 1–5 stars","اختر من نجمة إلى خمس"));
    submit.disabled=target.disabled=true;
    try{
      const [kind,id]=target.value.split(":");
      const comment=[el("reviewComment").value.trim(),...tags.filter(b=>b.classList.contains("is-selected")).map(b=>b.dataset.tag)].filter(Boolean).join(" · ");
      if(comment.length>2500)return show(t("Comment too long","التعليق طويل جداً"));
      let images;
      try{
        if(photos.length+uploader.files.length>3)throw Error();
        images=photos.concat(await Promise.all([...uploader.files].map(convert)));
      }catch{return show(t("Choose up to 3 smaller JPG, PNG or WebP photos","اختر حتى ٣ صور أصغر بصيغة JPG أو PNG أو WebP"));}
      const data={kind,target:Number(id),rating,comment,photos:images};
      const res=await fetch("/api/reviews",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
      if(!res.ok)return show(res.status===401?t("Sign in again","سجّل الدخول من جديد"):t("Unable to save. Check delivery and retry.","تعذّر الحفظ. تأكد من التسليم وأعد المحاولة."));
      await res.json();
      reviews.unshift({...data,photos:JSON.stringify(images)});
      select();show(t("Review saved · Verified Purchase","تم حفظ التقييم · شراء موثّق"));
    }catch{show(t("Connection failed. Try again.","تعذّر الاتصال. حاول مجدداً."));}
    finally{submit.disabled=target.disabled=false;}
  };
  submit.disabled=true;
  try{
    const res=await fetch("/api/reviews/mine",{cache:"no-store"});
    if(!res.ok)throw Error();
    reviews=await res.json();select();ready=true;submit.disabled=false;
  }catch{show(t("Reload to retrieve your reviews","أعد تحميل الصفحة لاسترجاع تقييماتك"));}
};
