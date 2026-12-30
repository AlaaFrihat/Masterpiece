using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgrismartMVC.Controllers;

public class AccountController : Controller
{
    public IActionResult Login() => View();
    public IActionResult Register() => View();
    public IActionResult AdminLogin() => View();
    [Authorize]
    public IActionResult MyAccount() => View();

    [HttpGet]
    [Route("Account/index.html")]
    [Route("customer/index.html")]
    [Route("Account/Logout")]
    public IActionResult LogoutRedirect() => Redirect("/");

    [HttpGet]
    [Route("Account/OrderTracking")]
    [Route("Account/OrderStatus")]
    [Route("Account/Review")]
    [Route("order-tracking")]
    [Route("order-tracking.html")]
    [Route("customer/order-tracking.html")]
    [Authorize]
    public IActionResult OrderTracking(string? id)
    {
        ViewData["OrderId"] = id ?? "";
        return View();
    }
}
