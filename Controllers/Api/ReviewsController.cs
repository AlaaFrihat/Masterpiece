using AgrismartMVC.Data;
using AgrismartMVC.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Text.Json;
using System.ComponentModel.DataAnnotations;

namespace AgrismartMVC.Controllers.Api;

[ApiController,Route("api/reviews"),Authorize]
public class ReviewsController(AgrismartDbContext db): ControllerBase
{
    long Uid => long.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    public record Input(string Kind,long Target,[Range(1,5)]int Rating,[MaxLength(2500)]string? Comment,string[]? Photos);
    static bool ValidPhoto(string? photo)
    {
        const string prefix="data:image/jpeg;base64,";
        if(photo==null || photo.Length>350000 || !photo.StartsWith(prefix,StringComparison.Ordinal)) return false;
        var bytes=new byte[photo.Length];
        return Convert.TryFromBase64String(photo[prefix.Length..],bytes,out var n) && n>20 &&
            bytes[0]==255 && bytes[1]==216 && bytes[2]==255 && bytes[n-2]==255 && bytes[n-1]==217;
    }

    [HttpPost,RequestSizeLimit(1200000)]
    public async Task<IActionResult> Save(Input input)
    {
        if(input.Kind is not ("product" or "packing" or "delivery") ||
           input.Photos?.Length>3 || input.Photos?.Any(p=>!ValidPhoto(p))==true) return BadRequest();
        var items=db.OrderItems.Where(i=>i.StoreOrder!.Order!.UserId==Uid &&
            i.StoreOrder.FulfillmentStatus=="DELIVERED" && !i.StoreOrder.Shipments.Any(sh=>sh.Status=="RETURNED") &&
            (i.StoreOrder.Order.OrderStatus=="COMPLETED" || i.StoreOrder.Order.OrderStatus=="PAID" || i.StoreOrder.Order.OrderStatus=="PARTIALLY_FULFILLED"));
        var product=input.Kind=="product";
        var item=await items.FirstOrDefaultAsync(i=>product?i.OrderItemId==input.Target:i.StoreOrderId==input.Target);
        if(item==null) return NotFound();
        var review=await db.Reviews.SingleOrDefaultAsync(r=>r.Kind==input.Kind && r.Target==input.Target);
        if(review==null){
            review=new Review{Kind=input.Kind,Target=input.Target,UserId=Uid,StoreId=item.StoreId,
                ProductId=product?item.ProductId:null,Label=product?item.ProductNameSnapshot:input.Kind};
            db.Reviews.Add(review);
        }
        if(review.UserId!=Uid) return Forbid();
        review.Rating=input.Rating;
        review.Comment=input.Comment?.Trim()??"";
        if(input.Photos!=null) review.Photos=JsonSerializer.Serialize(input.Photos);
        review.Updated=DateTime.UtcNow;
        try{await db.SaveChangesAsync();}catch(DbUpdateException){return Conflict();}
        return Ok(new{review.Id,review.Updated});
    }

    [HttpGet("mine")]
    public async Task<IActionResult> Mine()=>Ok(await db.Reviews.Where(r=>r.UserId==Uid)
        .Select(r=>new{r.Kind,r.Target,r.Comment,r.Rating,r.Photos,r.Updated}).ToListAsync());

    [HttpGet("summary"),AllowAnonymous]
    public async Task<IActionResult> Summary()=>Ok(await db.Reviews
        .Where(r=>r.Kind=="product" && r.HiddenReason==null)
        .GroupBy(r=>new{r.ProductId,r.Label,r.StoreId})
        .Select(g=>new{g.Key.ProductId,g.Key.Label,g.Key.StoreId,total=g.Sum(r=>r.Rating),count=g.Count()}).ToListAsync());

    [HttpGet("public"),AllowAnonymous]
    public async Task<IActionResult> Published(long? productId,long? storeId,string? store,string? label)
    {
        var query=db.Reviews.Where(r=>r.HiddenReason==null && r.Kind!="delivery");
        if(productId!=null) query=query.Where(r=>r.ProductId==productId);
        else if(storeId!=null || !string.IsNullOrWhiteSpace(store)){
            var ids=await db.Stores.Where(s=>s.StoreStatus=="ACTIVE" && (storeId!=null?s.StoreId==storeId:s.StoreName==store))
                .Select(s=>s.StoreId).Take(2).ToListAsync();
            if(ids.Count!=1) return Ok(Array.Empty<object>());
            query=query.Where(r=>r.StoreId==ids[0]);
        }else if(!string.IsNullOrWhiteSpace(label)) query=query.Where(r=>r.ProductId==null && r.Kind=="product" && r.Label==label);
        else return BadRequest();
        return Ok(await query.OrderByDescending(r=>r.Updated).Select(r=>new{r.Id,r.Kind,r.Label,r.Comment,r.Rating,r.Photos,r.Reply,r.Updated}).ToListAsync());
    }

    [HttpGet("manage"),Authorize(Roles="ADMIN,MERCHANT")]
    public async Task<IActionResult> Manage()
    {
        var admin=User.IsInRole("ADMIN");
        return Ok(await (from r in db.Reviews join s in db.Stores on r.StoreId equals s.StoreId
            where admin || (s.Merchant!.UserId==Uid && r.Kind!="delivery" && r.HiddenReason==null)
            orderby r.Updated descending
            select new{r.Id,r.Kind,r.ProductId,r.Label,r.Rating,r.Comment,r.Photos,r.Reply,r.Updated,s.StoreName,s.StoreId,
                r.HiddenReason,reported=admin && db.SupportTickets.Any(t=>t.ReviewId==r.Id && !t.Closed)}).ToListAsync());
    }

    public record ActionText([MaxLength(1500)]string? Text);
    [HttpPost("{id:long}/reply"),Authorize(Roles="MERCHANT")]
    public async Task<IActionResult> Reply(long id,ActionText input)
    {
        var r=await db.Reviews.SingleOrDefaultAsync(r=>r.Id==id && r.Kind!="delivery" && r.HiddenReason==null &&
            db.Stores.Any(s=>s.StoreId==r.StoreId && s.Merchant!.UserId==Uid && s.StoreStatus=="ACTIVE"));
        if(r==null) return NotFound();
        r.Reply=input.Text?.Trim();
        await db.SaveChangesAsync();
        return Ok();
    }

    [HttpPost("{id:long}/moderate"),Authorize(Roles="ADMIN")]
    public async Task<IActionResult> Moderate(long id,ActionText input)
    {
        var r=await db.Reviews.FindAsync(id);
        if(r==null) return NotFound();
        r.HiddenReason=string.IsNullOrWhiteSpace(input.Text)?null:input.Text.Trim();
        await db.SaveChangesAsync();
        return Ok();
    }

    [HttpPost("{id:long}/report")]
    public async Task<IActionResult> Report(long id,ActionText input)
    {
        if(string.IsNullOrWhiteSpace(input.Text) || !await db.Reviews.AnyAsync(r=>r.Id==id && (r.HiddenReason==null || User.IsInRole("ADMIN")))) return BadRequest();
        db.SupportTickets.Add(new(){ReviewId=id,Sender=User.Identity?.Name??"",Email=User.FindFirstValue(ClaimTypes.Email)??"",
            Subject="Review #"+id,Message=input.Text});
        await db.SaveChangesAsync();
        return Ok();
    }
}
