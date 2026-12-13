import { centralFacts } from './facts';
import type { PassState } from './status-format';

export type PassSelection = {
  visits: number;
  adults: number;
  rulantica: number;
  scenario: 'low' | 'high';
  silverDays: 'unknown' | 'yes' | 'no';
};

export const defaultPassSelection: PassSelection = {
  visits: 5, adults: 1, rulantica: 0, scenario: 'low', silverDays: 'unknown',
};

export const passLimits = {
  visits: [1, 30],
  adults: [1, 10],
  rulantica: [0, 10],
} as const;

type Field = keyof PassSelection;

/** Ignore unrelated keys, reject ambiguous duplicates, retain all other valid fields. */
export function parsePassSelection(params: URLSearchParams) {
  const restored: Field[] = [];
  const invalid: Field[] = [];
  const selection = { ...defaultPassSelection };
  for (const key of Object.keys(selection) as Field[]) {
    const values = params.getAll(key);
    if (!values.length) continue;
    const value = values[0];
    if (values.length > 1) {
      invalid.push(key);
      continue;
    }
    if (key === 'scenario') {
      if (value === 'low' || value === 'high') selection[key] = value;
      else { invalid.push(key); continue; }
    } else if (key === 'silverDays') {
      if (value === 'yes' || value === 'no' || value === 'unknown') selection[key] = value;
      else { invalid.push(key); continue; }
    } else {
      const [min, max] = passLimits[key];
      const n = Number(value);
      if (!/^(0|[1-9][0-9]?)$/.test(value) || n < min || n > max) { invalid.push(key); continue; }
      selection[key] = n;
    }
    restored.push(key);
  }
  return { selection, restored, invalid };
}

// Missing editorial records must fail a release instead of silently becoming free.
function fact(id: string) {
  const record = centralFacts.find((item) => item.id === id);
  if (!record) throw new Error(`Missing ResortPass comparison source: ${id}`);
  return record;
}

export const passFacts = {
  silverAdult: fact('resortpass-silver-adult-price-2026'),
  silverReduced: fact('resortpass-silver-reduced-price-2026'),
  goldAdult: fact('resortpass-gold-adult-price-2026'),
  goldReduced: fact('resortpass-gold-reduced-price-2026'),
  park: fact('europa-park-one-day-adult-price-range-2026'),
  water: fact('rulantica-day-adult-price-range-2026'),
  included: fact('resortpass-gold-rulantica-day-tickets'),
};

function amount(value: unknown) {
  const price = Number(value);
  if (!Number.isFinite(price) || price <= 0) throw new Error('Invalid ticket price');
  return price;
}

function range(value: unknown) {
  const [low, high] = String(value).split('-').map(amount);
  if (!high || low > high) throw new Error('Invalid day ticket price range');
  return { low, high };
}

export const passPrices = {
  silverAdult: amount(passFacts.silverAdult.value),
  silverReduced: amount(passFacts.silverReduced.value),
  goldAdult: amount(passFacts.goldAdult.value),
  goldReduced: amount(passFacts.goldReduced.value),
  park: range(passFacts.park.value),
  water: range(passFacts.water.value),
  included: amount(passFacts.included.value),
};

type Variant = 'silver' | 'gold';
type Option = 'tickets' | Variant;
type Price = number | null;
export type PassSaleStatus = Record<Variant, PassState>;
export type PassRates = { park: Price; water: Price; silver: Price; gold: Price; included: number };

/** Price list for independent day visits only. No dated inventory or checkout price. */
export function passRates(scenario: PassSelection['scenario'], asOf = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Berlin',
}).format(new Date())): PassRates {
  const valid = (key: keyof typeof passFacts, n: number) => {
    const { validFrom, validUntil } = passFacts[key];
    return (validFrom && asOf < validFrom) || (validUntil && asOf > validUntil) ? null : n;
  };
  return {
    park: valid('park', passPrices.park[scenario]),
    water: valid('water', passPrices.water[scenario]),
    silver: valid('silverAdult', passPrices.silverAdult),
    gold: valid('goldAdult', passPrices.goldAdult),
    included: passPrices.included,
  };
}

export function comparePasses(
  selection: PassSelection,
  status: PassSaleStatus = { silver: 'unknown', gold: 'unknown' },
  rates: PassRates = passRates(selection.scenario),
) {
  const { adults, visits, rulantica, silverDays } = selection;
  // Integer cents keep exact ties and the strict next-visit threshold consistent.
  const cents = (value: Price) => value !== null && Number.isFinite(value) && value > 0 ? Math.round(value * 100) : null;
  const park = cents(rates.park);
  const water = cents(rates.water);
  const gold = cents(rates.gold);
  const silver = silverDays === 'no' ? null : cents(rates.silver);
  const groupCost = (base: Price, waterDays: number) =>
    base === null || (waterDays > 0 && water === null) ? null : adults * (base + waterDays * (water ?? 0)) / 100;

  // All amounts are estimates for the same group, visits and list-price scenario.
  // Keep hypothetical prices visible even if a pass is not currently on sale.
  const totals = {
    tickets: groupCost(park === null ? null : visits * park, rulantica),
    silver: groupCost(silver, rulantica),
    gold: groupCost(gold, Math.max(0, rulantica - rates.included)),
  };
  const threshold = (cost: Price) => !park || cost === null || (rulantica && !water)
    ? null
    : Math.max(1, Math.floor((Math.round(cost * 100) - adults * rulantica * (water ?? 0)) / (park * adults)) + 1);
  const thresholds = { silver: threshold(totals.silver), gold: threshold(totals.gold) };

  // Restrict the ranking to suitable passes with a positive sale observation.
  // A hypothetical day price is a benchmark only, not proof of a free date.
  const candidates: Option[] = ['tickets'];
  if (status.silver === 'available' && silverDays === 'yes') candidates.push('silver');
  if (status.gold === 'available') candidates.push('gold');
  const comparable = candidates.length > 1 && candidates.every((option) => totals[option] !== null);
  const ranked = comparable ? candidates.sort((a, b) => totals[a]! - totals[b]!) : [];
  const lowest = ranked.filter((key) => totals[key] === totals[ranked[0]]);
  const difference = comparable ? Math.round((totals[ranked[1]]! - totals[ranked[0]]!) * 100) / 100 : null;
  return { totals, thresholds, lowest, difference, currency: 'EUR' as const, priceType: 'estimate' as const, total: null };
}

// Dated, single-adult example used by all FAQ translations and the reference table.
// It remains a historical comparison when the season ends, never a live quote.
export const passExampleRates = passRates('low', passFacts.park.checkedAt);
export const passExample = comparePasses(defaultPassSelection, undefined, passExampleRates);
