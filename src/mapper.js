/**
 * Maps a Goodshuffle Pro inventory item to a WooCommerce product payload.
 *
 * Goodshuffle item fields (from reverse-engineered API):
 *   id, title, description, category, groups, images, price, quantity,
 *   rate, inventoryType, attributes, tags, related, vendorName, wanted
 *
 * WooCommerce product fields (REST API v3):
 *   name, slug, type, description, short_description, sku, price,
 *   regular_price, images, categories, tags, attributes, manage_stock,
 *   stock_quantity, status
 */

/**
 * Extract a price value from Goodshuffle's price map.
 *
 * Goodshuffle stores prices as a map keyed by rate type (e.g. DAILY, HOURLY).
 * Each entry has a numeric value we can use as the WooCommerce regular_price.
 */
function extractPrice(priceMap, rateType) {
  if (!priceMap || typeof priceMap !== 'object') return '';

  // Try the requested rate type first
  if (rateType && priceMap[rateType]) {
    const entry = priceMap[rateType];
    const value = entry.price ?? entry.amount ?? entry.value ?? entry;
    if (typeof value === 'number') return value.toFixed(2);
    if (typeof value === 'string' && !isNaN(parseFloat(value))) return parseFloat(value).toFixed(2);
  }

  // Fall back to the first available rate
  for (const key of Object.keys(priceMap)) {
    const entry = priceMap[key];
    const value = entry.price ?? entry.amount ?? entry.value ?? entry;
    if (typeof value === 'number') return value.toFixed(2);
    if (typeof value === 'string' && !isNaN(parseFloat(value))) return parseFloat(value).toFixed(2);
  }

  return '';
}

/**
 * Map Goodshuffle images to WooCommerce image format.
 */
function mapImages(images) {
  if (!Array.isArray(images)) return [];
  return images
    .filter(img => img.url || img.src || img.original)
    .map((img, i) => ({
      src: img.url || img.src || img.original,
      alt: img.alt || img.title || '',
      position: i,
    }));
}

/**
 * Map Goodshuffle attributes to WooCommerce product attributes.
 */
function mapAttributes(attributes) {
  if (!Array.isArray(attributes)) return [];
  return attributes
    .filter(attr => attr.name && attr.value)
    .map(attr => ({
      name: attr.name,
      options: Array.isArray(attr.value) ? attr.value : [String(attr.value)],
      visible: true,
    }));
}

/**
 * Convert a Goodshuffle item to a WooCommerce product payload.
 *
 * @param {object} item - Goodshuffle inventory item
 * @param {object} options
 * @param {string} options.rateType - Which price rate to use (e.g. "DAILY")
 * @param {number[]} options.categoryIds - Resolved WooCommerce category IDs
 * @param {number[]} options.tagIds - Resolved WooCommerce tag IDs
 * @returns {object} WooCommerce product data
 */
export function mapGoodshuffleToWooCommerce(item, { rateType, categoryIds = [], tagIds = [] } = {}) {
  const price = extractPrice(item.price, rateType);
  const images = mapImages(item.images);
  const attributes = mapAttributes(item.attributes);

  // Strip HTML tags for short_description, keep full HTML for description
  const description = item.description || '';
  const shortDescription = description.replace(/<[^>]*>/g, '').slice(0, 200);

  return {
    // Use the Goodshuffle item ID as the SKU for matching on subsequent syncs
    sku: `gs-${item.id}`,
    name: item.title || 'Untitled Item',
    type: 'simple',
    status: 'publish',
    description,
    short_description: shortDescription,
    regular_price: price,
    images,
    categories: categoryIds.map(id => ({ id })),
    tags: tagIds.map(id => ({ id })),
    attributes,
    manage_stock: item.quantity != null,
    stock_quantity: item.quantity?.total ?? item.quantity ?? null,
  };
}

/**
 * Get Goodshuffle category and group names from an item.
 */
export function getCategoryNames(item) {
  const names = [];
  if (item.category?.title) names.push(item.category.title);
  if (Array.isArray(item.groups)) {
    for (const group of item.groups) {
      if (group.title) names.push(group.title);
    }
  }
  return names;
}

/**
 * Get Goodshuffle tag names from an item.
 */
export function getTagNames(item) {
  if (!Array.isArray(item.tags)) return [];
  return item.tags.map(t => (typeof t === 'string' ? t : t.name)).filter(Boolean);
}
