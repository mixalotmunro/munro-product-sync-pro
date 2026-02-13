# Munro Product Sync Pro

Sync products from **Goodshuffle Pro** to **WooCommerce** via a Node.js CLI tool.

## How It Works

1. Pulls all inventory items from the Goodshuffle Pro website integration API
2. Maps Goodshuffle fields (title, description, images, pricing, categories, tags, attributes, stock) to WooCommerce product fields
3. Creates new products or updates existing ones in WooCommerce via the REST API
4. Uses the Goodshuffle item ID as a SKU prefix (`gs-{id}`) to track which products have already been synced

## Prerequisites

- **Node.js** 18+
- A **Goodshuffle Pro** account with the Website Integration add-on enabled
- A **WooCommerce** store with REST API keys generated

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` with your credentials:

| Variable | Description |
|---|---|
| `GOODSHUFFLE_BROWSER_KEY` | Your Public Browser Key (Account → Integrations → Website Wishlist) |
| `GOODSHUFFLE_ALLOWED_ORIGIN` | The domain registered in your Goodshuffle account for the integration |
| `WOOCOMMERCE_URL` | Your WooCommerce store URL |
| `WOOCOMMERCE_CONSUMER_KEY` | WooCommerce REST API consumer key |
| `WOOCOMMERCE_CONSUMER_SECRET` | WooCommerce REST API consumer secret |
| `GOODSHUFFLE_RATE_TYPE` | Which price rate to sync (DAILY, HOURLY, WEEKLY, FLAT) — default: DAILY |

## Usage

**Preview changes (dry run):**
```bash
npm run dry-run
```

**Run the sync:**
```bash
npm run sync
```

## What Gets Synced

| Goodshuffle | → | WooCommerce |
|---|---|---|
| Title | → | Product name |
| Description | → | Product description |
| Images | → | Product gallery |
| Price (by rate type) | → | Regular price |
| Category / Groups | → | Product categories |
| Tags | → | Product tags |
| Attributes | → | Product attributes |
| Quantity | → | Stock quantity |

## Project Structure

```
src/
  index.js         — CLI entry point and sync orchestration
  goodshuffle.js   — Goodshuffle Pro data API client
  woocommerce.js   — WooCommerce REST API client wrapper
  mapper.js        — Field mapping from Goodshuffle → WooCommerce
```
