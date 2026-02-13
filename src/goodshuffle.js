/**
 * Goodshuffle Pro Data API client.
 *
 * Consumes the public website integration API at data.goodshuffle.com.
 * Requires a valid Public Browser Key and an allowed origin header.
 */

const BASE_URL = 'https://data.goodshuffle.com/vendor';
const ACCEPT_HEADER = 'application/vnd.goodshuffle+json; version=1';

export class GoodshuffleClient {
  constructor({ browserKey, allowedOrigin }) {
    if (!browserKey) throw new Error('GOODSHUFFLE_BROWSER_KEY is required');
    if (!allowedOrigin) throw new Error('GOODSHUFFLE_ALLOWED_ORIGIN is required');
    this.baseUrl = `${BASE_URL}/${browserKey}`;
    this.allowedOrigin = allowedOrigin;
  }

  async _fetch(path, params = {}) {
    const url = new URL(`${this.baseUrl}${path}`);
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, value);
      }
    }

    const res = await fetch(url.toString(), {
      headers: {
        'Accept': ACCEPT_HEADER,
        'Origin': this.allowedOrigin,
        'Referer': this.allowedOrigin + '/',
      },
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Goodshuffle API ${res.status}: ${res.statusText} - ${body}`);
    }

    return res.json();
  }

  /**
   * Fetch all inventory items, paginating automatically.
   */
  async getAllItems({ pageSize = 50 } = {}) {
    const items = [];
    let from = 0;
    let total = Infinity;

    while (from < total) {
      const data = await this._fetch('/inventory', { from, size: pageSize });
      total = data.total;
      items.push(...data.items);
      from += pageSize;
      if (data.items.length === 0) break;
    }

    return items;
  }

  /**
   * Fetch a single item by ID.
   */
  async getItem(id) {
    const data = await this._fetch(`/inventory/${encodeURIComponent(id)}`);
    return data.items?.[0] ?? null;
  }

  /**
   * Fetch all categories with item counts.
   */
  async getCategories() {
    return this._fetch('/categories');
  }

  /**
   * Fetch vendor settings.
   */
  async getSettings() {
    return this._fetch('/settings');
  }
}
