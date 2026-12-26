import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { validateConfig } from '../scripts/validate-config.js';
import {
  clearCustomerStorage,
  loadCustomerFromStorage,
  loadFavoritesFromStorage,
  saveCustomerToStorage,
  saveFavoritesToStorage,
  toggleFavoriteId,
} from './cart.js';
import { buildWhatsAppBookingMessage } from './whatsapp.js';

function readJson(relPath: string) {
  return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8'));
}

test('validateConfig accepts all production sample configs', () => {
  const files = [
    'config.json',
    'config.example.json',
    'config.seafood.example.json',
    'config.gelato.example.json',
    'config.cafe.example.json',
    'config.clinic.example.json',
    'config.fashion.example.json',
  ];
  for (const file of files) {
    const cfg = readJson(file);
    const errors = validateConfig(cfg);
    assert.deepEqual(errors, [], `Expected ${file} to have zero errors, got: ${errors.join(' | ')}`);
  }
});

test('validateConfig reports clear Arabic errors for string price and missing fields', () => {
  const broken = readJson('config.json');
  broken.business.name = '';
  broken.menu.items[0].price = '220';
  broken.sections = ['hero', 'unknown_block'];
  const errors = validateConfig(broken);

  assert.ok(errors.length >= 3);
  assert.ok(errors.some((e) => e.includes('business.name')));
  assert.ok(errors.some((e) => e.includes('مش نص')));
  assert.ok(errors.some((e) => e.includes('unknown_block')));
});

test('validateConfig catches incomplete config.blank.json', () => {
  const blank = readJson('config.blank.json');
  const errors = validateConfig(blank);
  assert.ok(errors.length > 0, 'Blank template should report missing required fields');
});

test('customer storage save, load, and clear work safely with mock localStorage', () => {
  const store = new Map<string, string>();
  const original = (globalThis as { localStorage?: Storage }).localStorage;
  (globalThis as { localStorage: unknown }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };

  try {
    clearCustomerStorage('test_customer');
    assert.equal(loadCustomerFromStorage('test_customer'), null);

    saveCustomerToStorage(
      {
        name: 'أحمد حسن',
        phone: '01012345678',
        zoneId: 'smouha',
        address: 'شارع فوزي معاذ عمارة 12',
        payment: 'cash',
      },
      'test_customer'
    );

    const loaded = loadCustomerFromStorage('test_customer');
    assert.deepEqual(loaded, {
      name: 'أحمد حسن',
      phone: '01012345678',
      zoneId: 'smouha',
      address: 'شارع فوزي معاذ عمارة 12',
      payment: 'cash',
    });

    clearCustomerStorage('test_customer');
    assert.equal(loadCustomerFromStorage('test_customer'), null);
  } finally {
    if (original === undefined) {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    } else {
      (globalThis as { localStorage: Storage }).localStorage = original;
    }
  }
});

test('buildWhatsAppBookingMessage formats clinic appointment details cleanly', () => {
  const clinic = readJson('config.clinic.example.json');
  const service = clinic.menu.items[0];
  const msg = buildWhatsAppBookingMessage({
    config: clinic,
    service,
    bookingForm: {
      name: 'سارة علي',
      phone: '01112223334',
      date: '2026-12-25',
      time: clinic.booking.availableSlots[0],
      note: 'أفضل موعد مسائي',
    },
    utm: { utm_source: 'instagram' },
  });

  assert.ok(msg.includes(clinic.business.name));
  assert.ok(msg.includes(service.name));
  assert.ok(msg.includes('سارة علي'));
  assert.ok(msg.includes('01112223334'));
  assert.ok(msg.includes('2026-12-25'));
  assert.ok(msg.includes(clinic.booking.availableSlots[0]));
  assert.ok(msg.includes('instagram'));
});

test('toggleFavoriteId and favorites storage persist immutably', () => {
  const initial = toggleFavoriteId([], 'kofta');
  assert.deepEqual(initial, ['kofta']);
  const second = toggleFavoriteId(initial, 'kebab');
  assert.deepEqual(second, ['kofta', 'kebab']);
  const removed = toggleFavoriteId(second, 'kofta');
  assert.deepEqual(removed, ['kebab']);

  const store = new Map<string, string>();
  const original = (globalThis as { localStorage?: Storage }).localStorage;
  (globalThis as { localStorage: unknown }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  };
  try {
    saveFavoritesToStorage(second, 'test_favs');
    assert.deepEqual(loadFavoritesFromStorage('test_favs'), ['kofta', 'kebab']);
  } finally {
    if (original === undefined) {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    } else {
      (globalThis as { localStorage: Storage }).localStorage = original;
    }
  }
});
