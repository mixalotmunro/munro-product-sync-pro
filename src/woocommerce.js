/**
 * WooCommerce REST API client wrapper.
 *
 * Handles product CRUD and batch operations, plus category/tag management.
 */

import WooCommerceRestApi from '@woocommerce/woocommerce-rest-api';

export class WooCommerceClient {
  constructor({ url, consumerKey, consumerSecret }) {
    if (!url) throw new Error('WOOCOMMERCE_URL is required');
    if (!consumerKey) throw new Error('WOOCOMMERCE_CONSUMER_KEY is required');
    if (!consumerSecret) throw new Error('WOOCOMMERCE_CONSUMER_SECRET is required');

    this.api = new WooCommerceRestApi.default({
      url,
      consumerKey,
      consumerSecret,
      version: 'wc/v3',
    });

    // Caches to avoid redundant API calls
    this._categoryCache = null;
    this._tagCache = null;
  }

  // ── Products ────────────────────────────────────────────────

  /**
   * Fetch all existing products, paginating automatically.
   * Returns a map of SKU → product for fast lookups.
   */
  async getAllProductsBySku() {
    const map = new Map();
    let page = 1;
    const perPage = 100;

    while (true) {
      const { data } = await this.api.get('products', { per_page: perPage, page });
      for (const product of data) {
        if (product.sku) {
          map.set(product.sku, product);
        }
      }
      if (data.length < perPage) break;
      page++;
    }

    return map;
  }

  /**
   * Batch create/update products.
   * WooCommerce allows up to 100 per batch request.
   */
  async batchProducts({ create = [], update = [] }, batchSize = 20) {
    const results = { created: [], updated: [], errors: [] };

    // Process creates in batches
    for (let i = 0; i < create.length; i += batchSize) {
      const batch = create.slice(i, i + batchSize);
      const { data } = await this.api.post('products/batch', { create: batch });
      results.created.push(...(data.create || []));
    }

    // Process updates in batches
    for (let i = 0; i < update.length; i += batchSize) {
      const batch = update.slice(i, i + batchSize);
      const { data } = await this.api.post('products/batch', { update: batch });
      results.updated.push(...(data.update || []));
    }

    return results;
  }

  // ── Categories ──────────────────────────────────────────────

  /**
   * Get or create a product category by name.
   * Returns the WooCommerce category ID.
   */
  async ensureCategory(name, parentId = 0) {
    if (!this._categoryCache) {
      this._categoryCache = new Map();
      let page = 1;
      while (true) {
        const { data } = await this.api.get('products/categories', {
          per_page: 100,
          page,
          hide_empty: false,
        });
        for (const cat of data) {
          const key = `${cat.name}::${cat.parent}`;
          this._categoryCache.set(key, cat);
        }
        if (data.length < 100) break;
        page++;
      }
    }

    const cacheKey = `${name}::${parentId}`;
    if (this._categoryCache.has(cacheKey)) {
      return this._categoryCache.get(cacheKey).id;
    }

    const { data } = await this.api.post('products/categories', {
      name,
      parent: parentId,
    });
    this._categoryCache.set(cacheKey, data);
    return data.id;
  }

  // ── Tags ────────────────────────────────────────────────────

  /**
   * Get or create a product tag by name.
   * Returns the WooCommerce tag ID.
   */
  async ensureTag(name) {
    if (!this._tagCache) {
      this._tagCache = new Map();
      let page = 1;
      while (true) {
        const { data } = await this.api.get('products/tags', {
          per_page: 100,
          page,
          hide_empty: false,
        });
        for (const tag of data) {
          this._tagCache.set(tag.name, tag);
        }
        if (data.length < 100) break;
        page++;
      }
    }

    if (this._tagCache.has(name)) {
      return this._tagCache.get(name).id;
    }

    const { data } = await this.api.post('products/tags', { name });
    this._tagCache.set(name, data);
    return data.id;
  }
}
