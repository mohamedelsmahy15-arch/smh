import test from 'node:test';
import assert from 'node:assert/strict';
import { getOpenStatus } from './hours.js';

const waqidHours = {
  timezone: 'UTC',
  schedule: [
    { day: 0, open: '12:00', close: '01:00' },
    { day: 1, open: '12:00', close: '01:00' },
    { day: 2, open: '12:00', close: '01:00' },
    { day: 3, open: '12:00', close: '01:00' },
    { day: 4, open: '12:00', close: '02:00' },
    { day: 5, open: '13:00', close: '02:00' },
    { day: 6, open: '12:00', close: '01:00' },
  ],
};

test('getOpenStatus detects open afternoon hours', () => {
  // Monday 15:00 UTC
  const d = new Date('2026-12-21T15:00:00Z');
  assert.equal(getOpenStatus(waqidHours, d).isOpen, true);
});

test('getOpenStatus detects overnight spillover after midnight', () => {
  // Monday 00:30 UTC (from Sunday 12:00 -> 01:00)
  const d = new Date('2026-12-21T00:30:00Z');
  assert.equal(getOpenStatus(waqidHours, d).isOpen, true);
});

test('getOpenStatus detects closed morning hours', () => {
  // Monday 09:00 UTC
  const d = new Date('2026-12-21T09:00:00Z');
  assert.equal(getOpenStatus(waqidHours, d).isOpen, false);
});
