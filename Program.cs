using System.Security.Claims;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.EntityFrameworkCore;
using AgrismartMVC.Data;
using AgrismartMVC.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllersWithViews();
builder.Services.AddHttpClient("Ollama", client =>
{
    client.Timeout = TimeSpan.FromMinutes(3);
});

// Server-side cookie authentication (roles: CUSTOMER, MERCHANT, ADMIN)
builder.Services
    .AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "agrismart.auth";
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Lax;
        options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
        options.ExpireTimeSpan = TimeSpan.FromHours(8);
        options.SlidingExpiration = true;
        // A session ends when its password changes or its account is no longer active.
        options.Events.OnValidatePrincipal = async ctx =>
        {
            var hash = long.TryParse(ctx.Principal?.FindFirstValue(ClaimTypes.NameIdentifier), out var id)
                ? await ctx.HttpContext.RequestServices.GetRequiredService<AgrismartDbContext>().Users
                    .Where(u => u.UserId == id && u.AccountStatus == "ACTIVE").Select(u => u.PasswordHash)
                    .SingleOrDefaultAsync(ctx.HttpContext.RequestAborted)
                : null;
            if (hash != null && ctx.Principal!.FindFirstValue(Passwords.StampClaim) == Passwords.Stamp(hash)) return;
            ctx.RejectPrincipal();
            await ctx.HttpContext.SignOutAsync(ctx.Scheme.Name);
        };
        options.Events.OnRedirectToLogin = ctx =>
        {
            if (ctx.Request.Path.StartsWithSegments("/api"))
            {
                ctx.Response.StatusCode = StatusCodes.Status401Unauthorized;
                return Task.CompletedTask;
            }
            var target = ctx.Request.Path.StartsWithSegments("/Admin", StringComparison.OrdinalIgnoreCase)
                ? "/Account/AdminLogin?required=1"
                : "/Account/Login?required=1";
            ctx.Response.Redirect(target + "&returnTo=" + Uri.EscapeDataString(ctx.Request.Path + ctx.Request.QueryString));
            return Task.CompletedTask;
        };
        options.Events.OnRedirectToAccessDenied = ctx =>
        {
            if (ctx.Request.Path.StartsWithSegments("/api"))
            {
                ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
                return Task.CompletedTask;
            }
            ctx.Response.Redirect("/");
            return Task.CompletedTask;
        };
    });
builder.Services.AddAuthorization();

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    // Messages to the admin, with attachments up to 10 MB: 5 every 10 minutes per user or visitor address.
    options.AddPolicy("contact", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            httpContext.User.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? "ip:" + httpContext.Connection.RemoteIpAddress,
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(10),
                QueueLimit = 0
            }));
    // Limit AI chat calls per signed-in user so the local model cannot be flooded.
    options.AddPolicy("ai-chat", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            httpContext.User.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? httpContext.Connection.RemoteIpAddress?.ToString()
                ?? "anonymous",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 12,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));
});

// Register SQL Server Entity Framework Core Database Context
builder.Services.AddDbContext<AgrismartDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddSingleton<LoginGuard>();
builder.Services.AddScoped<StripePaymentService>();
builder.Services.AddHttpClient<PayPalPaymentService>();
builder.Services.AddHostedService<PendingPaymentCleanupService>();

var app = builder.Build();

// Seed and initialize database
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<AgrismartDbContext>();
        DbInitializer.Initialize(context, builder.Configuration["Seed:AdminPassword"], app.Environment.IsDevelopment());
        if (context.Users.Any(u => u.PasswordHash == PublishedPasswords.Admin && u.AccountStatus == "ACTIVE"))
            services.GetRequiredService<ILogger<Program>>().LogWarning(
                "An admin account still uses the published demo password. Change it in My account > Password. It is refused outside Development.");
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred while seeding AgrismartDB.");
    }
}

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();

