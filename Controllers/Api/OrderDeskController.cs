using System.Security.Claims;
using AgrismartMVC.Data;
using AgrismartMVC.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AgrismartMVC.Controllers.Api;

[ApiController, Authorize, Route("api/orderdesk")]
public class OrderDeskController(AgrismartDbContext db) : ControllerBase
{
    long Uid => long.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    internal static string State(string value) => value switch {
        "IN_TRANSIT" => "transit", "ACCEPTED" => "packing", _ => value.ToLowerInvariant()
    };
    internal static string Overall(OrderEntity o)
    {
        if(o.OrderStatus is "PENDING_PAYMENT" or "CANCELLED" or "REFUNDED") return State(o.OrderStatus);
        var states = o.StoreOrders.Select(p => State(p.Stage())).ToList();
        return new[]{"failed","new","packing","ready","transit","returned","delivered"}.FirstOrDefault(states.Contains) ?? "cancelled";
    }

    [HttpGet("tickets"),Authorize(Roles="MERCHANT")]
    public async Task<IActionResult> Tickets()=>Ok(await db.SupportTickets.Where(t=>t.MerchantUserId==Uid)
        .OrderByDescending(t=>t.Id).Select(t=>new{t.Id,t.Subject,t.Message,t.Created,t.Closed}).ToListAsync());

    [HttpGet("mine")]
    public async Task<IActionResult> Mine()
    {
        var orders = await db.Orders.AsNoTracking().Where(o=>o.UserId==Uid)
            .Include(o=>o.StoreOrders).ThenInclude(p=>p.Store)
            .Include(o=>o.StoreOrders).ThenInclude(p=>p.Shipments)
            .Include(o=>o.StoreOrders).ThenInclude(p=>p.Items).ThenInclude(i=>i.Product)
            .OrderByDescending(o=>o.CreatedAt).ToListAsync();
        var payments = await (from p in db.Payments join o in db.Orders on p.OrderId equals o.OrderId
                              where o.UserId==Uid orderby p.PaymentId descending
                              select new {p.OrderId,p.PaymentMethod,p.PaymentStatus}).ToListAsync();
        var reviews = await db.Reviews.Where(r=>r.UserId==Uid).Select(r=>new{r.Kind,r.Target}).ToListAsync();
        return Ok(orders.Select(o=>{
            var method = payments.FirstOrDefault(p=>p.OrderId==o.OrderId)?.PaymentMethod.ToLowerInvariant() ?? o.CheckoutMethod?.ToLowerInvariant() ?? (o.OrderStatus=="PENDING_PAYMENT"?"online":"cod");
            var paid = payments.FirstOrDefault(p=>p.OrderId==o.OrderId)?.PaymentStatus=="PAID";
            var items = o.StoreOrders.SelectMany(p=>p.Items.Select(i=>new {
                refund=!paid || p.Stage()!="CANCELLED"?null:p.Latest()?.RefundedAt==null?"due":"done",
                i.OrderItemId,i.ProductId,p.StoreOrderId,storeName=p.Store?.StoreName,
                name=i.ProductNameSnapshot, image=i.Product?.ImageUrl, qty=i.Quantity,price=i.UnitPriceSnapshot,
                warehouse=p.Store!.IsWarehouse,pickup=Utc(p.Latest()?.PickedUp),due=Utc(p.Latest()?.DueAt),carrier=p.Latest()?.Carrier,tracking=p.Latest()?.Reference,
                state=State(p.Stage()), delivered=p.Stage()=="DELIVERED" && o.OrderStatus is "COMPLETED" or "PARTIALLY_FULFILLED" or "PAID"
            })).ToList();
            return new {id=o.OrderNumber,o.CreatedAt,status=Overall(o),paymentMethod=method,
                total=o.StoreOrders.Where(p=>p.Stage()!="CANCELLED").Sum(p=>p.StoreTotal),o.Subtotal,discount=o.DiscountAmount,shipping=o.ShippingAmount,tax=o.TaxAmount,items,
                canCancel=o.CustomerCancellation!=false && method=="cod" && Overall(o)=="new" && items.All(i=>i.state=="new"),
                canReview=items.Any(i=>i.delivered),
                hasReview=items.Any(i=>reviews.Any(r=>r.Kind=="product"?r.Target==i.OrderItemId:r.Target==i.StoreOrderId))};
        }));
    }

