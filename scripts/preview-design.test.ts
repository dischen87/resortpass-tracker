import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { localeCodes } from '../src/i18n/locales';
import { getRoutePath } from '../src/i18n/routes';
import { createPreviewHandler } from './preview-design';

const temp = await mkdtemp(join(tmpdir(), 'resortpass-preview-'));
const root = join(temp, 'dist');
const remoteCalls: { url: string; options: RequestInit }[] = [];
let handler: Awaited<ReturnType<typeof createPreviewHandler>>;

beforeAll(async () => {
  for (const lang of localeCodes) {
    for (const key of ['home', 'waitTimes', 'crowdCalendar', 'openingHours'] as const) {
      const path = getRoutePath(key, lang);
      if (!path) continue;
      const directory = join(root, path);
      await mkdir(directory, { recursive: true });
      await writeFile(join(directory, 'index.html'), key === 'home'
        ? '<form id="subscribe-form"></form><div id="subscribe-success"><h3>Title</h3><p>Mail sent!</p></div>'
        : '<main><span id="park-band-text">Live</span><ol id="calendar-days"></ol></main>');
    }
  }
  await writeFile(join(root, 'style.css'), 'body{color:blue}');
  await writeFile(join(temp, 'secret'), 'private');
  await symlink(join(temp, 'secret'), join(root, 'escape'));
  handler = await createPreviewHandler(root, async (url, options) => {
    remoteCalls.push({ url: url.href, options });
    if (url.pathname === '/api/status') throw new Error('offline');
    return Response.json({ ok: true }, { headers: { 'Set-Cookie': 'private', Location: '/redirect' } });
  });
});
afterAll(() => rm(temp, { recursive: true, force: true }));

function request(path: string, init?: RequestInit) {
  return handler(new Request(`http://127.0.0.1:4324${path}`, init));
}

test('HTML, assets and HEAD have the correct MIME types over loopback', async () => {
  const server = Bun.serve({ hostname: '127.0.0.1', port: 0, fetch: handler });
  try {
    const html = await fetch(server.url);
    expect(html.headers.get('Content-Type')).toStartWith('text/html');
    expect(html.headers.get('X-Robots-Tag')).toContain('noindex');
    expect(html.headers.get('Referrer-Policy')).toBe('no-referrer');
    expect(await html.text()).toContain('Vorschau');
    const css = await fetch(new URL('style.css', server.url), { method: 'HEAD' });
    expect(css.headers.get('Content-Type')).toStartWith('text/css');
    expect(await css.text()).toBe('');
  } finally {
    server.stop(true);
  }
});

test('static paths are contained in dist, including encoded paths and symlinks', async () => {
  for (const path of ['/escape', '/%2e%2e%2fsecret', '/.env', '/%5csecret', '/%00', '/%ff', '/missing']) {
    expect((await request(path)).ok).toBe(false);
  }
  expect((await handler(new Request('http://example.com/'))).status).toBe(403);
});

test('read-only proxy rebuilds URLs and strips headers in both directions', async () => {
  remoteCalls.length = 0;
  const res = await request('/api/news?lang=fr&url=https://example.com&token=private', {
    headers: { Authorization: 'private', Cookie: 'private', Referer: 'private' },
  });
  expect(res.status).toBe(200);
  expect(res.headers.get('Set-Cookie')).toBeNull();
  expect(res.headers.get('Location')).toBeNull();
  expect(remoteCalls[0].url).toBe('https://www.resortpass-europapark.ch/api/news?lang=fr');
  expect(remoteCalls[0].options.redirect).toBe('error');
  expect(remoteCalls[0].options.credentials).toBe('omit');
  expect(JSON.stringify(remoteCalls[0])).not.toContain('private');
  expect((await request('/api/status')).status).toBe(503);
});

test('confirmation, all other writes, unknown APIs and demo data stay local', async () => {
  remoteCalls.length = 0;
  for (const path of ['/api/confirm?token=secret', '/api/unsubscribe', '/api/community/submit', '/api/unknown']) {
    expect((await request(path)).ok).toBe(false);
    expect((await request(path, { method: 'POST' })).ok).toBe(false);
  }
  expect((await request('/api/status', { method: 'POST' })).ok).toBe(false);
  const park = await (await request('/api/park-now')).json();
  expect(park.demo).toBe(true);
  expect(park.waitTimes.rides.length).toBeGreaterThan(0);
  expect(park.upcoming.length).toBeGreaterThan(0);
  const calendar = await (await request('/api/crowd-calendar')).json();
  expect(calendar.demo).toBe(true);
  expect(calendar.days.length).toBeGreaterThan(0);
  expect(remoteCalls).toHaveLength(0);
});

test('all locales label form success and demo data and link to a safe public page', async () => {
  remoteCalls.length = 0;
  for (const lang of localeCodes) {
    const page = await (await request(getRoutePath('home', lang)!)).text();
    expect(page).toContain('action="/api/subscribe"');
    expect(page).not.toContain('Mail sent!');
    const res = await request('/api/subscribe', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lang, email: 'abc@example.com', notify_gold: true }),
    });
    const result = await res.json();
    expect(result.preview).toBe(true);
    expect(result.success).toBe(true);
    expect(page).toContain(result.message);
    for (const key of ['waitTimes', 'crowdCalendar', 'openingHours'] as const) {
      const path = getRoutePath(key, lang);
      if (!path) continue;
      const html = await (await request(path + 'index.html?token=sensitive')).text();
      expect(html).toContain('<aside data-preview');
      expect(html).toContain('https://www.resortpass-europapark.ch' + path);
      expect(html).not.toContain('sensitive');
    }
  }
  expect(remoteCalls).toHaveLength(0);
});

test('native HTML forms work without script, validate and never echo input', async () => {
  remoteCalls.length = 0;
  const body = new URLSearchParams({ lang: 'he', email: 'abc@example.com' });
  expect((await request('/api/subscribe', { method: 'POST', body })).status).toBe(400);
  body.set('silver', 'on');
  const res = await request('/api/subscribe', { method: 'POST', body });
  expect(res.status).toBe(200);
  const html = await res.text();
  expect(html).toContain('dir="rtl"');
  expect(html).not.toContain('abc@example.com');
  expect(remoteCalls).toHaveLength(0);
});
