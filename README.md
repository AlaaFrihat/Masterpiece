# 🌱 AgriSmart

A bilingual (Arabic / English) online marketplace for plants and nurseries in Jordan, built with **ASP.NET Core MVC on .NET 10**. Customers shop from many nurseries in one cart, merchants run their own stores, and admins manage the whole platform. A local AI assistant helps with plant care.

> Built as my graduation project at **Orange Coding Academy**.

## ✨ Features

- **Three portals:** customer storefront, merchant dashboard and admin dashboard, with role-based access (`CUSTOMER`, `MERCHANT`, `ADMIN`).
- **Multi-store checkout:** one order is split per store, stock is deducted atomically, and unpaid orders are cancelled after 35 minutes with the stock returned.
- **Real online payments:** Stripe Checkout and PayPal Orders API, with the order total calculated on the server.
- **Coupons** and order tracking.
- **Bilingual UI:** Arabic (RTL) and English, with light and dark mode.
- **Nearby stores map** built with Leaflet.
- **AI plant-care assistant** running locally with Ollama.
- **Relational database** with 15+ tables and composite foreign keys to keep data scoped per store.

## 🧰 Tech stack

| Layer | Technology |
|---|---|
| Server | ASP.NET Core MVC, C#, .NET 10 |
| Data | Entity Framework Core 10 (Code First), SQL Server |
| Front end | Razor views, CSS, vanilla JavaScript, Leaflet |
| Auth | Cookie authentication with roles |
| Payments | Stripe.net, PayPal Orders API |
| AI | Ollama (local model) |

## 🚀 Run it locally

You need the **.NET 10 SDK** and **SQL Server** (a local instance on `localhost`).

```powershell
git clone https://github.com/AlaaFrihat/Masterpiece.git
cd Masterpiece
dotnet run
```

The database `AgrismartDB` and its sample data are created automatically on first run.

**Optional features**

- **Card and PayPal payments:** put your own *test* keys in user secrets (never in `appsettings.json`):

  ```powershell
  dotnet user-secrets set "Stripe:SecretKey" "sk_test_..."
  dotnet user-secrets set "Stripe:WebhookSecret" "whsec_..."
  dotnet user-secrets set "PayPal:ClientId" "..."
  dotnet user-secrets set "PayPal:ClientSecret" "..."
  ```

- **Demo sign-in for the admin:** the "Use demo account" button fills in the admin password only if you save it on your computer:

  ```powershell
  dotnet user-secrets set "Demo:AdminPassword" "your admin password"
  ```

- **AI assistant:** install [Ollama](https://ollama.com), pull the model named in `appsettings.json` (`Ollama:Model`) and keep it running on port `11434`.

## 📂 Project structure

```text
Controllers/   MVC controllers and the JSON API (Api/)
Models/        Entities and view models
Data/          DbContext and seed data
Services/      Payments, AI and background services
Views/         Razor views for the three portals
wwwroot/       CSS, JavaScript and static assets
database/      SQL script and ERD
```

## 📌 Project status

This is a portfolio project. Login, orders, payments, cart and coupons run against the database. The admin and merchant figures are counted from delivered orders. To try them with more data, run `database/sample-data-add.sql`; `database/sample-data-remove.sql` takes it out again.

## 👤 Author

**Ala'a Freihat**, Junior Full-Stack .NET Developer
[LinkedIn](https://www.linkedin.com/in/alaafrihat/) · [Portfolio](https://alaafrihat.github.io/Portfolio/) · [GitHub](https://github.com/AlaaFrihat)
