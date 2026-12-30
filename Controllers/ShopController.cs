using Microsoft.AspNetCore.Mvc;

namespace AgrismartMVC.Controllers;

public class ShopController : Controller
{
    public IActionResult Index() => View();
    [HttpGet("/categories/{slug}")]
    public IActionResult Category(string slug) => RedirectToAction(nameof(Index), new { category = slug });

    public IActionResult Seeds() => View();
    public IActionResult Pots() => View();
    public IActionResult Details(string? id)
    {
        ViewData["ProductId"] = id ?? "plant_1";
        return View();
    }
}
