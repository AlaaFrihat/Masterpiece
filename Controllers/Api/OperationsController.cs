using System.Security.Claims;
using System.Text.Json;
using AgrismartMVC.Data;
using AgrismartMVC.Models;
using AgrismartMVC.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AgrismartMVC.Controllers.Api;

[ApiController, Route("api/operations"), Authorize(Roles="ADMIN")]
[ResponseCache(NoStore=true, Location=ResponseCacheLocation.None)]
public class OperationsController(AgrismartDbContext db, StripePaymentService stripe, PayPalPaymentService paypal, IWebHostEnvironment env) : ControllerBase
{
    long Uid => long.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    IQueryable<UserEntity> Admins => db.Users.Where(u=>u.AccountStatus=="ACTIVE" &&
        u.UserRoles.Any(r=>r.Role!.RoleName=="ADMIN"));

    [AllowAnonymous,HttpGet("public")]
    public async Task<IActionResult> PublicProfile()
    {
        var p=await Operations.Read(db);
        return Ok(new {p.Name,p.Email,p.Phone,p.Logo,p.AcceptApplications,regions=Operations.Regions,
            p.ShowJod,p.JodPerUsd,p.Revision});
    }

    [HttpGet("alerts")]
    public async Task<IActionResult> Alerts()
    {
        var p=await Operations.Read(db);
        return Ok(new {p.LowStock,p.NotifyOrders,p.NotifyStock,access=p.Access(Uid),
            pending=p.NotifyRegistrations ? await db.Merchants.CountAsync(m=>m.ApprovalStatus=="PENDING") : 0});
    }

    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var policy=await Operations.Read(db);
        if(policy.Access(Uid)!="admin")return Forbid();
        var users=await Admins.Select(u=>new{u.UserId,u.FullName,u.Email}).ToListAsync();
        var history=await (from h in db.OperationsHistory join u in db.Users on h.Editor equals u.UserId
                           orderby h.Revision descending select new{h.Revision,u.FullName,h.SavedUtc}).Take(10).ToListAsync();
        var stores=await db.Stores.Where(s=>!s.IsWarehouse).Select(s=>new{s.MerchantId,s.StoreName,s.Merchant!.ApprovalStatus}).ToListAsync();
        var totals=await db.StoreOrders.Where(StatsController.NotSeeded).Where(x=>x.FulfillmentStatus=="DELIVERED" &&
            x.Order!.OrderStatus!="REFUNDED" && x.Order.OrderStatus!="CANCELLED" &&
            !x.Shipments.Any(s=>s.Status=="RETURNED")).GroupBy(x=>x.Store!.IsWarehouse)
            .Select(g=>new { warehouse=g.Key, sales=g.Sum(x=>x.StoreSubtotal-x.DiscountAmount),
                fees=g.Sum(x=>x.PlatformCommission??0m)}).ToListAsync();
        return Ok(new {policy,users,history,stores,totals,regions=Operations.Regions,me=Uid,
            stripeReady=stripe.IsConfigured,paypalReady=paypal.IsConfigured});
    }

    public record Change(long MerchantId,string From,string To);
    public record Update(Operations Policy,List<Change> Changes);

    [HttpPut,RequestSizeLimit(180000)]
    public async Task<IActionResult> Save(Update request)
    {
        var p=request.Policy;
        var error=p.ValidatePolicy();
        if(error!=null)return BadRequest(new{message=error});
        if(!env.WebRootFileProvider.GetFileInfo(p.Logo.TrimStart('/')).Exists)
            return BadRequest(new{message="Logo file not found."});
        if(!p.Cod && !(p.Card && stripe.IsConfigured) && !(p.PayPal && paypal.IsConfigured))
            return BadRequest(new{message="Keep a configured payment option enabled."});
        await using var tx=await db.BeginExclusiveAsync();
        await db.Database.ExecuteSqlRawAsync("SELECT TOP(1) Revision FROM dbo.OperationsHistory WITH(UPDLOCK,HOLDLOCK) ORDER BY Revision DESC");
        var current=await Operations.Read(db);
        if(current.Access(Uid)!="admin" || p.Access(Uid)!="admin") return Forbid();
        if(current.Revision!=p.Revision) return Conflict(new{message="Settings changed. Reload first."});
        var admins=await Admins.Select(u=>u.UserId).ToListAsync();
        if(!admins.Contains(Uid)||!admins.Order().SequenceEqual(p.Team.Select(t=>t.UserId).Order()))return Conflict(new{message="Reload the current team."});
        var warehouse=await db.Stores.SingleOrDefaultAsync(x=>x.IsWarehouse);
        if(warehouse==null)return Conflict(new{message="Warehouse not found."});
        warehouse.Address=p.Address.Trim();
        warehouse.City=p.City.Trim();
        foreach(var change in request.Changes)
        {
            var stores=await db.Stores.Include(s=>s.Merchant).Where(s=>s.MerchantId==change.MerchantId).ToListAsync();
            if(stores.Count==0 || stores.Any(s=>s.IsWarehouse) || stores[0].Merchant!.ApprovalStatus!=change.From ||
               (change.From,change.To) is not (("PENDING" or "SUSPENDED","APPROVED") or ("APPROVED","SUSPENDED")))
                return Conflict(new{message="Nursery status changed. Reload first."});
            stores[0].Merchant!.ApprovalStatus=change.To;
            stores[0].Merchant!.DecisionReason=null;
            foreach(var store in stores)store.StoreStatus=change.To=="APPROVED"?"ACTIVE":"INACTIVE";
        }
        Append(p);
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return Ok(new{revision=p.Revision});
    }

    void Append(Operations p)
    {
        p.Revision++;
        db.OperationsHistory.Add(new(){Revision=p.Revision,Editor=Uid,SavedUtc=DateTime.UtcNow,
            Document=JsonSerializer.Serialize(p)});
    }

    // Delivery companies and their prices, edited from the orders screen. The other settings stay as saved.
    [HttpGet("prices")]
    public async Task<IActionResult> Prices()
    {
        var policy=await Operations.Read(db);
        if(policy.Access(Uid)!="admin")return Forbid();
        return Ok(new{policy.Revision,regions=Operations.Regions,policy.Companies});
    }

    public record PriceList(int Revision,List<DeliveryCompany> Companies);

    [HttpPut("prices"),RequestSizeLimit(180000)]
    public async Task<IActionResult> SavePrices(PriceList input)
    {
        await using var tx=await db.BeginExclusiveAsync();
        await db.Database.ExecuteSqlRawAsync("SELECT TOP(1) Revision FROM dbo.OperationsHistory WITH(UPDLOCK,HOLDLOCK) ORDER BY Revision DESC");
        var policy=await Operations.Read(db);
        if(policy.Access(Uid)!="admin")return Forbid();
        if(policy.Revision!=input.Revision)return Conflict(new{message="Settings changed. Reload first."});
        policy.Companies=input.Companies;
        var error=policy.ValidatePolicy();
        if(error!=null)return BadRequest(new{message=error});
        Append(policy);
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return Ok(new{policy.Revision});
    }
}
