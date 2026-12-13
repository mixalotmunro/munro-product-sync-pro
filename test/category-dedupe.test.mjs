/**
 * Regression test for the duplicate-category loop.
 *
 * WordPress runs term names through kses for any user without the
 * `unfiltered_html` capability, so the WooCommerce REST API reads back
 * "Food &amp; Beverage Equipment" for a category whose real name is
 * "Food & Beverage Equipment". Goodshuffle sends the bare form.
 *
 * ensureCategory() used to key its lookup cache on the raw REST name and
 * compare it against the raw Goodshuffle name. Those never matched, so every
 * category containing an ampersand was re-created on every single run, stored
 * re-encoded, and missed again next run. On the live store that produced over a
 * thousand mangled names and several thousand surplus categories.
 *
 * This stubs the REST client so no network or credentials are needed, and
 * asserts that a run over a store which already holds the encoded names creates
 * ONLY the genuinely new category.
 *
 * Run: npm test
 */

import assert from 'node:assert/strict';
import { WooCommerceClient } from '../src/woocommerce.js';

// What the store returns: names as kses stored them.
const STORE = [
  { id: 161304, name: 'Food &amp; Beverage Equipment', parent: 0 },
  { id: 161365, name: 'Floral, Plants, Trees &amp; Supplies', parent: 0 },
  { id: 163587, name: 'Signs &amp; Letters', parent: 0 },
  { id: 184829, name: 'Storage &amp;amp; Organization', parent: 0 }, // doubly encoded
  { id: 166214, name: 'Bleachers – Seat Cushions', parent: 0 },      // no ampersand
];

// What Goodshuffle sends: bare ampersands.
const INCOMING = [
  'Food & Beverage Equipment',
  'Floral, Plants, Trees & Supplies',
  'Signs & Letters',
  'Storage & Organization',
  'Bleachers – Seat Cushions',
  'Genuinely New Category',
];

const created = [];
let nextId = 190000;

const client = Object.create(WooCommerceClient.prototype);
client._categoryCache = null;
client._tagCache = null;
client.api = {
  async get(path) {
    return { data: path === 'products/categories' ? STORE : [] };
  },
  async post(path, body) {
    created.push(body.name);
    return { data: { id: nextId++, name: body.name, parent: body.parent ?? 0 } };
  },
};

const ids = [];
for (const name of INCOMING) ids.push(await client.ensureCategory(name));

assert.deepEqual(
  created,
  ['Genuinely New Category'],
  `expected only the new category to be created, got ${JSON.stringify(created)}`,
);
assert.deepEqual(
  ids.slice(0, 5),
  [161304, 161365, 163587, 184829, 166214],
  'existing categories should resolve to their existing IDs',
);

// A second pass over the same client must create nothing: the category made on
// the first pass was cached under its normalised key as it was created.
const before = created.length;
for (const name of INCOMING) await client.ensureCategory(name);
assert.equal(created.length, before, 'second pass should create nothing at all');

console.log('PASS — encoded, doubly-encoded and bare names all match; only the new category was created.');
