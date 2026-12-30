using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using AgrismartMVC.Data;
using AgrismartMVC.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AgrismartMVC.Controllers.Api;

[ApiController, Route("api/merchant/products"), Authorize(Roles = "MERCHANT")]
public class MerchantProductsController(AgrismartDbContext db) : ControllerBase
{
    private long UserId => long.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private IQueryable<ProductEntity> Owned => db.Products.Where(p =>
        !p.Store!.IsWarehouse && p.Store.Merchant!.UserId == UserId && p.Store.Merchant.ApprovalStatus=="APPROVED" && p.ProductStatus != "DISCONTINUED");

    [HttpGet]
    public async Task<IActionResult> List() => Ok(await Owned.OrderByDescending(p => p.ProductId)
        .Select(p => new {
            id = "db_" + p.ProductId.ToString(), name = p.ProductName, nameAr = p.ProductNameAr,
            botanical = p.BotanicalName ?? "", category = p.CategoryId.ToString(), categoryName = p.Category!.CategoryName,
            price = p.ListPrice ?? p.RetailPrice, salePrice = p.ListPrice == null ? (decimal?)null : p.RetailPrice,
            p.WholesalePrice, image = p.ImageUrl ?? "", traits = p.Traits ?? "",
            stock = p.Inventory == null ? 0 : p.Inventory.QuantityOnHand,
            status = p.ProductStatus == "ACTIVE" && p.Inventory!.QuantityOnHand > 0 ? "in-stock" : "out-of-stock"
        }).ToListAsync());

    public record Input([Required, MaxLength(200)] string Name, [MaxLength(200)] string? NameAr,
        [MaxLength(200)] string? Botanical, int Category, [Range(0, int.MaxValue)] int Stock,
        [Range(0.01, 999999999)] decimal Price, decimal? SalePrice, decimal? WholesalePrice,
        [MaxLength(1000)] string? Image, string? Traits, string? Status, int? PreviousStock);

    [HttpPost, HttpPut("{id:long}")]
    public async Task<IActionResult> Save(Input input, [FromRoute] long? id = null)
    {
        if (input.SalePrice is <= 0 || input.SalePrice >= input.Price || input.WholesalePrice is < 0 or > 999999999)
            return BadRequest("Invalid prices.");
        await using var tx = await db.BeginExclusiveAsync();
        var name = input.Name.Trim();
        if (await db.Products.AnyAsync(p => p.ProductId != (id ?? 0) && p.ProductName == name))
            return Conflict("This product name is already used.");
        var p = id == null ? new ProductEntity() : await Owned.Include(x => x.Inventory).FirstOrDefaultAsync(x => x.ProductId == id);
        if (p == null) return NotFound();
        if (input.Category != p.CategoryId || id == null)
            if (!await db.Categories.AnyAsync(c => c.CategoryId == input.Category && c.IsActive))
                return BadRequest("Choose an active category.");
        if (id == null)
        {
            var store = await db.Stores.Where(s => !s.IsWarehouse && s.Merchant!.UserId == UserId && s.Merchant.ApprovalStatus=="APPROVED" && s.StoreStatus == "ACTIVE")
                .OrderBy(s => s.StoreId).FirstOrDefaultAsync();
            if (store == null) return BadRequest("An active store is required.");
            p.StoreId = store.StoreId;
            db.Products.Add(p);
        }
        p.ProductName = name;
        p.ProductNameAr = input.NameAr;
        p.CategoryId = input.Category;
        p.BotanicalName = input.Botanical;
        p.Traits = input.Traits;
        p.ImageUrl = input.Image;
        p.ListPrice = input.SalePrice == null ? null : input.Price;
        p.RetailPrice = input.SalePrice ?? input.Price;
        p.WholesalePrice = input.WholesalePrice;
        p.ProductStatus = input.Status == "out-of-stock" && input.Stock > 0 ? "INACTIVE" : "ACTIVE";
        p.UpdatedAt = DateTime.UtcNow;
        p.Inventory ??= new InventoryEntity();
        if (id != null && input.PreviousStock != p.Inventory.QuantityOnHand)
            return Conflict("Stock changed. Refresh the dashboard.");
        p.Inventory.QuantityOnHand = input.Stock;
        p.Inventory.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return Ok(new { p.ProductId });
    }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var product = await Owned.FirstOrDefaultAsync(p => p.ProductId == id);
        if (product == null) return NotFound();
        product.ProductStatus = "DISCONTINUED";
        await db.SaveChangesAsync();
        return NoContent();
    }
}
