using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgrismartMVC.Controllers;

[Authorize(Roles = "ADMIN")]
public class AdminController : Controller
{
    public IActionResult Index() => View("Dashboard");

    [AllowAnonymous]
    [HttpGet]
    [Route("Admin/index.html")]
    [Route("Admin/Logout")]
    public async Task<IActionResult> AdminLogoutRedirect()
    {
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return Redirect("/");
    }

    public IActionResult Dashboard() => View();
    public IActionResult Inventory() => View();
    public IActionResult Categories() => View();
    public IActionResult Nurseries() => View();
    public IActionResult Customers() => View();
    public IActionResult Analytics() => View();
    public IActionResult Settings() => View();
    public IActionResult Live() => View();
}