    [HttpGet("merchant"),Authorize(Roles="MERCHANT")]
    public async Task<IActionResult> Merchant()
    {
        var account=await db.Merchants.Where(m=>m.UserId==Uid).Select(m=>new{m.ApprovalStatus,m.DecisionReason,m.BusinessName,m.Phone,
            city=db.Stores.Where(s=>s.MerchantId==m.MerchantId).Select(s=>s.City).FirstOrDefault()}).FirstOrDefaultAsync();
        var parts=await db.StoreOrders.AsNoTracking()
            .Where(p=>!(p.Order!.User!.Email=="demo@agrismart.com" && (p.Order.OrderNumber=="AGR-76190" || p.Order.OrderNumber=="AGR-84021")))
            .Where(p=>!p.Store!.IsWarehouse && p.Store.Merchant!.UserId==Uid && p.Store.StoreStatus=="ACTIVE"
                && p.Order!.OrderStatus!="PENDING_PAYMENT" && p.Order.OrderStatus!="REFUNDED")
            .Include(p=>p.Order).Include(p=>p.Items).Include(p=>p.Shipments)
            .OrderByDescending(p=>p.CreatedAt).ToListAsync();
        var rows=parts.Select(p=>new{
            id=p.Order!.OrderNumber,part=p.StoreOrderId,expected=p.Stage(),status=State(p.Stage()),
            phone=p.Order.ShipToPhoneSnapshot,customer=p.Order.ShipToNameSnapshot,city=p.Order.ShipToCitySnapshot,
            amount=p.StoreTotal,sales=p.StoreSubtotal-p.DiscountAmount,delivered=Utc(p.Latest()?.Delivered??(p.FulfillmentStatus=="DELIVERED"?p.CreatedAt:null)),p.PlatformCommission,p.CommissionPercent,p.CreatedAt,items=p.Items.Select(i=>new{name=i.ProductNameSnapshot,qty=i.Quantity})
        });
        var policy=await Operations.Read(db);
        return Ok(new{account,rows,policy.Commission,policy.Pickup});
    }

