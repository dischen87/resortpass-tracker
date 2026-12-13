import { expect, test } from 'bun:test';
import { localeCodes } from '../src/i18n/locales';
import { getRoutePath } from '../src/i18n/routes';
import { estimateCost, parseCostSelection } from '../src/lib/cost-selection';
import { answersApp } from './answers';

const origin = 'https://www.resortpass-europapark.ch';
const api = answersApp(origin);

test('cost links and assumptions match the browser for all locales, without an external target', async () => {
  const input = 'adults=2&days=1&children=0&parking=0&nights=0&lodging=0&rulantica=none';
  for (const locale of localeCodes) {
    const response = await api.request('/' + locale + '?id=costCalculator&' + input + '&redirect=https://example.org');
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    const answer = await response.json();
    const url = new URL(answer.action_url);
    expect(url.origin).toBe(origin);
    expect(decodeURI(url.pathname)).toBe(getRoutePath('costCalculator', locale)!);
    expect(url.hash).toBe('#cost-calculator');
    expect(url.searchParams.has('redirect')).toBe(false);
    const state = parseCostSelection(url.searchParams);
    expect(state.selection).toEqual(answer.selection);
    expect(state.selection).toEqual(answer.assumptions ?? state.selection);
    expect(answer.pricing).toEqual(estimateCost(state.selection));
    expect(answer.live_price).toBeNull();
    expect(answer.availability).toBe('unknown');
    expect(answer.observed_at).toBeNull();
    expect(answer.disclaimer).not.toBe('');
  }
});

test('missing lodging and invalid selections do not quote a total or reflect untrusted inputs', async () => {
  const response = await api.request('/fr?id=costCalculator&nights=2&adults=3&parking=invalid&days=2&days=1');
  expect(response.status).toBe(422);
  const result = await response.json();
  expect(result.pricing).toBeNull();
  expect(result.missing).toEqual(['lodging']);
  expect(result.invalid).toEqual(['days', 'parking']);
  expect(result.selection).toEqual({ nights: 2, adults: 3 });
  expect(result.message).toContain('invalide');
  const url = new URL(result.action_url);
  expect(url.searchParams.has('parking')).toBe(false);
  expect(url.searchParams.has('days')).toBe(false);
  expect(url.searchParams.get('nights')).toBe('2');
  expect(url.searchParams.get('adults')).toBe('3');
});

test('plain answer does not silently return an example as personal pricing', async () => {
  const result = await (await api.request('/en?id=costCalculator')).json();
  expect(result.pricing).toBeNull();
  expect(result.selection).toEqual({});
  expect(result.action_url).not.toContain('?');
});
