using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgrismartMVC.Controllers;

[Authorize]
public class CartController : Controller
{
    [HttpGet]
    [Route("Cart")]
    [Route("Cart/Index")]
    [Route("cart.html")]
    [Route("customer/cart.html")]
    public IActionResult Index() => View();

    [HttpGet]
    [Route("Cart/Checkout")]
    [Route("checkout")]
    [Route("checkout.html")]
    [Route("customer/checkout.html")]
    public IActionResult Checkout() => View();

    [HttpGet]
    [Route("Cart/Payment")]
    [Route("payment")]
    [Route("payment.html")]
    [Route("customer/payment.html")]
    public IActionResult Payment() => View();

    [HttpGet]
    [Route("Cart/OrderComplete")]
    [Route("order-complete")]
    [Route("order-complete.html")]
    [Route("customer/order-complete.html")]
    public IActionResult OrderComplete() => View();
}
