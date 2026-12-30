const test=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const js=fs.readFileSync(__dirname+"/../wwwroot/js/admin-live.js","utf8");
class Element{
  constructor(tag){this.tag=tag;this.children=[];this.value="";}
  append(child){this.children.push(child);}
  add(option){this.append(option);}
  setAttribute(key,value){this[key]=value;}
  replaceChildren(){this.children=[];}
  all(){return [this,...this.children.flatMap(c=>c.all())];}
  text(){return this.all().map(c=>c.textContent).join(" ");}
  showModal(){this.open=true;}
  close(){this.open=false;}
}
const setup=async()=>{
  const els={},at=id=>els[id]??=new Element(id);
  const part={items:[{name:"Fig",qty:1,price:12}],payment:"UNCOLLECTED",store:"Nursery",total:12,stage:"NEW"};
  const order={id:"AG-1",method:"COD",created:"2026-12-29T08:00:00Z",orderStatus:"PAID",customer:"Buyer",parts:[
    {...part,warehouse:true,part:1,store:"AgriSmart Warehouse"},{...part,warehouse:false,part:2,stage:"READY",total:18}
  ]};
  const document={documentElement:{lang:"en"},getElementById:at,createElement:tag=>new Element(tag),addEventListener(){}};
  const writes=[];
  const fetch=async(url,options)=>{
    if(options.body)writes.push(JSON.parse(options.body));
    return {ok:true,json:async()=>options.body?{success:true}:[order]};
  };
  vm.runInNewContext(js,{document,fetch,Option:Element,FormData:class extends Map{constructor(form){super(form.all().filter(f=>f.name).map(f=>[f.name,f.value]));}},setInterval(){}});
  await new Promise(resolve=>setImmediate(resolve));
  return {at,writes,click:text=>Object.values(els).flatMap(el=>el.all()).find(c=>c.tag==="button"&&c.textContent===text).onclick()};
};
test("Mixed order counts once, each tab sums only its own part",async()=>{
  const {at,click}=await setup();
  const metrics=()=>at("deskMetrics").text();
  assert.match(metrics(),/Orders 1 .*\$30.00/);
  assert.equal(at("deskResults").children.length,1);
  click("Nurseries");assert.match(metrics(),/\$18.00/);assert.doesNotMatch(at("deskResults").text(),/Start packing/);
  click("AgriSmart warehouse");assert.match(metrics(),/\$12.00/);assert.doesNotMatch(at("deskResults").text(),/Assign carrier/);
  assert.equal(at("deskResults").all().find(e=>e.tag==="a").href,"/Admin/Invoice?part=1");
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