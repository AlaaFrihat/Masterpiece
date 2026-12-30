(()=>{
  const $=id=>document.getElementById(id);
  const t=(en,ar)=>document.documentElement.lang==="ar"?ar:en;
  const rows=$("stockRows"),tabs=$("stockSources"),query=$("stockQuery"),group=$("stockCategory");
  const dialog=$("deskDialog"),notice=$("stockNotice"),pages=$("stockPages");
  let source="warehouse",page=0,products=[],categories=[];
  function add(parent,tag,text="",style=""){
    const node=document.createElement(tag);node.textContent=text;node.className=style;parent.append(node);return node;
  }
  function button(root,label,action){
    const b=add(root,"button",label);b.type="button";b.onclick=action;return b;
  }
  function render(){
    rows.replaceChildren();tabs.replaceChildren();pages.replaceChildren();
    for(const [key,name] of [["warehouse",t("AgriSmart warehouse","مستودع أجري سمارت")],["nursery",t("Nurseries","المشاتل")],["all",t("All products","كل المنتجات")]]){
      const b=button(tabs,name,()=>{source=key;page=0;render();});
      b.setAttribute("aria-pressed",source===key);
    }
    const result=products.filter(p=>(source==="all"||p.warehouse===(source==="warehouse"))&&
      (!group.value||p.categoryId===Number(group.value))&&[p.name,p.nameAr,p.store,p.id].join(" ").toLowerCase().includes(query.value.trim().toLowerCase()));
    notice.textContent=result.length+t(" products"," منتج");
    if(page*10>=result.length)page=0;
    for(const p of result.slice(page*10,page*10+10)){
      const row=add(rows,"article","","delivery-order desk-line");
      const label=add(row,"div");
      add(label,"strong",t(p.name,p.nameAr||p.name));
      add(label,"small","#"+p.id+" · "+p.category);
      add(row,"span",p.warehouse?t("AgriSmart warehouse","مستودع أجري سمارت"):p.store,p.warehouse?"pill warehouse":"pill");
      add(row,"b","$"+p.price.toFixed(2));
      add(row,"span",t("Stock ","المخزون ")+p.stock+(p.status==="ACTIVE"?"":t(" · Hidden"," · مخفي")));
      if(p.warehouse)button(row,t("Edit","تعديل"),()=>editor(p));
    }
    if(page)button(pages,t("Previous","السابق"),()=>{page--;render();});
    if((page+1)*10<result.length)button(pages,t("Next","التالي"),()=>{page++;render();});
  }
  function editor(p){
    dialog.replaceChildren();
    const form=add(dialog,"form");add(form,"h2",t("AgriSmart warehouse","مستودع أجري سمارت"));
    function input(key,name,type="text",required=false){
      const el=add(add(form,"label",name),"input");
      el.type=type;el.name=key;el.required=required;el.value=p?.[key]??"";
      el.maxLength=key==="image"?1000:200;
      return el;
    }
    input("name",t("Product name","اسم المنتج"),"text",true);
    input("nameAr",t("Arabic name","الاسم العربي"));
    const category=add(add(form,"label",t("Category","التصنيف")),"select");
    category.required=true;
    for(const c of categories)category.add(new Option(t(c.name,c.nameAr||c.name),c.id));
    if(p){
      if(!categories.some(c=>+c.id===p.categoryId))category.add(new Option(p.category,p.categoryId));
      category.value=p.categoryId;
    }
    const price=input("price",t("Price ($)","السعر ($)"),"number",true);price.step="0.01";price.min="0.01";
    const stock=input("stock",t("Available units","الكمية المتاحة"),"number",true);stock.min="0";
    input("image",t("Image URL","رابط الصورة"));
    const active=input("active",t("Visible in shop","ظاهر في المتجر"),"checkbox");
    active.checked=!p||p.status==="ACTIVE";
    const error=add(form,"p");error.role="alert";
    const actions=add(form,"div","","actions");
    const close=button(actions,t("Back","عودة"),()=>dialog.close());
    const save=add(actions,"button",t("Save","حفظ"),"primary");save.type="submit";
    form.onsubmit=async e=>{
      e.preventDefault();if(save.disabled)return;
      const body={...Object.fromEntries(new FormData(form)),categoryId:+category.value,stock:+stock.value,price:+price.value,
        active:active.checked,previousStock:p?.stock,updatedAt:p?.updatedAt};
      save.disabled=close.disabled=true;
      try{
        const res=await fetch("/api/warehouse"+(p?"/"+p.id:""),{method:p?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
        if(res.status===409){error.textContent=t("Duplicate name or stock changed. Refresh and check.","الاسم مكرر أو تغيّر المخزون. حدّث الصفحة وتحقق.");return;}
        if(!res.ok)throw Error();
        dialog.close();source="warehouse";query.value=body.name;page=0;await load();
      }catch{error.textContent=t("Save failed. Check the fields.","تعذّر الحفظ. راجع الحقول.");}
      finally{save.disabled=close.disabled=false;}
    };
    dialog.showModal();
  }
  async function load(){
    try{
      [products,categories]=await Promise.all(["/api/categories/inventory","/api/categories"].map(async path=>{
        const res=await fetch(path,{cache:"no-store"});if(!res.ok)throw Error();return res.json();
      }));
      group.replaceChildren(new Option(t("All categories","كل التصنيفات"),""));
      for(const c of categories)group.add(new Option(t(c.name,c.nameAr||c.name),c.id));
      render();
    }catch{notice.textContent=t("Unable to load stock","تعذّر تحميل المخزون");}
  }
  $("addWarehouseItem").onclick=()=>editor(null);
  query.oninput=group.onchange=()=>{page=0;render();};
  $("inventorySearch")?.addEventListener("input",e=>{query.value=e.target.value;query.oninput();});
  document.addEventListener("agrismart:languagechange",load);
  load();
})();