import { describe, expect, test } from 'bun:test';
import {
  comparePasses, defaultPassSelection, parsePassSelection,
  passFacts, passPrices, passRates, type PassSelection,
} from './pass-comparison';
import { planningPacks } from '../content/planning';

const available = { silver: 'available', gold: 'available' } as const;
const eligible = { ...defaultPassSelection, silverDays: 'yes' } as const;
const low = passRates('low', '2026-12-13');
const high = passRates('high', '2026-12-13');

describe('safe handoff to the ResortPass comparison', () => {
  test('preserves individual fields, never infers authorisation or accepts a redirect', () => {
    expect(parsePassSelection(new URLSearchParams())).toEqual({
      selection: defaultPassSelection, restored: [], invalid: [],
    });
    const selected = parsePassSelection(new URLSearchParams(
      'visits=5&adults=2&rulantica=0&scenario=low&redirect=https://example.org/&discount=free',
    ));
    expect(selected.selection).toEqual({ visits: 5, adults: 2, rulantica: 0, scenario: 'low', silverDays: 'unknown' });
    expect(selected.restored).toEqual(['visits', 'adults', 'rulantica', 'scenario']);
    expect(selected.invalid).toEqual([]);
    const result = comparePasses(selected.selection, { silver: 'sold_out', gold: 'unknown' }, low);
    expect(result.totals).toEqual({ tickets: 670, silver: 650, gold: 990 });
    expect(result.priceType).toBe('estimate');
    expect(result.total).toBeNull();
    expect(result.lowest).toEqual([]);
  });

  test('rejects duplicates, malformed numbers, unknown options and out-of-range fields independently', () => {
    for (const visits of ['0', '-1', '31', '1.5', '05', 'NaN', '', '1e1', '3&visits=3']) {
      const result = parsePassSelection(new URLSearchParams(
        'adults=2&visits=' + visits + '&rulantica=11&scenario=other&silverDays=true',
      ));
      expect(result.invalid).toEqual(['visits', 'rulantica', 'scenario', 'silverDays']);
      expect(result.selection).toEqual({ ...defaultPassSelection, adults: 2 });
    }
    for (const adults of ['0', '11', '1&adults=2']) {
      expect(parsePassSelection(new URLSearchParams('adults=' + adults)).invalid).toEqual(['adults']);
    }
    expect(parsePassSelection(new URLSearchParams(
      'visits=30&adults=10&rulantica=10&scenario=high&silverDays=yes',
    )).invalid).toEqual([]);
  });
});

describe('equal-scope day visits in one pass year', () => {
  test('Silver becomes cheaper on the fifth eligible park visit at either end of the price range', () => {
    const check = (visits: number, rates = low) => comparePasses({ ...eligible, visits }, available, rates);
    expect(check(4).lowest).toEqual(['tickets']);
    expect(check(4).difference).toBe(57);
    expect(check(5).lowest).toEqual(['silver']);
    expect(check(5).difference).toBe(10);
    expect(check(5).thresholds).toEqual({ silver: 5, gold: 8 });
    expect(check(5, high).thresholds).toEqual({ silver: 5, gold: 7 });
    expect(check(6).difference).toBe(77);
  });

  test('exact ties stay ties and the threshold is the following visit', () => {
    const tie = comparePasses(eligible, available, { ...low, park: 65 });
    expect(tie.lowest).toEqual(['tickets', 'silver']);
    expect(tie.difference).toBe(0);
    expect(tie.thresholds.silver).toBe(6);
  });

  test('Gold covers at most two water days per adult, only if used', () => {
    const check = (rulantica: number) => comparePasses(
      { ...eligible, visits: 6, adults: 2, rulantica, scenario: 'high', silverDays: 'no' }, available, high,
    );
    expect(check(0).lowest).toEqual(['tickets']);
    expect(check(1).totals).toEqual({ tickets: 1020, silver: null, gold: 990 });
    expect(check(2).totals).toEqual({ tickets: 1128, silver: null, gold: 990 });
    expect(check(3).totals).toEqual({ tickets: 1236, silver: null, gold: 1098 });
    expect(check(3).thresholds).toEqual({ silver: null, gold: 6 });
    expect(check(3).lowest).toEqual(['gold']);
  });

  test('unconfirmed dates, unavailable passes and unknown prices cannot win', () => {
    for (const silverDays of ['no', 'unknown'] satisfies PassSelection['silverDays'][]) {
      expect(comparePasses({ ...eligible, silverDays }, available, low).lowest).toEqual(['tickets']);
    }
    for (const silver of ['sold_out', 'unknown'] as const) {
      expect(comparePasses(eligible, { silver, gold: 'sold_out' }, low).lowest).toEqual([]);
    }
    for (const park of [null, NaN, 0]) {
      const missing = comparePasses(eligible, available, { ...low, park });
      expect(missing.lowest).toEqual([]);
      expect(missing.totals.tickets).toBeNull();
      expect(missing.thresholds.silver).toBeNull();
    }
    expect(comparePasses(eligible, available, { ...low, silver: null }).lowest).toEqual([]);
    expect(comparePasses({ ...eligible, rulantica: 1 }, available, { ...low, water: null }).lowest).toEqual([]);
    expect(passRates('low', '2027-01-09').park).toBe(67);
    expect(passRates('low', '2027-01-10').park).toBeNull();
  });

  test('a change to the tariff propagates through both totals and strict thresholds', () => {
    const revised = comparePasses(eligible, available, { ...low, silver: 335.01 });
    expect(revised.thresholds.silver).toBe(6);
    expect(revised.lowest).toEqual(['tickets']);
    expect(revised.difference).toBe(0.01);
    for (const pack of Object.values(planningPacks)) {
      for (const amount of [passPrices.silverAdult, passPrices.silverReduced, passPrices.goldAdult, passPrices.goldReduced]) {
        expect(pack.pages.resortPassPrices.answer).toContain(String(amount));
        expect(pack.pages.resortPassGuide.faqs[1].answer).toContain(String(amount));
      }
      expect(pack.pages.resortPassReservation.answer).toContain('5');
      expect(pack.pages.resortPassReservation.faqs[1].answer).toContain('Silver Lake City');
      expect(pack.resortPassTool.adults).toContain('12–59');
    }
    expect(passFacts.park.sourceUrl).toBe(passFacts.silverAdult.sourceUrl);
  });
});
