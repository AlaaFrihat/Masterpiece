using Microsoft.AspNetCore.Mvc;

namespace AgrismartMVC.Controllers;

public class MerchantController : Controller
{
    public IActionResult Index() => View("Dashboard");
    public IActionResult Dashboard() => View();
    public IActionResult Orders() => View();
    public IActionResult Store() => View();
    public IActionResult Storefront() => View();
    public IActionResult Profile() => View();
    public IActionResult Wallet() => View();
    public IActionResult Analytics() => View();
    public IActionResult Contact() => View();
    public IActionResult Invoice(string? id)
    {
        ViewData["OrderId"] = id ?? "#AG-M801";
        return View();
    }
    public IActionResult Account() => View();
}
