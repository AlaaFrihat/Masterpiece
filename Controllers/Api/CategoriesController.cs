using System.Text.RegularExpressions;
using AgrismartMVC.Data;
using AgrismartMVC.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AgrismartMVC.Controllers.Api;

[ApiController, Route("api/categories")]
public class CategoriesController(AgrismartDbContext db) : ControllerBase
{
    private const string Featured = "Active & Featured";
    private const string Navigation = "Active in Top Nav";
    private const string Hidden = "Hidden / Draft";
    private static string Slug(CategoryEntity c) => c.Slug ?? $"group-{c.CategoryId}";

    [HttpGet]
    public async Task<IActionResult> List()
    {
        var rows = await db.Categories.AsNoTracking().Where(c => c.IsActive)
            .OrderBy(c => c.CategoryName).ToListAsync();
        return Ok(rows.Select(c => new { id = c.CategoryId, name = c.CategoryName,
            nameAr = c.CategoryNameAr, slug = Slug(c), c.InTopNav }));
    }

    [HttpGet("inventory"), Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Inventory() => Ok(await db.Products
        .Where(p => p.ProductStatus != "DISCONTINUED")
        .OrderBy(p => p.ProductName)
        .Select(p => new { id=p.ProductId,p.CategoryId,warehouse=p.Store!.IsWarehouse,p.UpdatedAt,nameAr=p.ProductNameAr,image=p.ImageUrl, name = p.ProductName, store = p.Store!.StoreName,
            category = p.Category!.CategoryName, price = p.RetailPrice,
            stock = p.Inventory == null ? 0 : p.Inventory.QuantityOnHand, status = p.ProductStatus })
        .ToListAsync());

    [HttpGet("admin"), Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Report()
    {
        var since = DateTime.UtcNow.AddDays(-30);
        var counts = await db.Products.Where(p => p.ProductStatus == "ACTIVE")
            .GroupBy(p => p.CategoryId).Select(g => new { Id = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Id, x => x.Count);
        var totals = await db.OrderItems.Where(i => i.ProductId != null &&
                i.StoreOrder!.Order!.CreatedAt >= since && i.StoreOrder.FulfillmentStatus != "CANCELLED" &&
                i.StoreOrder.Order.OrderStatus != "CANCELLED" && i.StoreOrder.Order.OrderStatus != "PENDING_PAYMENT")
            .GroupBy(i => new { i.Product!.CategoryId, i.ProductId, i.Product.ProductName })
            .Select(g => new { g.Key.CategoryId, g.Key.ProductName, Amount = g.Sum(i => i.Quantity * i.UnitPriceSnapshot) })
            .ToListAsync();
        var sales = totals.ToLookup(t => t.CategoryId);
        var rows = await db.Categories.AsNoTracking().OrderByDescending(c => c.CategoryId).ToListAsync();
        return Ok(rows.Select(c => new {
            id = c.CategoryId.ToString(), name = c.CategoryName, nameAr = c.CategoryNameAr,
            division = c.Division, slug = "/categories/" + Slug(c),
            count = counts.GetValueOrDefault(c.CategoryId),
            amount = sales[c.CategoryId].Sum(t => t.Amount),
            topItem = sales[c.CategoryId].OrderByDescending(t => t.Amount).FirstOrDefault()?.ProductName ?? "—",
            visibility = !c.IsActive ? Hidden : c.InTopNav ? Navigation : Featured
        }));
    }

    public record Input(string Name, string? NameAr, string? Slug, string? Division, string Visibility);

    [HttpPost, HttpPut("{id:int}"), Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Save(Input input, [FromRoute] int? id = null)
    {
        var name = input.Name.Trim();
        var raw = Regex.Replace(input.Slug?.Trim() ?? "", "^/?categories/", "");
        var slug = Regex.Replace((raw.Length == 0 ? name : raw).ToLowerInvariant(), @"[^\p{L}\p{Nd}]+", "-").Trim('-');
        if (name.Length is 0 or > 120 || input.NameAr?.Length > 120 || input.Division?.Length > 160 ||
            slug.Length is 0 or > 120 || input.Visibility is not (Featured or Navigation or Hidden))
            return BadRequest("Check category name, slug and visibility.");
        var row = id == null ? new CategoryEntity() : await db.Categories.FindAsync(id.Value);
        if (row == null) return NotFound();
        if (Regex.IsMatch(slug, "^group-[0-9]+$") && slug != Slug(row))
            return Conflict("This slug is reserved.");
        if (await db.Categories.AnyAsync(c => c.CategoryId != (id ?? 0) && (c.CategoryName == name || c.Slug == slug)))
            return Conflict("Category name or slug already exists.");
        row.CategoryName = name;
        row.CategoryNameAr = input.NameAr?.Trim();
        row.Slug = slug;
        row.Division = input.Division?.Trim();
        row.IsActive = input.Visibility != Hidden;
        row.InTopNav = input.Visibility == Navigation;
        if (id == null) db.Categories.Add(row);
        try { await db.SaveChangesAsync(); }
        catch (DbUpdateException) { return Conflict("Could not save. Check the category slug."); }
        return Ok(new { id = row.CategoryId });
    }

    [HttpDelete("{id:int}"), Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Delete(int id)
    {
        var row = await db.Categories.FindAsync(id);
        if (row == null) return NotFound();
        if (await db.Products.AnyAsync(p => p.CategoryId == id) || await db.Categories.AnyAsync(c => c.ParentCategoryId == id))
            return Conflict("Category in use. Hide it or move its products and subcategories first.");
        db.Categories.Remove(row);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
