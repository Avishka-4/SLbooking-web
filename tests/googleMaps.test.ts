import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getListingMapUrl, normalizeGoogleMapsUrl } from '../src/app/lib/googleMaps';

test('accepts Google Maps shared pins and full destination links', () => {
  for (const link of [
    'https://maps.app.goo.gl/Abc123?g_st=ic',
    'https://goo.gl/maps/Abc123',
    'https://www.google.com/maps/place/Colombo/@6.9271,79.8612,17z',
    'https://maps.google.com/?q=6.9271,79.8612',
    'https://www.google.lk/maps?q=6.9271,79.8612',
    'https://www.google.com/maps/search/?api=1&query=6.9271%2C79.8612',
    'https://www.google.com/maps?cid=123456789',
  ]) {
    assert.equal(normalizeGoogleMapsUrl(`  ${link}  `), link);
  }
});

test('rejects missing pins, arbitrary sites, unsafe schemes and deceptive hosts', () => {
  for (const link of [
    undefined, null, 123, {}, '', 'Colombo',
    'javascript:alert(1)', 'http://maps.app.goo.gl/Abc123',
    'https://example.com/maps/place/Colombo',
    'https://maps.app.goo.gl.evil.example/Abc123',
    'https://google.com.evil.example/maps?q=Colombo',
    'https://user:pass@www.google.com/maps?q=Colombo',
    'https://www.google.com:8443/maps?q=Colombo',
    'https://www.google.com/url?q=https://example.com',
    'https://www.google.com/maps', 'https://maps.app.goo.gl/',
    'https://goo.gl/Abc123', 'https://www.google.com/maps?query=',
    `https://maps.app.goo.gl/${'a'.repeat(2048)}`,
  ]) {
    assert.equal(normalizeGoogleMapsUrl(link), null, String(link));
  }
});

test('location actions prefer the saved pin and preserve address search for legacy listings', () => {
  const pin = 'https://maps.app.goo.gl/Abc123';
  assert.equal(getListingMapUrl(pin, 'Wrong address', 'Colombo'), pin);
  const fallback = new URL(getListingMapUrl(null, 'Galle Road', 'Colombo'));
  assert.equal(fallback.searchParams.get('query'), 'Galle Road, Colombo, Sri Lanka');
  assert.equal(getListingMapUrl('javascript:alert(1)', 'Galle Road', 'Colombo'), fallback.href);
});
