const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const script = name=>readFileSync(__dirname+"/../wwwroot/js/"+name+".js","utf8");
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const storage=()=>{
  const data=new Map();
  return { getItem:k=>data.get(k)??null, setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k) };
};
function ui(){
  const elements={};
  const make=()=>({dataset:{},files:[],style:{},value:"",classList:{toggle(){},contains(){return false;}},
    append(){},prepend(){},before(){},add(opt){this.value ||= opt.value;},setAttribute(){},replaceChildren(){},
    querySelectorAll(){return [];},querySelector(){return make();},addEventListener(type,fn){this["on"+type]=fn;}});
  const get=id=>elements[id] ||=make();
  const document={...make(),documentElement:{lang:"en"},getElementById:get,createElement:make};
  const window={location:{protocol:"https:",search:"",pathname:"/Cart/Payment"}};
  return {get,make,document,window,location:window.location,URLSearchParams,
    localStorage:storage(),sessionStorage:storage(),crypto:require("node:crypto").webcrypto};
}
const click={preventDefault(){}};
for(const mode of ["400","500","offline","unconfirmed","recovered","success","retry"])test("COD "+mode,async()=>{
  const c=ui(),cart=JSON.stringify({db_2:{name:"Fig",qty:1,price:15}});
  c.localStorage.setItem("agrismartCart",cart);
  c.get("paymentForm").querySelector=()=>({value:"cod"});
  const ids=[];
  c.fetch=async(url,options)=>{
    if(url.endsWith("/config"))return {ok:true,json:async()=>({})};
    if(!options?.body){
      if(mode!=="recovered")return {ok:false};
      return {ok:true,json:async()=>({id:ids[0],status:"PAID",total:15})};
    }
    const {orderNumber}=JSON.parse(options.body);
    ids.push(orderNumber);
    if(mode==="offline"||mode==="recovered"||mode==="retry"&&ids.length===1)throw Error();
    if(mode==="400"||mode==="500")return {ok:false,status:Number(mode),json:async()=>({})};
    return {ok:true,json:async()=>({success:true,total:15,orderNumber:mode==="unconfirmed"?"invalid":orderNumber})};
  };
  vm.runInNewContext(script("payment"),c);await flush();
  const submit=()=>c.get("paymentForm").onsubmit(click);
  submit();submit();await flush();
  assert.equal(ids.length,1);
  if(mode==="retry"){submit();await flush();assert.equal(ids.length,2);assert.equal(ids[1],ids[0]);}
  const ok=["success","recovered","retry"].includes(mode);
  assert.equal(c.localStorage.getItem("agrismartCart"),ok?"{}":cart);
  assert.equal(c.location.href,ok?"/Cart/OrderComplete":undefined);
  if(!ok)assert.equal(c.get("placeOrderButton").disabled,false);
});
test("Only delivered items, explicit stars, retry after failure and edit",async()=>{
  const c=ui(),get=c.get,stars=[c.make()];stars[0].dataset.star="4";
  get("orderReviewForm").querySelectorAll=s=>s===".star-btn"?stars:[];
  c.Option=class{constructor(label,value){this.value=value;}};
  const values=[];
  c.fetch=async(url,options)=>{
    if(!options?.body)return {ok:true,json:async()=>[]};
    values.push(JSON.parse(options.body));
    return {ok:values.length>1,json:async()=>({id:12})};
  };
  vm.runInNewContext(script("rating-form"),c);
  await c.window.setupRatings({items:[{orderItemId:1,delivered:false},{orderItemId:2,storeOrderId:3,delivered:true}]});
  const submit=()=>get("orderReviewForm").onsubmit(click);
  await submit();assert.equal(values.length,0);
  stars[0].onclick();get("reviewComment").value="thanks";
  await submit();assert.equal(get("reviewComment").value,"thanks");
  await Promise.all([submit(),submit()]);assert.equal(values.length,2);
  assert.equal(values[1].target,2);assert.equal(values[1].rating,4);
  assert.match(get("reviewSaveNotice").textContent,/Verified Purchase/);
  get("reviewComment").value="edited";await submit();
  assert.equal(values[2].target,2);assert.equal(values[2].comment,"edited");
});
test("A payment that arrives after the order was cancelled keeps the cart and shows no success",async()=>{
  const c=ui(),cart=JSON.stringify({db_2:{name:"Fig",qty:1,price:15}});
  c.localStorage.setItem("agrismartCart",cart);
  c.location.search="?stripe_return=success&session_id=cs_test_1";
  c.location.href="/Cart/Payment";
  c.window.history=c.history={replaceState(){}};c.setTimeout=setTimeout;
  c.get("paymentForm").querySelector=()=>({value:"cod"});
  c.fetch=async url=>({ok:true,status:200,json:async()=>url.includes("/stripe/confirm")
    ?{success:true,paid:true,status:"CANCELLED",orderNumber:"AG-LATE1"}:{}});
  vm.runInNewContext(script("payment"),c);
  for(let i=0;i<5;i++)await flush();
  assert.equal(c.localStorage.getItem("agrismartCart"),cart);
  assert.equal(c.localStorage.getItem("agrismartLastOrder"),null);
  assert.match(c.get("paymentNotice").textContent||"",/after this order was cancelled/);
});
