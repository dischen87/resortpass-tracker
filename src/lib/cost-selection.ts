import { centralFacts } from '../data/facts';
import { rustToday } from './handoff';

export type CostSelection = {
  adults: number;
  children: number;
  days: 1 | 2;
  rulantica: 'none' | 'day' | 'evening' | 'moonlight';
  parking: 0 | 1;
  nights: number;
  lodging: number;
};

type Field = keyof CostSelection;

export const defaultCostSelection: CostSelection = {
  adults: 2, children: 1, days: 2, rulantica: 'none', parking: 1, nights: 1, lodging: 160,
};
const fields = Object.keys(defaultCostSelection) as Field[];
export const costLimits = { adults: 20, children: 20, nights: 14, lodging: 5000 };

export function parseCostSelection(params: URLSearchParams) {
  const invalid: Field[] = [];
  const missing: Field[] = [];
  const restored: Field[] = [];
  // Only a blank form opens the example. A deep link must never add children,
  // a parking charge or an overnight stay that the caller did not request.
  const selection: CostSelection = fields.some(key => params.has(key)) ? {
    adults: 1, children: 0, days: 1, rulantica: 'none', parking: 0, nights: 0, lodging: 0,
  } : { ...defaultCostSelection };

  for (const key of fields) {
    const values = params.getAll(key);
    if (!values.length) continue;
    if (values.length !== 1) { invalid.push(key); continue; }
    const raw = values[0];
    if (key === 'rulantica') {
      if (raw === 'none' || raw === 'day' || raw === 'evening' || raw === 'moonlight') selection[key] = raw;
      else { invalid.push(key); continue; }
    } else if (key === 'days') {
      if (raw !== '1' && raw !== '2') { invalid.push(key); continue; }
      selection.days = raw === '1' ? 1 : 2;
    } else if (key === 'parking') {
      if (raw !== '0' && raw !== '1') { invalid.push(key); continue; }
      selection.parking = raw === '1' ? 1 : 0;
    } else {
      const format = key === 'lodging' ? /^(0|[1-9]\d{0,3})(\.\d{1,2})?$/ : /^(0|[1-9]\d?)$/;
      if (!format.test(raw) || Number(raw) > costLimits[key]) { invalid.push(key); continue; }
      selection[key] = Number(raw);
    }
    restored.push(key);
  }

  if (!selection.adults && !selection.children && !invalid.includes('children')) {
    invalid.push('adults');
    if (params.has('children')) invalid.push('children');
  }
  if (selection.nights && !params.has('lodging')) missing.push('lodging');
  if (selection.lodging && !params.has('nights')) missing.push('nights');
  return { selection, restored: restored.filter(key => !invalid.includes(key)), invalid, missing };
}

function fact(id: string) {
  const source = centralFacts.find(item => item.id === id);
  if (!source) throw new Error(`Missing budget source: ${id}`);
  return source;
}

export const costFacts = {
  one: [fact('europa-park-one-day-adult-price-range-2026'), fact('europa-park-one-day-child-price-range-2026')],
  two: [fact('europa-park-two-day-adult-price-range-2026'), fact('europa-park-two-day-child-price-range-2026')],
  day: [fact('rulantica-day-adult-price-range-2026'), fact('rulantica-day-child-price-range-2026')],
  evening: [fact('rulantica-evening-adult-price-range-2026'), fact('rulantica-evening-child-price-range-2026')],
  moonlight: [fact('rulantica-moonlight-price-range-2026'), fact('rulantica-moonlight-price-range-2026')],
  parking: fact('europa-park-standard-parking-price-2026'),
} as const;

type Source = ReturnType<typeof fact>;
const valid = (source: Source, day: string) =>
  (!source.validFrom || day >= source.validFrom) && (!source.validUntil || day <= source.validUntil);

/** The result is an editorial price band. No appointment or hotel price is fetched. */
export function estimateCost(input: CostSelection, asOf = rustToday()) {
  const { adults, children, days, rulantica, lodging, nights, parking } = input;
  const params = new URLSearchParams(Object.entries(input).map(([key, value]) => [key, String(value)]));
  const parsed = parseCostSelection(params);
  if (parsed.invalid.length || parsed.restored.length !== fields.length) return null;

  function ticketRange(pair: readonly [Source, Source]) {
    let min = 0;
    let max = 0;
    for (const [index, source] of pair.entries()) {
      const count = index === 0 ? adults : children;
      if (!count) continue;
      if (!valid(source, asOf)) return null;
      const [from, to] = String(source.value).split('-').map(Number);
      if (!(from > 0 && to >= from && Number.isFinite(to))) return null;
      min += count * Math.round(from * 100);
      max += count * Math.round(to * 100);
    }
    return { min, max };
  }

  const ep = ticketRange(days === 2 ? costFacts.two : costFacts.one);
  const water = rulantica === 'none' ? { min: 0, max: 0 } : ticketRange(costFacts[rulantica]);
  if (!ep || !water) return null;
  const rate = Number(costFacts.parking.value);
  if (parking && (!valid(costFacts.parking, asOf) || !Number.isFinite(rate) || rate <= 0)) return null;
  const car = parking ? days * Math.round(rate * 100) : 0;
  const stay = Math.round(lodging * 100) * nights;
  return {
    people: adults + children, parking: car / 100, lodging: stay / 100,
    epMin: ep.min / 100, epMax: ep.max / 100, waterMin: water.min / 100, waterMax: water.max / 100,
    min: (ep.min + water.min + car + stay) / 100,
    max: (ep.max + water.max + car + stay) / 100,
    currency: 'EUR' as const, priceType: 'estimate' as const, total: null,
  };
}