// Legacy and relative .html redirection middleware
app.Use(async (context, next) =>
{
    var path = context.Request.Path.Value ?? "";
    if (path.EndsWith(".html", StringComparison.OrdinalIgnoreCase))
    {
        var lower = path.ToLowerInvariant();
        if (lower.EndsWith("/index.html") || lower == "/index.html")
        {
            context.Response.Redirect("/", false);
            return;
        }
        if (lower.EndsWith("pots-accessories.html"))
        {
            context.Response.Redirect("/Shop/Pots", false);
            return;
        }
        if (lower.EndsWith("seeds.html"))
        {
            context.Response.Redirect("/Shop/Seeds", false);
            return;
        }
        if (lower.EndsWith("shop.html"))
        {
            context.Response.Redirect("/Shop", false);
            return;
        }
        if (lower.EndsWith("product.html"))
        {
            var q = context.Request.QueryString.Value ?? "";
            context.Response.Redirect("/Shop/Details" + q, false);
            return;
        }
        if (lower.EndsWith("cart.html"))
        {
            context.Response.Redirect("/Cart", false);
            return;
        }
        if (lower.EndsWith("checkout.html"))
        {
            context.Response.Redirect("/Cart/Checkout", false);
            return;
        }
        if (lower.EndsWith("payment.html"))
        {
            context.Response.Redirect("/Cart/Payment", false);
            return;
        }
        if (lower.EndsWith("order-complete.html"))
        {
            context.Response.Redirect("/Cart/OrderComplete", false);
            return;
        }
        if (lower.EndsWith("track-order.html") || lower.EndsWith("order-tracking.html"))
        {
            var q = context.Request.QueryString.Value ?? "";
            context.Response.Redirect("/Account/OrderTracking" + q, false);
            return;
        }
        if (lower.EndsWith("login.html"))
        {
            context.Response.Redirect("/Account/Login", false);
            return;
        }
        if (lower.EndsWith("register.html"))
        {
            context.Response.Redirect("/Account/Register", false);
            return;
        }
        if (lower.EndsWith("account.html"))
        {
            context.Response.Redirect(lower.Contains("merchant") ? "/Merchant/Account" : "/Account/MyAccount", false);
            return;
        }
        if (lower.EndsWith("about.html"))
        {
            context.Response.Redirect("/Home/About", false);
            return;
        }
        if (lower.EndsWith("contact.html"))
        {
            context.Response.Redirect(lower.Contains("merchant") ? "/Merchant/Contact" : "/Home/Contact", false);
            return;
        }
        if (lower.EndsWith("ai-assistant.html"))
        {
            context.Response.Redirect("/Home/AiAssistant", false);
            return;
        }
        if (lower.EndsWith("nearby-stores.html"))
        {
            context.Response.Redirect("/Home/NearbyStores", false);
            return;
        }
        if (lower.EndsWith("stores.html") || lower.EndsWith("store.html"))
        {
            var q = context.Request.QueryString.Value ?? "";
            context.Response.Redirect(lower.Contains("merchant") ? "/Merchant/Store" + q : "/Home/Stores" + q, false);
            return;
        }
        if (lower.Contains("merchant"))
        {
            if (lower.EndsWith("dashboard.html")) { context.Response.Redirect("/Merchant/Dashboard", false); return; }
            if (lower.EndsWith("orders.html")) { context.Response.Redirect("/Merchant/Orders", false); return; }
            if (lower.EndsWith("wallet.html")) { context.Response.Redirect("/Merchant/Wallet", false); return; }
            if (lower.EndsWith("analytics.html")) { context.Response.Redirect("/Merchant/Analytics", false); return; }
            if (lower.EndsWith("profile.html")) { context.Response.Redirect("/Merchant/Profile", false); return; }
            if (lower.EndsWith("invoice.html")) { context.Response.Redirect("/Merchant/Invoice" + context.Request.QueryString, false); return; }
        }
        if (lower.Contains("admin"))
        {
            if (lower.EndsWith("dashboard.html")) { context.Response.Redirect("/Admin/Dashboard", false); return; }
            if (lower.EndsWith("analytics.html")) { context.Response.Redirect("/Admin/Analytics", false); return; }
            if (lower.EndsWith("categories.html")) { context.Response.Redirect("/Admin/Categories", false); return; }
            if (lower.EndsWith("customers.html")) { context.Response.Redirect("/Admin/Customers", false); return; }
            if (lower.EndsWith("inventory.html")) { context.Response.Redirect("/Admin/Inventory", false); return; }
            if (lower.EndsWith("live.html")) { context.Response.Redirect("/Admin/Live", false); return; }
            if (lower.EndsWith("nurseries.html")) { context.Response.Redirect("/Admin/Nurseries", false); return; }
            if (lower.EndsWith("settings.html")) { context.Response.Redirect("/Admin/Settings", false); return; }
        }
    }
    await next();
});

app.UseStaticFiles();
app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

// Read permissions from the latest saved policy even for existing admin cookies.
app.Use(async (http, next) =>
{
    var action = http.GetEndpoint()?.Metadata.GetMetadata<Microsoft.AspNetCore.Mvc.Controllers.ControllerActionDescriptor>();
    if (http.User.IsInRole("ADMIN") && action != null)
    {
        var write = !HttpMethods.IsGet(http.Request.Method) && !HttpMethods.IsHead(http.Request.Method);
        var settings = (action.ControllerName=="Operations" && action.ActionName is "Get" or "Save") ||
                       (action.ControllerName=="Admin" && action.ActionName=="Settings");
        var dispatch = action.ControllerName=="OrderDesk" && action.ActionName=="Update";
        if (settings || write && (dispatch || action.ControllerName is "Categories" or "Warehouse" or "Support" or "Reviews"))
        {
            var context=http.RequestServices.GetRequiredService<AgrismartDbContext>();
            var policy=await AgrismartMVC.Models.Operations.Read(context);
            if (!long.TryParse(http.User.FindFirstValue(ClaimTypes.NameIdentifier),out var id) ||
                !(policy.Access(id)=="admin" || dispatch && policy.Access(id)=="dispatch"))
            {
                http.Response.StatusCode=403;
                return;
            }
        }
    }
    await next();
});
app.UseRateLimiter();

app.MapStaticAssets();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}")
    .WithStaticAssets();

app.Run();