    [HttpGet("admin"),Authorize(Roles="ADMIN")]
    public async Task<IActionResult> Admin()
    {
        var policy=await Operations.Read(db);
        var orders=await db.Orders.AsNoTracking().AsSplitQuery()
            .Where(o=>!(o.User!.Email=="demo@agrismart.com" && (o.OrderNumber=="AGR-76190" || o.OrderNumber=="AGR-84021")))
            .Include(o=>o.StoreOrders).ThenInclude(p=>p.Store).ThenInclude(s=>s!.Merchant)
            .Include(o=>o.StoreOrders).ThenInclude(p=>p.Items)
            .Include(o=>o.StoreOrders).ThenInclude(p=>p.Shipments)
            .OrderByDescending(o=>o.CreatedAt).ToListAsync();
        var payments=(await db.Payments.AsNoTracking().OrderByDescending(x=>x.PaymentId)
            .Select(x=>new{x.OrderId,x.PaymentMethod,x.PaymentStatus}).ToListAsync()).ToLookup(x=>x.OrderId);
        return Ok(orders.Select(o=>{
            var pay=payments[o.OrderId].FirstOrDefault();
            var method=pay?.PaymentMethod??o.CheckoutMethod??(o.OrderStatus=="PENDING_PAYMENT"?"ONLINE":"COD");
            return new{
                id=o.OrderNumber,created=Utc(o.CreatedAt),orderStatus=o.OrderStatus,method,
                customer=o.ShipToNameSnapshot,phone=o.ShipToPhoneSnapshot,city=o.ShipToCitySnapshot,address=o.ShipToAddressSnapshot,
                originalTotal=o.TotalAmount,region=o.DeliveryRegion,quotedCarrier=o.QuotedCarrier,
                regionAr=Operations.Regions.GetValueOrDefault(o.DeliveryRegion??o.ShipToCitySnapshot),
                carriers=policy.Companies.Count==0 ? null : policy.Offers(o.DeliveryRegion??o.ShipToCitySnapshot),
                parts=o.StoreOrders.OrderBy(p=>p.StoreOrderId).Select(p=>{
                    var sh=p.Latest();
                    return new{
                        part=p.StoreOrderId,warehouse=p.Store!.IsWarehouse,store=p.Store.StoreName,
                        suspended=!p.Store.IsWarehouse && !p.Store.Operates(),
                        stage=p.Stage(),p.PlatformCommission,total=p.StoreTotal,discount=p.DiscountAmount,shipping=p.ShippingAmount,tax=p.TaxAmount,
                        payment=o.OrderStatus=="REFUNDED"?"REFUNDED":
                            pay?.PaymentStatus=="PAID" && p.Stage()=="CANCELLED"?(sh?.RefundedAt==null?"REFUND_DUE":"REFUNDED"):pay?.PaymentStatus??
                            (method=="COD"?sh?.Collected==true?"COLLECTED":p.Stage()=="CANCELLED"?"VOID":"UNCOLLECTED":"PENDING"),
                        carrier=sh?.Carrier,reference=sh?.Reference,ready=Utc(sh?.ReadyAt),pickup=Utc(sh?.PickedUp),
                        due=Utc(sh?.DueAt),delivered=Utc(sh?.Delivered),closed=Utc(sh?.ClosedAt),reason=sh?.Reason,
                        items=p.Items.Select(i=>new{i.ProductId,name=i.ProductNameSnapshot,qty=i.Quantity,price=i.UnitPriceSnapshot})
                    };
                })
            };
        }));
    }

    static DateTime? Utc(DateTime? time)=>time.HasValue?DateTime.SpecifyKind(time.Value,DateTimeKind.Utc):null;

    public record Transition(string OrderId,long? Part,string Expected,string Status,string? Carrier=null,
        string? Reference=null,DateTimeOffset? Due=null,string? Reason=null,bool Collected=false);

