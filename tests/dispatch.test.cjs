const test=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const js=fs.readFileSync(__dirname+"/../wwwroot/js/admin-live.js","utf8");
class Element{
  constructor(tag,value){this.tag=tag;this.children=[];this.value=value??"";this.dataset={};this.classList={add(){},remove(){}};}
  append(child){child.parentElement=this;this.children.push(child);}
  add(option){this.append(option);}
  setAttribute(key,value){this[key]=value;}
  insertBefore(child,next){this.children.splice(this.children.indexOf(next),0,child);}
  focus(){}
  addEventListener(){}
  replaceChildren(){this.children=[];}
  all(){return [this,...this.children.flatMap(c=>c.all())];}
  text(){return this.all().map(c=>c.textContent).join(" ");}
  showModal(){this.open=true;}
  close(){this.open=false;}
}
const setup=async(answer=()=>({ok:true}),change={},saved=null)=>{
  const els={},at=id=>els[id]??=new Element(id);
  const part={items:[{name:"Fig",qty:1,price:12}],payment:"UNCOLLECTED",store:"Nursery",total:12,stage:"NEW"};
  const order={id:"AG-1",method:"COD",created:"2026-12-29T08:00:00Z",orderStatus:"PAID",customer:"Buyer",region:"Amman",
    carriers:[{name:"Fast",fee:2},{name:"Wide",fee:4}],quotedCarrier:"Fast",parts:[
    {...part,warehouse:true,part:1,store:"AgriSmart Warehouse"},{...part,warehouse:false,part:2,stage:"READY",total:18}
  ],...change};
  const document={documentElement:{lang:"en"},getElementById:at,createElement:tag=>new Element(tag),addEventListener(){}};
  const writes=[];
  const fetch=async(url,options)=>{
    if(options.body)writes.push(JSON.parse(options.body));
    return {status:200,...(options.body?answer(writes.length):{ok:true}),json:async()=>options.body?{success:true}:url.endsWith("/prices")?saved:[order]};
  };
  const window={matchMedia:()=>({matches:false,addEventListener(){}})};
  vm.runInNewContext(js,{document,window,fetch,Option:Element,FormData:class extends Map{constructor(form){super(form.all().filter(f=>f.name).map(f=>[f.name,f.value]));}},setInterval(){}});
  await new Promise(resolve=>setImmediate(resolve));
  const all=()=>Object.values(els).flatMap(el=>el.all());
  const field=(label,tag)=>all().find(c=>c.tag==="label"&&c.textContent===label).all().find(c=>c.tag===tag);
  return {at,writes,field,click:text=>Object.values(els).flatMap(el=>el.all()).find(c=>c.tag==="button"&&c.textContent===text).onclick()};
};
test("Mixed order counts once, each tab sums only its own part",async()=>{
  const {at,field}=await setup();
  const metrics=()=>at("deskMetrics").text();
  assert.match(metrics(),/Orders 1 .*\$30.00/);
  assert.equal(at("deskResults").children.length,2);
  const seller=field("Seller","select"),pick=value=>{seller.value=value;seller.onchange();};
  pick("nursery");assert.match(metrics(),/\$18.00/);assert.equal(at("deskResults").children.length,1);
  pick("warehouse");assert.match(metrics(),/\$12.00/);assert.equal(at("deskResults").children.length,1);
  assert.match(at("deskPanel").text(),/Start packing/);assert.doesNotMatch(at("deskPanel").text(),/Shipping details/);
  assert.equal(at("deskPanel").all().find(e=>e.tag==="a").href,"/Admin/Invoice?part=1");
});
test("Packing submits the selected warehouse part and expected state",async()=>{
  const {at,click,writes}=await setup();
  click("Start packing");
  await at("deskDialog").children[0].onsubmit({preventDefault(){}});
  assert.deepEqual(writes,[{collected:false,part:1,orderId:"AG-1",expected:"NEW",status:"PACKING"}]);
});
test("Search does not count an unrelated source",async()=>{
  const {at}=await setup();
  at("liveSearch").value="Nursery";at("liveSearch").oninput();
  assert.match(at("deskMetrics").text(),/\$18.00/);
  at("liveSearch").value="absent";at("liveSearch").oninput();
  assert.equal(at("deskResults").children.length,0);
});
const shipping=async(answer,change,saved)=>{
  const page=await setup(answer,change,saved),{at}=page;
  at("deskResults").children[1].onclick();
  const form=at("deskPanel").all().find(e=>e.tag==="form");
  const buttons=form.all().filter(e=>e.type==="submit");
  const tracking=page.field("Tracking number","input");
  return {...page,form,type:value=>{tracking.value=value;tracking.oninput();},
    submit:i=>form.onsubmit({preventDefault(){},submitter:buttons[i]})};
};
test("Hand-over saves the company first, then records the pickup",async()=>{
  const {writes,type,submit,form}=await shipping();
  assert.deepEqual(form.all().find(e=>e.tag==="select").children.map(e=>e.value),["","Fast","Wide"]);
  type(" T-1 ");await submit(0);
  assert.equal(writes.length,2);
  const {due,...assign}=writes[0];
  assert.deepEqual(assign,{carrier:"Fast",reference:"T-1",part:2,orderId:"AG-1",expected:"READY",status:"ASSIGN"});
  assert.ok(Date.parse(due)>Date.now());
  assert.deepEqual(writes[1],{part:2,orderId:"AG-1",expected:"READY",status:"IN_TRANSIT"});
});
test("Save only does not record a pickup, and an empty tracking number sends nothing",async()=>{
  const {writes,type,submit}=await shipping();
  type("  ");await submit(1);assert.equal(writes.length,0);
  type("T-1");await submit(1);assert.deepEqual(writes.map(w=>w.status),["ASSIGN"]);
});
test("A rejected company stops the hand-over",async()=>{
  const {writes,type,submit,at}=await shipping(()=>({ok:false,status:409}));
  type("T-1");await submit(0);
  assert.deepEqual(writes.map(w=>w.status),["ASSIGN"]);
  assert.match(at("deskPanel").text(),/order or the company changed/);
});
test("Without saved prices, choose a known company or type another one",async()=>{
  const {writes,type,submit,field}=await shipping(undefined,{carriers:null,quotedCarrier:null});
  const pick=field("Delivery company","select"),typed=field("Company name","input");
  type("T-1");await submit(1);assert.equal(writes.length,0);
  pick.value="Aramex";pick.onchange();assert.equal(typed.parentElement.hidden,true);
  await submit(1);assert.equal(writes[0].carrier,"Aramex");
  pick.value="+";pick.onchange();assert.equal(typed.parentElement.hidden,false);
  typed.value="Local courier";typed.oninput();
  await submit(1);assert.equal(writes[1].carrier,"Local courier");
});
test("The tracking number comes from the order part unless one is saved or typed",async()=>{
  const {writes,submit,type,field}=await shipping();
  assert.equal(field("Tracking number","input").value,"AG-1-2");
  await submit(1);assert.equal(writes[0].reference,"AG-1-2");
  type("COMPANY-9");await submit(1);assert.equal(writes[1].reference,"COMPANY-9");
});
const editor=async(companies,carriers)=>{
  const page=await shipping(undefined,{carriers,quotedCarrier:null},{revision:4,regions:{Amman:"عمّان",Irbid:"إربد",Aqaba:"العقبة"},companies});
  await page.click(carriers?"Edit prices":"Add prices");
  const form=page.at("deskDialog").children[0];
  return {...page,form,set:(label,value)=>{const el=form.all().find(e=>e["aria-label"]===label);el.value=value;(el.oninput||el.onchange)();},
    save:()=>form.onsubmit({preventDefault(){}})};
};
test("One price covers every governorate, except the ones written separately",async()=>{
  const {writes,set,save,form}=await editor([],null);
  await save();assert.equal(writes.length,0);assert.match(form.text(),/at least one company/);
  set("Aramex · All governorates","4,5");
  set("Different price for a governorate","Aqaba");set("Aramex · Aqaba","٦");
  set("Different price for a governorate","Irbid");set("Aramex · Irbid","-");
  assert.match(form.text(),/cannot order from: Irbid/);
  await save();
  assert.deepEqual(JSON.parse(JSON.stringify(writes)),[{revision:4,companies:[{name:"Aramex",enabled:true,rates:[
    {region:"Amman",fee:4.5,freeFrom:null},{region:"Aqaba",fee:6,freeFrom:null}]}]}]);
});
test("Editing keeps the saved free-delivery limits and refuses a wrong price",async()=>{
  const rates=[{region:"Amman",fee:2,freeFrom:50},{region:"Irbid",fee:2,freeFrom:null},{region:"Aqaba",fee:5,freeFrom:null}];
  const {writes,set,save,form}=await editor([{name:"Fast",enabled:true,rates}],[{name:"Fast",fee:2}]);
  set("Fast · All governorates","abc");await save();
  assert.equal(writes.length,0);assert.match(form.text(),/write a price such as/);
  set("Fast · All governorates","3");await save();
  assert.deepEqual(JSON.parse(JSON.stringify(writes[0].companies[0].rates)),[{...rates[0],fee:3},{...rates[1],fee:3},rates[2]]);
});
test("The free-delivery limit covers every company and governorate, and can be cleared",async()=>{
  const rates=["Amman","Irbid","Aqaba"].map(region=>({region,fee:2,freeFrom:null}));
  const {writes,set,save,form,field}=await editor([{name:"Fast",enabled:true,rates}],[{name:"Fast",fee:2}]);
  const limit=field("Free delivery for orders from ($), optional","input"),type=v=>{limit.value=v;limit.oninput();};
  type("x");await save();assert.equal(writes.length,0);assert.match(form.text(),/write an amount such as 49/);
  type("49");await save();assert.deepEqual([...writes[0].companies[0].rates.map(r=>r.freeFrom)],[49,49,49]);
  type("");await save();assert.deepEqual([...writes[1].companies[0].rates.map(r=>r.freeFrom)],[null,null,null]);
});
