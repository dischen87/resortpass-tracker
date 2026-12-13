/**
 * Bun + optional Playwright/Chrome, e.g. bun scripts/verify-calculators.mjs https://www.resortpass-europapark.ch
 * On loopback the Astro dev server uses the same read-only answers handler in process
 * and a simulated sold-out status. Remote checks require both actual live APIs.
 */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { answersApp } from '../server/answers';
import { localeCodes, getLocaleDefinition } from '../src/i18n/locales';
import { getRoutePath } from '../src/i18n/routes';
import { comparePasses, parsePassSelection } from '../src/data/pass-comparison';
import { estimateCost, parseCostSelection } from '../src/lib/cost-selection';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = new URL(process.argv[2] || 'http://127.0.0.1:4368');
const local = ['127.0.0.1','localhost'].includes(base.hostname);
const app = local ? answersApp(base.origin) : null;
const headers = { 'X-ResortPass-Test': '1' };
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const cases = [
  { id: 'resortPassPrices', selection: 'visits=5&adults=2&rulantica=0&scenario=low', hash: '#pass-calculator' },
  { id: 'costCalculator', selection: 'adults=2&children=0&days=1&rulantica=none&parking=0&nights=0&lodging=0', hash: '#cost-calculator' },
];

async function verify(lang, width, { id, selection, hash }) {
  const path = '/' + lang + '?id=' + id + '&' + selection;
  const response = app ? await app.request(path) : await fetch(new URL('/api/answers' + path, base), { headers });
  assert.equal(response.status, 200);
  const answer = await response.json();
  const target = new URL(answer.action_url);
  assert.equal(target.origin, base.origin);
  assert.equal(decodeURI(target.pathname), getRoutePath(id, lang));
  assert.equal(target.hash, hash);
  const page = await browser.newPage({
    viewport: { width, height: width === 390 ? 844 : 1000 }, extraHTTPHeaders: headers,
    reducedMotion: 'reduce', locale: getLocaleDefinition(lang).bcp47,
  });
  try {
    page.setDefaultTimeout(15_000);
    if (app) {
      await page.routeWebSocket('**/*', () => {});
      await page.route('**/api/status', route => {
        const obs = { state: 'sold_out', available: false, lastCheck: new Date().toISOString() };
        return route.fulfill({ json: { silver: obs, gold: obs } });
      });
    }
    await page.addInitScript(() => {
      window.checkEvents = [];
      for (const name of ['selection-restored','price-calculated','availability-checked']) {
        document.addEventListener(name, () => window.checkEvents.push(name));
      }
    });
    // Follow the link actually returned by the application rather than constructing it in the browser.
    await page.evaluate(href => {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = 'Open';
      document.body.appendChild(link);
    }, target.href);
    await page.getByRole('link').click();
    await page.waitForFunction(() => window.checkEvents.includes('selection-restored'));
    assert.equal(await page.locator('html').getAttribute('lang'), getLocaleDefinition(lang).bcp47);
    const canonical = new URL(await page.locator('link[rel=canonical]').getAttribute('href'));
    assert.equal(canonical.pathname, target.pathname);
    assert.equal(canonical.search, '');
    const form = page.locator(hash + ' form');
    for (const [key, expected] of new URLSearchParams(selection)) {
      const field = form.locator('[name=' + key + ']');
      if (key === 'parking') assert.equal(await field.isChecked(), expected === '1');
      else assert.equal(await field.inputValue(), expected);
    }
    const number = async selector => Number((await page.locator(selector).textContent()).replace(/[^0-9.,]/g,'').replace(',','.'));
    if (id === 'resortPassPrices') {
      await page.waitForFunction(() => window.checkEvents.includes('availability-checked'));
      const { totals } = comparePasses(parsePassSelection(target.searchParams).selection);
      assert.ok(totals.tickets !== null, 'Refresh the expired ticket scenario');
      for (const [name, value] of Object.entries(totals)) {
        assert.equal(await number('[data-result=' + name + '] strong'), value);
      }
      for (const pass of ['silver','gold']) {
        const state = await page.locator('[data-pass=' + pass + ']').getAttribute('data-state');
        if (state !== 'available') assert.equal(await page.locator('[data-result=' + pass + '].is-lowest').count(),0);
      }
    } else {
      const cost = estimateCost(parseCostSelection(target.searchParams).selection);
      assert.ok(cost, 'Refresh the expired cost scenario');
      assert.deepEqual(answer.pricing, cost);
      assert.equal(await number('[data-total-min]'), cost.min);
      assert.equal(await number('[data-total-max]'), cost.max);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await form.locator('button[type=submit]').click();
    assert.ok(await page.evaluate(() => window.checkEvents.includes('price-calculated')));
    const adults = form.locator('[name=adults]');
    await adults.fill('3');
    await page.waitForFunction(() => new URL(location.href).searchParams.get('adults') === '3');
    if (lang === 'de' || lang === 'he') {
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => window.checkEvents.includes('selection-restored'));
      assert.equal(await adults.inputValue(), '3');
    }
    await adults.fill('999');
    assert.equal(await adults.getAttribute('aria-invalid'),'true');
    assert.ok(await page.locator(id === 'resortPassPrices' ? '.rp-results' : '.cost-result').isHidden());
    console.log('OK', width, lang, target.href);
  } finally {
    await page.close();
  }
}

try {
  for (const lang of localeCodes) {
    for (const item of cases) {
      await Promise.all([390, 1440].map(width => verify(lang, width, item)));
    }
  }
  console.log(localeCodes.length * cases.length * 2, 'calculator journeys verified against', base.origin);
} finally {
  await browser.close();
}
