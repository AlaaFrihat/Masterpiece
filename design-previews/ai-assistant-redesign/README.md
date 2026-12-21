# AI Assistant redesign: DEMO (design preview only)

Isolated mock-up for review. It is **not** part of the ASP.NET app:
- lives outside `wwwroot` (not served by the app, not in the build)
- no backend, no API calls, no login; all data is sample data held in memory
- the live page (`Views/Home/AiAssistant.cshtml`, `ai-*.css/js`) is untouched

## Open it
Double-click `index.html` (any modern browser). Fonts load from Google Fonts when online.

## What to review
Home (3 tools + ask box), Diagnose, Suggest a plant, My plants, Chat & help
(chat, find an order, find products, nearby pickup). EN/AR, light/dark, desktop/mobile.
Use the "Demo states" button (bottom corner) to jump to empty / loading / result / error states.

Files: index.html, preview.css, preview.js, art.js, assets/logo.svg (copy of the site logo).
Delete this whole folder to remove the demo.
