# BIG TRUCK — Pro 12 Pre-Order Landing Page

High-converting, mobile-first pre-order landing page and Meta Ads demand-test funnel for **BIG TRUCK — Pro 12** (12.4-inch take-apart dump-and-plow toy truck, Ages 3+, 18 big pieces, 9 captive green screws, 5 orange lug nuts, 2 real tools, zero batteries).

## Quick Start

```bash
npm install
npm run dev
npm run build
```

## Meta Ad A/B Price Testing & Attribution

- **Dynamic Price Routing:**
  - Append `?price=44.99` or `?price=49.99` to your Meta Ad destination URL (defaults to `$49.99` if omitted).
  - Assigned price is persisted in `sessionStorage` so refreshing or navigating keeps the visitor locked to their variant.
- **UTM & `fbclid` Capture:** Automatically captures `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, and `fbclid` into hidden form inputs and the JSON webhook payload.
- **Debug Drawer:** Append `?debug=true` to inspect captured UTMs, toggle `$44.99` / `$49.99`, monitor fired `fbq` events, and simulate the 3D game iframe `postMessage` trigger (`BIG_TRUCK_PREORDER_CLICK`).

## Production Configuration

1. **Meta Pixel ID:** Set `META_PIXEL_ID` in `src/tracking.js`.
2. **Reservation Webhook:** Set `WEBHOOK_URL` in `src/data.js` to your Formspree, Make/Zapier, or Google Apps Script endpoint. Reservations also persist locally to `localStorage` (`bt_pro12_reservations`) as a graceful fallback.
3. **GitHub Pages Deployment:** Pushing to `main` automatically builds and deploys `dist/` via `.github/workflows/deploy.yml`. Enable **Settings → Pages → Source: GitHub Actions** on the GitHub repository.
