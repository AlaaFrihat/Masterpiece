using System.ComponentModel.DataAnnotations;
using AgrismartMVC.Data;
using AgrismartMVC.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AgrismartMVC.Controllers.Api;

[ApiController,Route("api/warehouse"),Authorize(Roles="ADMIN")]
public class WarehouseController(AgrismartDbContext db):ControllerBase
{
    public record StockInput([Required,MaxLength(200)]string Name,[MaxLength(200)]string? NameAr,
        int CategoryId,[Range(0.01,999999999)]decimal Price,[Range(0,10000000)]int Stock,
        [MaxLength(1000)]string? Image,bool Active,int? PreviousStock,DateTime? UpdatedAt);

    [HttpPost,HttpPut("{id:long}")]
    public async Task<IActionResult> Save(StockInput input,[FromRoute]long? id=null)
    {
        await using var tx=await db.BeginExclusiveAsync();
        var store=await db.Stores.SingleOrDefaultAsync(s=>s.IsWarehouse && s.StoreStatus=="ACTIVE");
        if(store==null)return Conflict();
        var product=id.HasValue?await db.Products.Include(p=>p.Inventory)
            .SingleOrDefaultAsync(p=>p.ProductId==id && p.StoreId==store.StoreId && p.ProductStatus!="DISCONTINUED")
            :new ProductEntity{StoreId=store.StoreId};
        if(product==null)return NotFound();
        if(id.HasValue && (input.PreviousStock!=(product.Inventory?.QuantityOnHand??0) || input.UpdatedAt!=product.UpdatedAt))return Conflict();
        if(!await db.Categories.AnyAsync(c=>c.CategoryId==input.CategoryId && (c.IsActive||c.CategoryId==product.CategoryId)))
            return BadRequest();
        var name=input.Name.Trim();
        if(await db.Products.AnyAsync(p=>p.ProductName==name && p.ProductId!=(id??0)))return Conflict();
        if(!string.IsNullOrWhiteSpace(input.Image) && !(input.Image.StartsWith("/") && !input.Image.StartsWith("//")) &&
            !(Uri.TryCreate(input.Image,UriKind.Absolute,out var uri) && uri.Scheme=="https"))return BadRequest();
        product.ProductName=name;
        product.ProductNameAr=input.NameAr?.Trim();
        product.CategoryId=input.CategoryId;
        product.ImageUrl=input.Image?.Trim();
        if(product.RetailPrice!=input.Price)product.ListPrice=null;
        product.RetailPrice=Math.Round(input.Price,2);
        product.ProductStatus=input.Active?"ACTIVE":"INACTIVE";
        product.Inventory??=new InventoryEntity();
        product.Inventory.QuantityOnHand=input.Stock;
        product.Inventory.UpdatedAt=product.UpdatedAt=DateTime.UtcNow;
        if(!id.HasValue)db.Products.Add(product);
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return Ok(new{product.ProductId});
    }
}