# OfferMart — Flagsmith Experimentation E-Commerce Starter Template

**Toggle Wars Entry — Track 03: Experimentation & A/B Testing**

A complete React + Vite e-commerce checkout A/B testing starter built on **Flagsmith Experimentation** (`@flagsmith/flagsmith` v12.4+ and `@flagsmith/nodejs` v9.5+), supporting both **self-hosted open-source Flagsmith** and **Flagsmith Cloud**.

## How Flagsmith Was Used
1. **Multivariate Feature Flag (`checkout_offer`):** 50/50 split comparing **Variant A (`discount_50` — ₹50 off orders ₹500+)** vs. **Variant B (`free_delivery` — Free delivery on orders ₹500+)**, pre-selected via `useExperiment("checkout_offer")` with an interactive in-cart ₹500+ offer selector.
2. **Warehouse-Backed Exposure & Conversion Tracking:** Connected a data warehouse to join flag exposures with `flagsmith.trackEvent("purchase_completed")` and `flagsmith.flushEvents()` on ₹500+ checkout completion.
3. **Metric & Experiment Analysis (`checkout_offer_ab_test`):** Tracked `completed_purchases` across 240 simulated shoppers (`npm run simulate`) — **`free_delivery` converted at 25.42% (30/118)** vs. **`discount_50` at 16.39% (20/122)**.
4. **Flagsmith CLI Workflow:** Bound project and environment config via `flagsmith init` (`flagsmith.json`).

## Option A: Run with Self-Hosted Open-Source Flagsmith (Docker)
1. Start Flagsmith on `http://localhost:8000`: `docker compose up -d`
2. Create an account at `http://localhost:8000`, connect a warehouse, create multivariate flag `checkout_offer` (`discount_50` vs. `free_delivery`), and start an experiment tracking `purchase_completed`.
3. Copy `.env.example` to `.env`, set `VITE_FLAGSMITH_ENVIRONMENT_KEY`, and uncomment the `localhost:8000` URLs.
4. Run `npm install && npm run dev`

## Option B: Run with Flagsmith Cloud
1. Copy `.env.example` to `.env` and set `VITE_FLAGSMITH_ENVIRONMENT_KEY`.
2. Start the UI: `npm install && npm run dev`
3. Run simulated traffic (240 test users): `npm run simulate`
