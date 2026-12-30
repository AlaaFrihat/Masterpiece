using System.Linq.Expressions;
using System.Security.Claims;
using AgrismartMVC.Data;
using AgrismartMVC.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AgrismartMVC.Controllers.Api;

/// <summary>
/// The figures on the admin and merchant screens. A sale is a delivered part of an order that was not
/// returned, cancelled or refunded: subtotal after discount, without shipping and tax. It counts on the
/// day it was delivered, in Amman time. The same rule is used in Settings and on the merchant dashboard.
/// </summary>
[ApiController, Authorize, Route("api/stats")]
[ResponseCache(NoStore=true, Location=ResponseCacheLocation.None)]
public class StatsController(AgrismartDbContext db) : ControllerBase
{
    long Uid => long.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    static readonly TimeZoneInfo Amman=TimeZoneInfo.FindSystemTimeZoneById("Asia/Amman");
    static DateTime Local(DateTime utc)=>TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(utc,DateTimeKind.Utc),Amman);
    static DateTime ToUtc(DateTime local)=>TimeZoneInfo.ConvertTimeToUtc(DateTime.SpecifyKind(local,DateTimeKind.Unspecified),Amman);

    // The two orders that older versions seeded for the demo account are left out of every screen.
    internal static readonly Expression<Func<StoreOrderEntity,bool>> NotSeeded=p=>
        !(p.Order!.User!.Email=="demo@agrismart.com" && (p.Order.OrderNumber=="AGR-76190" || p.Order.OrderNumber=="AGR-84021"));
    static readonly Expression<Func<StoreOrderEntity,bool>> Sold=p=>
        p.FulfillmentStatus=="DELIVERED" && p.Order!.OrderStatus!="REFUNDED" && p.Order.OrderStatus!="CANCELLED" &&
        !p.Shipments.Any(s=>s.Status=="RETURNED");

    public record Period(DateTime From,DateTime To,DateTime? Previous);

    /// <summary>Whole days in Amman time. To is the first day after the period.</summary>
    public static Period? Range(string? name,DateTime today,DateTime? from,DateTime? to)
    {
        var end=today.AddDays(1);
        DateTime start;
        switch(name){
            case "today": start=today;break;
            case "7d": start=end.AddDays(-7);break;
            case null or "" or "30d": start=end.AddDays(-30);break;
            case "month": start=new(today.Year,today.Month,1);break;
            case "quarter": start=new(today.Year,(today.Month-1)/3*3+1,1);break;
            case "year": start=new(today.Year,1,1);break;
            case "all": return new(DateTime.MinValue,end,null);
            case "custom":
                if(from==null || to==null || from>to || from.Value.Year<2000 || to>today) return null;
                start=from.Value.Date;end=to.Value.Date.AddDays(1);
                break;
            default: return null;
        }
        return new(start,end,start-(end-start));
    }

    /// <summary>Days up to a month, then weeks, then months.</summary>
    public static List<DateTime> Buckets(DateTime from,DateTime to)
    {
        var days=(to-from).TotalDays;
        var list=new List<DateTime>();
        for(var day=from;day<to;day=days<=31?day.AddDays(1):days<=100?day.AddDays(7):new DateTime(day.Year,day.Month,1).AddMonths(1))
            list.Add(day);
        return list;
    }

    [HttpGet("admin"),Authorize(Roles="ADMIN")]
    public async Task<IActionResult> Admin(string? period,DateTime? from,DateTime? to)
    {
        var range=Range(period,Local(DateTime.UtcNow).Date,from,to);
        if(range==null) return BadRequest(new{message="Choose a valid period."});
        var policy=await Operations.Read(db);
        var report=await Report(db.StoreOrders.Where(NotSeeded),db.Reviews.Where(r=>r.HiddenReason==null),range);

        var latest=await db.Orders.AsNoTracking().AsSplitQuery()
            .Where(o=>o.OrderStatus!="PENDING_PAYMENT" && !(o.User!.Email=="demo@agrismart.com" && (o.OrderNumber=="AGR-76190" || o.OrderNumber=="AGR-84021")))
            .Include(o=>o.StoreOrders).ThenInclude(p=>p.Items).ThenInclude(i=>i.Product)
            .Include(o=>o.StoreOrders).ThenInclude(p=>p.Shipments)
            .OrderByDescending(o=>o.CreatedAt).Take(6).ToListAsync();
        var products=db.Products.Where(p=>p.ProductStatus=="ACTIVE");
        // Same rule as the alerts under the bell: warehouse products at or below the limit in Settings.
        var low=products.Where(p=>p.Store!.IsWarehouse && (p.Inventory==null || p.Inventory.QuantityOnHand<=policy.LowStock));
        var buyers=await Buyers(db.StoreOrders.Where(NotSeeded).Where(Sold));
        return Ok(new{
            report,
            recent=latest.Select(o=>new{id=o.OrderNumber,customer=o.ShipToNameSnapshot,city=o.ShipToCitySnapshot,total=o.TotalAmount,
                status=OrderDeskController.Overall(o),
                items=o.StoreOrders.SelectMany(p=>p.Items).Select(i=>new{name=i.ProductNameSnapshot,nameAr=i.Product?.ProductNameAr,qty=i.Quantity})}),
            stock=new{
                products=await products.CountAsync(),
                units=await products.SumAsync(p=>p.Inventory==null?0:p.Inventory.QuantityOnHand),
                categories=await products.Select(p=>p.CategoryId).Distinct().CountAsync(),
                lowCount=await low.CountAsync(),
                low=await low.OrderBy(p=>p.Inventory==null?0:p.Inventory.QuantityOnHand).Take(3)
                    .Select(p=>new{name=p.ProductName,nameAr=p.ProductNameAr,stock=p.Inventory==null?0:p.Inventory.QuantityOnHand}).ToListAsync()
            },
            customers=new{buyers=buyers.Count,repeat=buyers.Count(b=>b.Orders>1),
                average=buyers.Count==0?0:Operations.Round(buyers.Average(b=>b.Spent))},
            pendingNurseries=await db.Merchants.CountAsync(m=>m.ApprovalStatus=="PENDING")
        });
    }

    [HttpGet("merchant"),Authorize(Roles="MERCHANT")]
    public async Task<IActionResult> Merchant(string? period,DateTime? from,DateTime? to)
    {
        var range=Range(period,Local(DateTime.UtcNow).Date,from,to);
        if(range==null) return BadRequest(new{message="Choose a valid period."});
        // Only the stores of the signed-in merchant.
        var stores=db.Stores.Where(s=>!s.IsWarehouse && s.Merchant!.UserId==Uid).Select(s=>s.StoreId);
        var products=db.Products.Where(p=>p.ProductStatus=="ACTIVE" && stores.Contains(p.StoreId));
        var report=await Report(db.StoreOrders.Where(NotSeeded).Where(p=>stores.Contains(p.StoreId)),
            db.Reviews.Where(r=>r.HiddenReason==null && r.Kind!="delivery" && stores.Contains(r.StoreId)),range);
        return Ok(new{
            report,
            products=await products.CountAsync(),
            low=await products.Where(p=>p.Inventory==null || p.Inventory.QuantityOnHand<=5)
                .OrderBy(p=>p.Inventory==null?0:p.Inventory.QuantityOnHand).Take(4)
                .Select(p=>new{name=p.ProductName,nameAr=p.ProductNameAr,price=p.RetailPrice,stock=p.Inventory==null?0:p.Inventory.QuantityOnHand}).ToListAsync()
        });
    }

    /// <summary>What the merchant earned: delivered sales less the commission saved with each order.
    /// No payout is recorded in the system yet, so this is the full amount and not a balance.</summary>
    [HttpGet("wallet"),Authorize(Roles="MERCHANT")]
    public async Task<IActionResult> Wallet()
    {
        var mine=db.StoreOrders.Where(NotSeeded).Where(p=>!p.Store!.IsWarehouse && p.Store.Merchant!.UserId==Uid);
        var rows=await mine.Where(Sold).Select(p=>new{id=p.Order!.OrderNumber,part=p.StoreOrderId,
                time=p.Shipments.Max(s=>s.Delivered)??p.CreatedAt,sales=p.StoreSubtotal-p.DiscountAmount,fee=p.PlatformCommission??0m})
            .OrderByDescending(p=>p.time).ToListAsync();
        var pending=await mine.Where(p=>(p.Order!.OrderStatus=="PAID" || p.Order.OrderStatus=="PARTIALLY_FULFILLED") &&
                p.FulfillmentStatus!="DELIVERED" && p.FulfillmentStatus!="CANCELLED" && !p.Shipments.Any(s=>s.Status=="RETURNED"))
            .SumAsync(p=>p.StoreSubtotal-p.DiscountAmount-(p.PlatformCommission??0m));
        return Ok(new{pending,sales=rows.Sum(r=>r.sales),fees=rows.Sum(r=>r.fee),(await Operations.Read(db)).Commission,
            rows=rows.Select(r=>new{r.id,r.part,delivered=Utc(r.time),r.sales,r.fee})});
    }

    record Buyer(long UserId,int Orders,decimal Spent,decimal Year);
    static async Task<List<Buyer>> Buyers(IQueryable<StoreOrderEntity> sold)
    {
        var year=DateTime.UtcNow.AddYears(-1);
        var orders=await sold.GroupBy(p=>new{p.Order!.UserId,p.OrderId,p.Order.CreatedAt})
            .Select(g=>new{g.Key.UserId,g.Key.CreatedAt,Net=g.Sum(p=>p.StoreSubtotal-p.DiscountAmount)}).ToListAsync();
        return orders.GroupBy(o=>o.UserId).Select(g=>new Buyer(g.Key,g.Count(),g.Sum(o=>o.Net),
            g.Where(o=>o.CreatedAt>=year).Sum(o=>o.Net))).ToList();
    }

    [HttpGet("customers"),Authorize(Roles="ADMIN")]
    public async Task<IActionResult> Customers()
    {
        var users=await db.Users.Where(u=>u.UserRoles.Any(r=>r.Role!.RoleName=="CUSTOMER") && !u.UserRoles.Any(r=>r.Role!.RoleName!="CUSTOMER"))
            .Select(u=>new{u.UserId,u.FullName,u.Email,u.Phone,u.AccountStatus,u.CreatedAt,
                last=db.Orders.Where(o=>o.UserId==u.UserId && o.OrderStatus!="PENDING_PAYMENT" && o.OrderStatus!="CANCELLED" &&
                        !(u.Email=="demo@agrismart.com" && (o.OrderNumber=="AGR-76190" || o.OrderNumber=="AGR-84021")))
                    .OrderByDescending(o=>o.CreatedAt).Select(o=>new{o.CreatedAt,City=o.ShipToCitySnapshot}).FirstOrDefault()}).ToListAsync();
        var buyers=(await Buyers(db.StoreOrders.Where(NotSeeded).Where(Sold))).ToDictionary(b=>b.UserId);
        var parts=db.StoreOrders.Where(NotSeeded);
        var returned=await parts.CountAsync(p=>p.Shipments.Any(s=>s.Status=="RETURNED"));
        var delivered=await parts.CountAsync(Sold);
        return Ok(new{
            returned,delivered,regions=Operations.Regions,
            rows=users.OrderByDescending(u=>u.last?.CreatedAt).ThenBy(u=>u.FullName).Select(u=>{
                var b=buyers.GetValueOrDefault(u.UserId);
                return new{id=u.UserId,name=u.FullName,email=u.Email,phone=u.Phone,active=u.AccountStatus=="ACTIVE",city=u.last==null?null:City(u.last.City),
                    joined=Utc(u.CreatedAt),lastOrder=u.last==null?null:Utc(u.last.CreatedAt),
                    orders=b?.Orders??0,spent=b?.Spent??0m,level=Level(b?.Orders??0,b?.Year??0m)};
            })
        });
    }

    /// <summary>The levels described on the customers screen, from purchases of the last 12 months.</summary>
    public static string Level(int orders,decimal year)=>
        year>1000?"canopy":year>=400?"bloom":orders>=2?"sprout":"seedling";

    // Older orders have the governorate as the customer typed it.
    static string City(string typed)=>
        Operations.Regions.Keys.FirstOrDefault(r=>r.Equals(typed.Trim(),StringComparison.OrdinalIgnoreCase))??typed.Trim();
    static DateTime? Utc(DateTime time)=>DateTime.SpecifyKind(time,DateTimeKind.Utc);
    static decimal? Rate(int part,int all)=>all==0?null:Math.Round(100m*part/all,1);

    async Task<object> Report(IQueryable<StoreOrderEntity> parts,IQueryable<Review> reviews,Period range)
    {
        DateTime? start=range.Previous??(range.From==DateTime.MinValue?null:range.From);
        var since=start==null?new DateTime(2000,1,1):ToUtc(start.Value);
        var until=ToUtc(range.To);
        var sold=(await parts.Where(Sold)
            .Where(p=>(p.Shipments.Max(s=>s.Delivered)??p.CreatedAt)>=since && (p.Shipments.Max(s=>s.Delivered)??p.CreatedAt)<until)
            .Select(p=>new{p.OrderId,Seller=p.Store!.StoreName,SellerAr=p.Store.StoreNameAr,City=p.Order!.ShipToCitySnapshot,
                Time=p.Shipments.Max(s=>s.Delivered)??p.CreatedAt,p.StoreSubtotal,Net=p.StoreSubtotal-p.DiscountAmount,Fee=p.PlatformCommission??0m,
                Items=p.Items.Select(i=>new{i.ProductId,i.ProductNameSnapshot,i.Quantity,i.UnitPriceSnapshot,
                    NameAr=i.Product==null?null:i.Product.ProductNameAr,
                    Category=i.Product==null?null:i.Product.Category!.CategoryName,
                    CategoryAr=i.Product==null?null:i.Product.Category!.CategoryNameAr}).ToList()})
            .AsSplitQuery().ToListAsync()).Select(p=>new{Sale=p,Day=Local(p.Time)}).ToList();
        var current=sold.Where(p=>p.Day>=range.From).ToList();
        var before=sold.Where(p=>p.Day<range.From).ToList();
        var sales=current.Sum(p=>p.Sale.Net);
        // Spread a discount over the lines, so categories and products add up to the sales.
        var lines=current.SelectMany(p=>p.Sale.Items.Select(i=>new{p.Sale.OrderId,Item=i,
            Net=p.Sale.StoreSubtotal==0?0:i.Quantity*i.UnitPriceSnapshot*p.Sale.Net/p.Sale.StoreSubtotal})).ToList();

        var first=range.From!=DateTime.MinValue?range.From:current.Count==0?range.To.AddDays(-30):current.Min(p=>p.Day).Date;
        var buckets=Buckets(first,range.To);
        var shift=range.Previous==null?TimeSpan.Zero:range.From-range.Previous.Value;
        var series=buckets.Select((day,i)=>{
            var next=i+1<buckets.Count?buckets[i+1]:range.To;
            var inside=current.Where(p=>p.Day>=day && p.Day<next).ToList();
            return new{day=day.ToString("yyyy-MM-dd"),sales=inside.Sum(p=>p.Sale.Net),fees=inside.Sum(p=>p.Sale.Fee),
                units=inside.Sum(p=>p.Sale.Items.Sum(x=>x.Quantity)),orders=inside.Select(p=>p.Sale.OrderId).Distinct().Count(),
                previous=range.Previous==null?(decimal?)null:before.Where(p=>p.Day+shift>=day && p.Day+shift<next).Sum(p=>p.Sale.Net)};
        }).ToList();

        var from=ToUtc(range.From==DateTime.MinValue?new DateTime(2000,1,1):range.From);
        var placed=await parts.Where(p=>p.FulfillmentStatus!="CANCELLED" && p.Order!.OrderStatus!="PENDING_PAYMENT" &&
                p.Order.OrderStatus!="CANCELLED" && p.Order.OrderStatus!="REFUNDED" && p.Order.CreatedAt>=from && p.Order.CreatedAt<until)
            .Select(p=>p.OrderId).Distinct().CountAsync();
        var returned=await parts.CountAsync(p=>p.Shipments.Any(s=>s.Status=="RETURNED" && (s.ClosedAt??s.Created)>=from && (s.ClosedAt??s.Created)<until));
        var open=(await parts.AsNoTracking().Include(p=>p.Shipments)
            .Where(p=>p.FulfillmentStatus!="DELIVERED" && p.FulfillmentStatus!="CANCELLED" &&
                (p.Order!.OrderStatus=="PAID" || p.Order.OrderStatus=="PARTIALLY_FULFILLED")).ToListAsync())
            .Select(p=>OrderDeskController.State(p.Stage())).ToList();
        int Open(params string[] states)=>open.Count(states.Contains);
        var ratings=await reviews.GroupBy(r=>r.Rating).Select(g=>new{g.Key,Count=g.Count()}).ToListAsync();
        var votes=ratings.Sum(r=>r.Count);
        var orders=current.Select(p=>p.Sale.OrderId).Distinct().Count();
        var ordersBefore=before.Select(p=>p.Sale.OrderId).Distinct().Count();

        return new{
            from=first.ToString("yyyy-MM-dd"),to=range.To.AddDays(-1).ToString("yyyy-MM-dd"),
            sales,previousSales=range.Previous==null?(decimal?)null:before.Sum(p=>p.Sale.Net),
            fees=current.Sum(p=>p.Sale.Fee),
            orders,placed,units=lines.Sum(l=>l.Item.Quantity),
            average=orders==0?0:Operations.Round(sales/orders),
            previousAverage=ordersBefore==0?(decimal?)null:Operations.Round(before.Sum(p=>p.Sale.Net)/ordersBefore),
            returned,returnRate=Rate(returned,returned+current.Count),
            open=new{total=Open("new","packing","ready","transit","failed"),waiting=Open("new","packing"),ready=Open("ready"),transit=Open("transit"),failed=Open("failed")},
            series,
            categories=lines.GroupBy(l=>new{l.Item.Category,l.Item.CategoryAr}).Select(g=>new{name=g.Key.Category,nameAr=g.Key.CategoryAr,
                    sales=Operations.Round(g.Sum(l=>l.Net)),units=g.Sum(l=>l.Item.Quantity),share=sales==0?0:Math.Round(100*g.Sum(l=>l.Net)/sales,1),
                    average=Operations.Round(g.Sum(l=>l.Net)/g.Select(l=>l.OrderId).Distinct().Count()),
                    top=g.GroupBy(l=>new{l.Item.ProductNameSnapshot,l.Item.NameAr}).OrderByDescending(x=>x.Sum(l=>l.Net))
                        .Select(x=>new{name=x.Key.ProductNameSnapshot,nameAr=x.Key.NameAr}).First()})
                .OrderByDescending(c=>c.sales),
            products=lines.GroupBy(l=>l.Item.ProductId?.ToString()??l.Item.ProductNameSnapshot).Select(g=>new{
                    name=g.First().Item.ProductNameSnapshot,nameAr=g.First().Item.NameAr,units=g.Sum(l=>l.Item.Quantity),sales=Operations.Round(g.Sum(l=>l.Net)),
                    share=sales==0?0:Math.Round(100*g.Sum(l=>l.Net)/sales,1)})
                .OrderByDescending(p=>p.sales).ThenByDescending(p=>p.units).Take(6),
            cities=current.GroupBy(p=>City(p.Sale.City)).Select(g=>new{name=g.Key,nameAr=Operations.Regions.GetValueOrDefault(g.Key),
                    sales=g.Sum(p=>p.Sale.Net),share=sales==0?0:Math.Round(100*g.Sum(p=>p.Sale.Net)/sales,1)})
                .OrderByDescending(c=>c.sales).Take(6),
            sellers=current.GroupBy(p=>new{p.Sale.Seller,p.Sale.SellerAr}).Select(g=>new{name=g.Key.Seller,nameAr=g.Key.SellerAr,
                    orders=g.Select(p=>p.Sale.OrderId).Distinct().Count(),sales=g.Sum(p=>p.Sale.Net),share=sales==0?0:Math.Round(100*g.Sum(p=>p.Sale.Net)/sales,1)})
                .OrderByDescending(s=>s.sales).Take(6),
            rating=new{count=votes,average=votes==0?(decimal?)null:Math.Round((decimal)ratings.Sum(r=>r.Key*r.Count)/votes,1),
                satisfied=Rate(ratings.Where(r=>r.Key>=4).Sum(r=>r.Count),votes),
                period=await reviews.CountAsync(r=>r.Updated>=from && r.Updated<until),
                latest=await reviews.Where(r=>r.Comment!="").OrderByDescending(r=>r.Updated).Take(3)
                    .Select(r=>new{r.Rating,r.Comment,r.Kind,label=r.Label,updated=DateTime.SpecifyKind(r.Updated,DateTimeKind.Utc)}).ToListAsync()}
        };
    }
}
