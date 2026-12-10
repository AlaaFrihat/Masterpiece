using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using AgrismartMVC.Models;

namespace AgrismartMVC.Controllers;

public class HomeController : Controller
{
    [HttpGet]
    [Route("")]
    [Route("Home")]
    [Route("Home/Index")]
    [Route("index.html")]
    public IActionResult Index() => View();
    public IActionResult About() => View();
    public IActionResult Contact() => View();
    public IActionResult Stores() => View();
    public IActionResult Nurseries() => View("Stores");
    public IActionResult NearbyStores() => View();
    public IActionResult AiAssistant() => View();

    public IActionResult Privacy() => View();

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
