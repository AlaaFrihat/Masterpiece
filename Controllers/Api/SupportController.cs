using System.Security.Claims;
using System.ComponentModel.DataAnnotations;
using AgrismartMVC.Data;
using AgrismartMVC.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace AgrismartMVC.Controllers.Api;

[ApiController,Route("api/support"),Authorize(Roles="ADMIN")]
public class SupportController(AgrismartDbContext db):ControllerBase
{
    [HttpGet("applications")]
    public async Task<IActionResult> Applications()=>Ok(await db.Merchants.Where(m=>!db.Stores.Any(s=>s.IsWarehouse && s.MerchantId==m.MerchantId)).OrderByDescending(m=>m.CreatedAt)
        .Select(m=>new{m.MerchantId,m.BusinessName,m.Phone,m.ContactEmail,m.CreatedAt,m.ApprovalStatus,m.DecisionReason,
            city=db.Stores.Where(s=>s.MerchantId==m.MerchantId).Select(s=>s.City).FirstOrDefault()}).ToListAsync());

    public record Decision(bool Approve,[MaxLength(500)]string? Reason);
    [HttpPost("applications/{id:long}")]
    public async Task<IActionResult> Decide(long id,Decision input)
    {
        if(!input.Approve && string.IsNullOrWhiteSpace(input.Reason)) return BadRequest();
        await using var tx=await db.BeginExclusiveAsync();
        var merchant=await db.Merchants.FindAsync(id);
        var stores=await db.Stores.Where(s=>s.MerchantId==id).ToListAsync();
        if(merchant?.ApprovalStatus!="PENDING" || stores.Count==0) return Conflict();
        merchant.ApprovalStatus=input.Approve?"APPROVED":"REJECTED";
        merchant.DecisionReason=input.Reason;
        foreach(var s in stores) s.StoreStatus=input.Approve?"ACTIVE":"INACTIVE";
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return Ok();
    }

    public record Message([Required,MaxLength(200)]string Sender,[Required,EmailAddress,MaxLength(320)]string Email,
        [Required,MaxLength(300)]string Subject,[Required,MaxLength(8000)]string Body,IFormFile? Attachment);
    [HttpPost,AllowAnonymous,RequestSizeLimit(11000000),EnableRateLimiting("contact")]
    public async Task<IActionResult> Create([FromForm] Message input)
    {
        var ticket=new SupportTicket{Sender=input.Sender,Email=input.Email,Subject=input.Subject,Message=input.Body};
        if(User.IsInRole("MERCHANT")){
            ticket.MerchantUserId=long.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            ticket.Email=User.FindFirstValue(ClaimTypes.Email)??input.Email;
            ticket.Sender=User.Identity?.Name??input.Sender;
        }
        if(input.Attachment is {Length:>0} file){
            if(file.Length>10485760) return BadRequest();
            using var stream=new MemoryStream();
            await file.CopyToAsync(stream);
            var data=stream.ToArray();
            ticket.Extension=data switch {
                [255,216,255,..]=>"jpg",[137,80,78,71,13,10,26,10,..]=>"png",[37,80,68,70,45,..]=>"pdf",_=>null
            };
            if(ticket.Extension==null)return BadRequest();
            ticket.Attachment=data;
        }
        db.SupportTickets.Add(ticket);
        await db.SaveChangesAsync();
        return Ok(new{ticket.Id});
    }

    [HttpGet]
    public async Task<IActionResult> List()=>Ok(await db.SupportTickets.OrderByDescending(t=>t.Id)
        .Select(t=>new{t.Id,t.Subject,t.Sender,t.Email,t.Created,t.Message,t.Closed,t.ReviewId,t.Extension,t.MerchantUserId}).ToListAsync());

    [HttpGet("{id:long}/attachment")]
    public async Task<IActionResult> Download(long id){
        var t=await db.SupportTickets.FindAsync(id);
        if(t?.Attachment==null)return NotFound();
        Response.Headers.XContentTypeOptions="nosniff";
        return File(t.Attachment,"application/octet-stream",$"ticket-{id}.{t.Extension}");
    }
    [HttpPost("{id:long}/state")]
    public async Task<IActionResult> SetState(long id,[FromBody]bool closed){
        var ticket=await db.SupportTickets.FindAsync(id);
        if(ticket==null)return NotFound();
        ticket.Closed=closed;
        await db.SaveChangesAsync();
        return Ok();
    }
}
