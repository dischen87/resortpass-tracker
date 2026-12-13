import { describe, expect, test } from 'bun:test';
import { defaultCostSelection, estimateCost, parseCostSelection } from './cost-selection';

const parse = (query: string) => parseCostSelection(new URLSearchParams(query));
const checked = '2026-12-13';

describe('cost handoff and editorial ranges', () => {
  test('empty state keeps the example. A two-adult link does not invent extras', () => {
    const blank = parse('utm_source=chatgpt.com');
    expect(blank.selection).toEqual(defaultCostSelection);
    expect(blank.restored).toEqual([]);
    expect(estimateCost(blank.selection, checked)).toMatchObject({
      people: 3, min: 539, max: 586, lodging: 160, parking: 20, total: null,
    });
    const { selection } = parse('adults=2&days=1&redirect=https://example.org/');
    expect(selection).toEqual({ adults: 2, children: 0, days: 1, rulantica: 'none', parking: 0, nights: 0, lodging: 0 });
    expect(estimateCost(selection, checked)).toMatchObject({ min: 134, max: 152, people: 2, priceType: 'estimate' });
  });

  test('uses the discounted two-day rate, charges parking once per day, lodging once per night', () => {
    const all = parse('children=1&adults=2&days=2&parking=1&nights=3&lodging=120.25&rulantica=day');
    expect(all.restored).toHaveLength(7);
    expect(all.missing).toEqual([]);
    expect(all.invalid).toEqual([]);
    expect(estimateCost(all.selection, checked)).toMatchObject({
      epMin: 359, epMax: 406, waterMin: 120, waterMax: 159,
      parking: 20, lodging: 360.75, min: 859.75, max: 945.75,
    });
  });

  test('does not silently quote a hotel or let an empty group cost zero', () => {
    expect(parse('nights=1').missing).toEqual(['lodging']);
    expect(parse('lodging=180').missing).toEqual(['nights']);
    expect(parse('nights=2&lodging=0').missing).toEqual([]);
    expect(parse('adults=0&children=0').invalid).toEqual(['adults', 'children']);
    expect(estimateCost({ ...defaultCostSelection, adults: 0, children: 0 }, checked)).toBeNull();
  });

  test('keeps valid fields and rejects out-of-range, ambiguous and malformed values', () => {
    const partial = parse('days=2&adults=-1&children=21&parking=2&rulantica=no&lodging=5001&nights=15');
    expect(partial.invalid).toEqual(['adults', 'children', 'rulantica', 'parking', 'nights', 'lodging']);
    expect(partial.restored).toEqual(['days']);
    for (const invalid of ['1e3', 'NaN', '9.111', '0x42', '', '1&lodging=2']) {
      expect(parse('lodging=' + invalid).invalid).toEqual(['lodging']);
    }
    expect(parse('days=1&days=2').invalid).toEqual(['days']);
    expect(parse('days=0&adults=1.2').invalid).toEqual(['adults', 'days']);
    expect(parse('days=1&adults=20&children=20&parking=0&rulantica=moonlight&nights=14&lodging=5000').invalid).toEqual([]);
  });

  test('stale published bands never yield a current estimate', () => {
    expect(estimateCost(defaultCostSelection, '2027-01-09')).not.toBeNull();
    expect(estimateCost(defaultCostSelection, '2027-01-10')).toBeNull();
  });
});
