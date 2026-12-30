using AgrismartMVC.Models;
using static AgrismartMVC.Models.Fulfillment;

int passed=0;
void Check(bool condition,string test)
{
    if(!condition)throw new Exception(test);
    Console.WriteLine($"PASS {test}");
    passed++;
}

var lines=new[]{(seller:11L,price:12.45m),(seller:26L,price:9.50m),(seller:11L,price:8.55m)};
var parts=Split(lines,l=>l.seller,l=>l.price,3.05m).ToArray();
Check(parts.Length==2 && parts[0].Lines.Count==2 && parts[1].Lines.Count==1,"Group each seller once");
Check(parts.All(p=>p.Lines.All(l=>l.seller==p.StoreId)),"No cross-seller items");
Check(parts.Sum(p=>p.Subtotal-p.Discount)==27.45m,"One combined total after discount");
Check(Split(lines.Take(1),l=>l.seller,l=>l.price,0).Single().StoreId==11,"Single warehouse");
Check(Split(lines.Skip(1).Take(1),l=>l.seller,l=>l.price,0).Single().StoreId==26,"Single nursery");
var cents=Split(Enumerable.Range(1,21),i=>i,i=>0.01m,0.12m).ToList();
Check(cents.Sum(p=>p.Discount)==0.12m && cents.All(p=>p.Discount<=p.Subtotal),"Rounding cents across many sellers");
Check(!Allowed("NEW","PACKING",false,true),"Merchant cannot pack warehouse products");
Check(Allowed("NEW","PACKING",true,true),"Admin packs warehouse products");
Check(Allowed("PACKING","READY",false,false),"Nursery can mark its own part ready");
Check(!Allowed("NEW","DELIVERED",true,true),"Cannot skip preparation and pickup");
Check(!Allowed("READY","ASSIGN",false,false) && !Allowed("READY","IN_TRANSIT",false,false),"Only admin assigns and dispatches");
Check(!Allowed("IN_TRANSIT","DELIVERED",false,false),"Merchant cannot confirm delivery");
Check(Allowed("READY","ASSIGN",true,false)&&Allowed("READY","IN_TRANSIT",true,false),"Admin dispatches nursery order");
Check(Allowed("IN_TRANSIT","FAILED",true,true)&&Allowed("FAILED","IN_TRANSIT",true,true),"Retry after delivery failure");
Check(Allowed("DELIVERED","RETURNED",true,false) && !Allowed("RETURNED","RETURNED",true,false),"Return once");
Check(!Allowed("CANCELLED","CANCELLED",true,true),"No duplicate cancellation");
Check(Aggregate(["DELIVERED","PACKING"])=="PARTIALLY_FULFILLED","Mixed order not complete");
Check(Aggregate(["DELIVERED","DELIVERED"])=="COMPLETED","All parts delivered");
Check(Aggregate(["DELIVERED","RETURNED"])!="COMPLETED","Return reopens completion");
Check(Aggregate(["CANCELLED","CANCELLED"])=="CANCELLED","All parts cancelled");
var row=new StoreOrderEntity{FulfillmentStatus="PACKING"};
row.Shipments.Add(new Shipment{ReadyAt=DateTime.UtcNow,Status="PREPARING"});
Check(row.Stage()=="READY","Ready stored separately from legacy packing");
row.FulfillmentStatus="IN_TRANSIT";
Check(row.Stage()=="IN_TRANSIT","Pickup replaces readiness");
var policy=new Operations();
Check(policy.Quote(33.99m,"Amman")?.Total==33.99m,"Unconfigured policy preserves checkout");
policy.Companies=[new("One",true,[new("Amman",3m,30m),new("Irbid",5m,null)]),
    new("Two",true,[new("Amman",2m,null)]),new("Off",false,[new("Amman",0,null)])];
policy.Tax=10;
Check(policy.ValidatePolicy()==null,"Valid delivery policy");
var price=policy.Quote(29.95m,"Amman")!;
Check(price.Carrier=="Two" && price.Shipping==2 && price.Tax==3 && price.Total==34.95m,"Best active fee and tax rounding");
Check(policy.Quote(30,"Amman")!.Shipping==0,"Free shipping includes threshold");
Check(policy.Quote(30,"Irbid")!.Total==38,"Province pricing");
Check(policy.Quote(30,"Ajloun")==null && policy.Quote(30,"Unknown")==null,"No unserved delivery");
policy.Companies[1].Rates.Add(new("Amman",3,null));
Check(policy.ValidatePolicy()!=null,"Reject duplicate coverage");
policy.Companies[1].Rates.RemoveAt(1);
policy.Companies[1].Rates.Add(new("Tafilah",-1,null));
Check(policy.ValidatePolicy()!=null,"Reject negative fees");
Check(Operations.Share(2.15m,0,25.49m,33.99m)+Operations.Share(2.15m,25.49m,33.99m,33.99m)==2.15m,"No duplicate shipping on split");
policy.Team=[new(100,"viewer"),new(101,"dispatch")];
Check(policy.Access(100)=="viewer" && policy.Access(101)=="dispatch","Staff assignments");
var guard=new AgrismartMVC.Services.LoginGuard();
for(var i=0;i<5;i++)guard.Enter("ip1","A@x.test");
Check(guard.Enter("ip1"," a@X.test ")!=null,"Sixth guess on one account is refused");
Check(guard.Enter("ip2","a@x.test")==null && guard.Enter("ip1","b@x.test")==null,"Other address and other account still allowed");
guard.Succeeded("ip2","a@x.test");
for(var i=0;i<4;i++)guard.Enter("ip2","a@x.test");
Check(guard.Enter("ip2","a@x.test")==null,"Correct password resets the count");
var spread=Enumerable.Range(0,40).Count(i=>guard.Enter("ip3","user"+i)==null);
Check(spread==30,"One address cannot try many accounts");
Console.WriteLine($"{passed} checks passed.");