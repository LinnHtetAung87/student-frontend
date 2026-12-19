import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

test('router has a top-level catch-all route to NotFound', () => {
  const app = read('../src/App.jsx');
  assert.match(app, /<Route path="\*" element=\{<NotFound \/>\} \/>/);
});

test('vercel rewrites cover known deep links but not unknown paths', () => {
  const cfg = JSON.parse(read('../vercel.json'));
  const sources = cfg.rewrites.map((r) => r.source);
  for (const known of [
    '/', '/login', '/forgot-password', '/reset-password',
    '/admin-dashboard', '/admin-dashboard/students/:id',
    '/student-dashboard', '/student-dashboard/profile/:id',
  ]) {
    assert.ok(sources.includes(known), `missing rewrite for ${known}`);
  }
  // No catch-all rewrite: unknown URLs must fall through to 404.html
  // so Vercel returns a real HTTP 404 instead of SPA 200.
  assert.ok(!sources.includes('/(.*)'), 'catch-all rewrite would mask 404s as 200');
  assert.ok(cfg.rewrites.every((r) => r.destination === '/index.html'));
});

test('static 404 page exists with 404 content and a login link', () => {
  assert.ok(existsSync(new URL('../public/404.html', import.meta.url)));
  const html = read('../public/404.html');
  assert.match(html, /404/);
  assert.match(html, /does not exist/);
  assert.match(html, /href="\/login"/);
});
