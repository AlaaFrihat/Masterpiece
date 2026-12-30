using AgrismartMVC.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace AgrismartMVC.Controllers;

[Authorize(Roles = "MERCHANT")]
public class MerchantController(AgrismartDbContext db) : Controller
{
    public IActionResult Index() => View("Dashboard");
    public IActionResult Dashboard() => View();
    public IActionResult Orders() => View();
    [AllowAnonymous]
    public IActionResult Store() => View();
    public IActionResult Storefront() => View();
    public IActionResult Profile() => View();
    public IActionResult Wallet() => View();
    public IActionResult Analytics() => View();
    public IActionResult Contact() => View();
    public async Task<IActionResult> Invoice(string? id, long? part)
    {
        var uid = long.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var list = db.StoreOrders.AsNoTracking().Where(s => !s.Store!.IsWarehouse && s.Store.Merchant!.UserId == uid);
        if (string.IsNullOrWhiteSpace(id))
            return RedirectToAction(nameof(Orders));
        var number = id.TrimStart('#');
        var rows = await list.Include(s => s.Order).Include(s => s.Store).Include(s => s.Items).Include(s=>s.Shipments)
            .Where(s => s.Order!.OrderNumber == number && (!part.HasValue || s.StoreOrderId == part))
            .Take(2).ToListAsync();
        if (rows.Count != 1) Response.StatusCode = 404;
        return View(rows.Count == 1 ? rows[0] : null);
    }
    public IActionResult Account() => View();
}
