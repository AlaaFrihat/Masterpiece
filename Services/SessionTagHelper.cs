using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.AspNetCore.Mvc.ViewFeatures;
using Microsoft.AspNetCore.Razor.TagHelpers;
using System.Security.Claims;
using System.Text.Json;

namespace AgrismartMVC.Services;

[HtmlTargetElement("body")]
public class SessionTagHelper : TagHelper
{
    [ViewContext, HtmlAttributeNotBound]
    public ViewContext ViewContext { get; set; } = null!;

    public override void Process(TagHelperContext context, TagHelperOutput output)
    {
        var http = ViewContext.HttpContext;
        var user = http.User;
        var role = user.IsInRole("ADMIN") ? "admin" : user.IsInRole("MERCHANT") ? "merchant" : "customer";
        http.Response.Headers.CacheControl = "private, no-store";
        output.Attributes.SetAttribute("data-identity", user.Identity?.IsAuthenticated == true
            ? JsonSerializer.Serialize(new { id = user.FindFirstValue(ClaimTypes.NameIdentifier),
                name = user.Identity.Name, email = user.FindFirstValue(ClaimTypes.Email), role,
                accountType = role == "merchant" ? "business" : role == "admin" ? "admin" : "personal" })
            : "null");
    }
}
