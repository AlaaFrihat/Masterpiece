using Microsoft.AspNetCore.Mvc;

namespace AgrismartMVC.Controllers;

public class AdminController : Controller
{
    public IActionResult Index() => View("Dashboard");

    [HttpGet]
    [Route("Admin/index.html")]
    [Route("Admin/Logout")]
    public IActionResult AdminLogoutRedirect() => Redirect("/");
    public IActionResult Dashboard() => View();
    public IActionResult Inventory() => View();
    public IActionResult Categories() => View();
    public IActionResult Nurseries() => View();
    public IActionResult Customers() => View();
    public IActionResult Analytics() => View();
    public IActionResult Settings() => View();
    public IActionResult Live() => View();
}
