#!/usr/bin/env node

/**
 * Munro Product Sync Pro
 *
 * CLI tool to sync products from Goodshuffle Pro → WooCommerce.
 *
 * Usage:
 *   node src/index.js            # Full sync
 *   node src/index.js --dry-run  # Preview changes without writing to WooCommerce
 */

import 'dotenv/config';
import { GoodshuffleClient } from './goodshuffle.js';
import { WooCommerceClient } from './woocommerce.js';
import { mapGoodshuffleToWooCommerce, getCategoryNames, getTagNames } from './mapper.js';

// ── Configuration ─────────────────────────────────────────────

const config = {
  goodshuffle: {
    browserKey: process.env.GOODSHUFFLE_BROWSER_KEY,
    allowedOrigin: process.env.GOODSHUFFLE_ALLOWED_ORIGIN,
    rateType: process.env.GOODSHUFFLE_RATE_TYPE || 'DAILY',
    pageSize: parseInt(process.env.GOODSHUFFLE_PAGE_SIZE || '50', 10),
  },
  woocommerce: {
    url: process.env.WOOCOMMERCE_URL,
    consumerKey: process.env.WOOCOMMERCE_CONSUMER_KEY,
    consumerSecret: process.env.WOOCOMMERCE_CONSUMER_SECRET,
    batchSize: parseInt(process.env.WOOCOMMERCE_BATCH_SIZE || '20', 10),
  },
};

const isDryRun = process.argv.includes('--dry-run');

// ── Logging ───────────────────────────────────────────────────

function log(msg) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] ${msg}`);
}

function logError(msg, err) {
  const ts = new Date().toISOString();
  console.error(`[${ts}] ERROR: ${msg}`);
  if (err?.message) console.error(`  ${err.message}`);
}

// ── Main Sync Logic ───────────────────────────────────────────

async function sync() {
  log('Starting Goodshuffle → WooCommerce product sync');
  if (isDryRun) log('DRY RUN mode — no changes will be written to WooCommerce');

  // 1. Initialize clients
  const gs = new GoodshuffleClient({
    browserKey: config.goodshuffle.browserKey,
    allowedOrigin: config.goodshuffle.allowedOrigin,
  });

  const wc = new WooCommerceClient({
    url: config.woocommerce.url,
    consumerKey: config.woocommerce.consumerKey,
    consumerSecret: config.woocommerce.consumerSecret,
  });

  // 2. Fetch all products from both sources
  log('Fetching items from Goodshuffle Pro...');
  const gsItems = await gs.getAllItems({ pageSize: config.goodshuffle.pageSize });
  log(`  Found ${gsItems.length} items in Goodshuffle`);

  if (gsItems.length === 0) {
    log('No items found in Goodshuffle. Nothing to sync.');
    return;
  }

  log('Fetching existing products from WooCommerce...');
  const wcProducts = await wc.getAllProductsBySku();
  log(`  Found ${wcProducts.size} products in WooCommerce`);

  // 3. Resolve categories and tags, then map items to WooCommerce payloads
  log('Mapping products and resolving categories/tags...');

  const toCreate = [];
  const toUpdate = [];

  for (const item of gsItems) {
    try {
      // Resolve category IDs
      const catNames = getCategoryNames(item);
      const categoryIds = [];
      if (!isDryRun) {
        for (const name of catNames) {
          const id = await wc.ensureCategory(name);
          categoryIds.push(id);
        }
      }

      // Resolve tag IDs
      const tagNames = getTagNames(item);
      const tagIds = [];
      if (!isDryRun) {
        for (const name of tagNames) {
          const id = await wc.ensureTag(name);
          tagIds.push(id);
        }
      }

      // Build WooCommerce product payload
      const wcData = mapGoodshuffleToWooCommerce(item, {
        rateType: config.goodshuffle.rateType,
        categoryIds,
        tagIds,
      });

      // Decide create vs. update
      const existing = wcProducts.get(wcData.sku);
      if (existing) {
        toUpdate.push({ id: existing.id, ...wcData });
      } else {
        toCreate.push(wcData);
      }
    } catch (err) {
      logError(`Failed to map item "${item.title}" (${item.id})`, err);
    }
  }

  log(`  ${toCreate.length} new products to create`);
  log(`  ${toUpdate.length} existing products to update`);

  // 4. Dry run summary
  if (isDryRun) {
    log('\n--- DRY RUN SUMMARY ---');
    if (toCreate.length > 0) {
      log('\nProducts to CREATE:');
      for (const p of toCreate) {
        log(`  + ${p.name} (SKU: ${p.sku}) — $${p.regular_price || 'N/A'}`);
      }
    }
    if (toUpdate.length > 0) {
      log('\nProducts to UPDATE:');
      for (const p of toUpdate) {
        log(`  ~ ${p.name} (SKU: ${p.sku}, WC ID: ${p.id}) — $${p.regular_price || 'N/A'}`);
      }
    }
    log('\nDry run complete. No changes were made.');
    return;
  }

  // 5. Batch write to WooCommerce
  if (toCreate.length === 0 && toUpdate.length === 0) {
    log('Everything is up to date. Nothing to sync.');
    return;
  }

  log('Writing products to WooCommerce...');
  const results = await wc.batchProducts(
    { create: toCreate, update: toUpdate },
    config.woocommerce.batchSize,
  );

  log(`  Created: ${results.created.length}`);
  log(`  Updated: ${results.updated.length}`);

  // Check for per-item errors in batch responses
  const errors = [
    ...results.created.filter(r => r.error),
    ...results.updated.filter(r => r.error),
  ];
  if (errors.length > 0) {
    log(`  Errors: ${errors.length}`);
    for (const e of errors) {
      logError(`  Product ${e.sku || e.id}: ${e.error?.message || JSON.stringify(e.error)}`);
    }
  }

  log('Sync complete!');
}

// ── Run ───────────────────────────────────────────────────────

sync().catch(err => {
  logError('Sync failed', err);
  process.exit(1);
});