    [HttpPost("/api/database/orders/status")]
    public async Task<IActionResult> Update(Transition input)
    {
        await using var tx=await db.BeginExclusiveAsync();
        var order=await db.Orders.AsSplitQuery()
            .Include(o=>o.StoreOrders).ThenInclude(p=>p.Store).ThenInclude(s=>s!.Merchant)
            .Include(o=>o.StoreOrders).ThenInclude(p=>p.Shipments)
            .Include(o=>o.StoreOrders).ThenInclude(p=>p.Items).SingleOrDefaultAsync(o=>o.OrderNumber==input.OrderId);
        if(order==null) return NotFound();
        var admin=User.IsInRole("ADMIN");
        var customerCancel=input.Part==null && order.UserId==Uid && input.Status=="CANCELLED" && input.Expected=="NEW";
        if(customerCancel && order.CustomerCancellation==false)return Forbid();
        var selected=customerCancel?order.StoreOrders:order.StoreOrders.Where(p=>p.StoreOrderId==input.Part).ToList();
        if(selected.Count==0) return NotFound();
        var store=selected[0].Store!;
        var standIn=admin && !customerCancel && !store.IsWarehouse && !store.Operates();
        if(!customerCancel && !admin && !(User.IsInRole("MERCHANT") && !store.IsWarehouse && store.Operates() &&
            store.Merchant!.UserId==Uid))
            return NotFound();
        if(!(order.OrderStatus is "PAID" or "PARTIALLY_FULFILLED" or "COMPLETED" ||
                order.OrderStatus=="CANCELLED" && input.Status=="REFUNDED") ||
            selected.Any(p=>p.Stage()!=input.Expected)) return Conflict();
        if(!customerCancel && !Fulfillment.Allowed(input.Expected,input.Status,admin,store.IsWarehouse || standIn))
            return Forbid();
        var payment=await db.Payments.AsNoTracking().Where(p=>p.OrderId==order.OrderId)
            .OrderByDescending(p=>p.PaymentId).FirstOrDefaultAsync();
        var online=(order.CheckoutMethod??"COD")!="COD" || payment!=null;
        // Only the admin can cancel a paid part, and only for a nursery that cannot deliver it. The refund is then due.
        if(input.Status=="CANCELLED" && online && !(standIn && payment?.PaymentStatus=="PAID")) return Conflict();
        var now=DateTime.UtcNow;
        foreach(var part in selected){
            var sh=part.Latest();
            if(sh==null){ sh=new Shipment();part.Shipments.Add(sh); }
            if(input.Status is "FAILED" or "RETURNED" or "CANCELLED"){
                if(!customerCancel && (string.IsNullOrWhiteSpace(input.Reason)||input.Reason.Length>500))return BadRequest();
                sh.Reason=customerCancel?"Customer cancellation":input.Reason!.Trim();
            }
            switch(input.Status){
                case "PACKING":
                    part.FulfillmentStatus="PACKING";
                    sh.Status="PREPARING";
                    break;
                case "READY":
                    sh.ReadyAt=now;
                    break;
                case "ASSIGN":
                    if(string.IsNullOrWhiteSpace(input.Carrier)||input.Carrier.Length>120 ||
                       string.IsNullOrWhiteSpace(input.Reference)||input.Reference.Length>120 || input.Due==null ||
                       input.Due.Value.UtcDateTime<=now)return BadRequest();
                    var policy=await Operations.Read(db);
                    if(policy.Companies.Count>0 && !policy.Carriers(order.DeliveryRegion??order.ShipToCitySnapshot).Contains(input.Carrier.Trim()))
                        return Conflict(new {message="Carrier is not active for this governorate."});
                    sh.Carrier=input.Carrier.Trim();
                    sh.Reference=input.Reference.Trim();
                    sh.DueAt=input.Due.Value.UtcDateTime;
                    break;
                case "IN_TRANSIT":
                    if(string.IsNullOrWhiteSpace(sh.Carrier)||string.IsNullOrWhiteSpace(sh.Reference))return Conflict();
                    sh.PickedUp=now;
                    sh.Status=part.FulfillmentStatus="IN_TRANSIT";
                    break;
                case "COLLECT":
                    if(sh.Collected || online)return Conflict();
                    sh.Collected=true;
                    break;
                case "DELIVERED":
                    if(input.Collected && online)return BadRequest();
                    sh.Collected=input.Collected;
                    sh.Delivered=now;
                    sh.Status=part.FulfillmentStatus="DELIVERED";
                    break;
                case "FAILED":
                    sh.Status="FAILED";
                    break;
                case "RETURNED":
                    sh.Status="RETURNED";
                    sh.ClosedAt=now;
                    // Returned stock requires inspection. Don't issue a refund or restock automatically.
                    break;
                case "REFUNDED":
                    if(payment?.PaymentStatus!="PAID" || sh.RefundedAt!=null)return Conflict();
                    if(string.IsNullOrWhiteSpace(input.Reference)||input.Reference.Length>120)return BadRequest();
                    sh.RefundedAt=now;
                    sh.RefundReference=input.Reference.Trim();
                    break;
                case "CANCELLED":
                    sh.Status=part.FulfillmentStatus="CANCELLED";
                    sh.ClosedAt=now;
                    foreach(var item in part.Items.Where(i=>i.ProductId!=null))
                        await db.Inventories.Where(i=>i.ProductId==item.ProductId).ExecuteUpdateAsync(q=>q
                            .SetProperty(i=>i.QuantityOnHand,i=>i.QuantityOnHand+item.Quantity).SetProperty(i=>i.UpdatedAt,now));
                    break;
            }
        }
        order.OrderStatus=Fulfillment.Aggregate(order.StoreOrders.Select(p=>p.Stage()));
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return Ok(new{success=true});
    }
}
