import test from 'node:test';
import assert from 'node:assert/strict';
import { buildApiEndpoint, computeIceDxyIndex } from './staticMarketClient';

test('computeIceDxyIndex calculates ICE US Dollar Index accurately from USD-base rates', () => {
  const dxy = computeIceDxyIndex({
    EUR: 1 / 1.05,
    JPY: 150,
    GBP: 1 / 1.27,
    CAD: 1.4,
    SEK: 10.9,
    CHF: 0.88,
  });

  assert.ok(dxy > 105 && dxy < 107.5, `Expected DXY around 106.25, got ${dxy}`);
});

test('computeIceDxyIndex throws on non-positive exchange rates', () => {
  assert.throws(() =>
    computeIceDxyIndex({
      EUR: 0,
      JPY: 150,
      GBP: 0.78,
      CAD: 1.4,
      SEK: 10.9,
      CHF: 0.88,
    })
  );
});

test('buildApiEndpoint joins custom backend base URL and relative paths cleanly', () => {
  assert.equal(buildApiEndpoint('', '/api/market'), '/api/market');
  assert.equal(
    buildApiEndpoint('https://macro-api.onrender.com/', '/api/market'),
    'https://macro-api.onrender.com/api/market'
  );
  assert.equal(
    buildApiEndpoint('https://macro-api.onrender.com', 'api/analyze'),
    'https://macro-api.onrender.com/api/analyze'
  );
});
