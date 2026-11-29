# OfferMart — Flagsmith Experimentation E-Commerce Starter Template

React + Vite e-commerce checkout A/B testing starter built on Flagsmith Experimentation (`@flagsmith/flagsmith` v12.4+ and `@flagsmith/nodejs` v9.5+), supporting both self-hosted open-source Flagsmith and Flagsmith Cloud.

## Experiment Setup
- **Feature Flag:** `checkout_offer` (Multivariate)
- **Variant A (Control):** `discount_50` — ₹50 off orders ₹500+
- **Variant B (Variation):** `free_delivery` — Free delivery on orders ₹500+
- **Metric:** `completed_purchases` (Event: `purchase_completed`)

## Run Locally with Self-Hosted Flagsmith
1. Start Flagsmith: `docker compose up -d`
2. Create an account at `http://localhost:8000`, connect a warehouse, and copy your Client-side Environment Key.
3. Copy `.env.example` to `.env` and set `VITE_FLAGSMITH_ENVIRONMENT_KEY` plus the `localhost:8000` URLs.
4. Install & run: `npm install && npm run dev`

## Run with Flagsmith Cloud
1. Copy `.env.example` to `.env` and set `VITE_FLAGSMITH_ENVIRONMENT_KEY`.
2. Run the UI: `npm install && npm run dev`
3. Run simulated test traffic: `npm run simulate`
