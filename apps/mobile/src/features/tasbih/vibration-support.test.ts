import assert from 'node:assert/strict';
import { test } from 'node:test';

import { vibrationSupport } from './vibration-support.ts';

const device = (userAgent: string, hasApi: boolean, maxTouchPoints = 5, touchFirst = true) => vibrationSupport({ userAgent, hasApi, maxTouchPoints, touchFirst });

test('HP dan tablet Android', () => {
  assert.equal(device('Mozilla/5.0 (Linux; Android 10; K) Chrome/159.0 Mobile Safari/537.36', true), 'ready');
  assert.equal(device('Mozilla/5.0 (X11; Linux x86_64) Chrome/159.0 Safari/537.36', true), 'ready');
  assert.equal(device('Mozilla/5.0 (Android 15; Mobile; rv:160.0) Gecko/160.0 Firefox/160.0', false), 'browser');
});

test('iPhone dan iPad', () => {
  assert.equal(device('Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) Safari/604.1', false), 'apple');
  assert.equal(device('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15', false), 'apple');
});

test('laptop, walau browsernya menyediakan perintah getar', () => {
  assert.equal(device('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/159.0 Safari/537.36', true, 0, false), 'computer');
  assert.equal(device('Mozilla/5.0 (X11; Linux x86_64) Chrome/159.0 Safari/537.36', true, 0, false), 'computer');
  assert.equal(device('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/159.0 Safari/537.36', true, 0, false), 'computer');
});
