import { getAllDayRange, getRecommendedVisitDays } from './visit-calendar';

export const passChoices = ['silver','gold','both'] as const;
export function parseAlert(params: URLSearchParams) {
  const values = params.getAll('pass');
  return values.length === 0 ? undefined :
    values.length === 1 ? passChoices.find(key => key === values[0]) ?? null : null;
}
export const visitOptions = {
  days: ['1','2','3'],
  group: ['balanced','family','thrill','shows'],
  arrival: ['opening','early','late'],
  crowd: ['low','medium','high'],
  rulantica: ['0','1'],
} as const;
export function rustToday(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(now);
}

export function parseVisit(params: URLSearchParams, today = rustToday()) {
  type Field = keyof typeof visitOptions | 'visit-date';
  const invalid: Field[] = [];
  const selection: Partial<Record<Field, string>> = {};
  for (const key of Object.keys(visitOptions) as (keyof typeof visitOptions)[]) {
    if (!params.has(key)) continue;
    const values = params.getAll(key);
    if (values.length !== 1 || !(visitOptions[key] as readonly string[]).includes(values[0])) invalid.push(key);
    else selection[key] = values[0];
  }
  if (params.has('visit-date')) {
    const values = params.getAll('visit-date');
    try {
      if (values.length !== 1 || values[0] < today) throw new RangeError();
      getAllDayRange(values[0], getRecommendedVisitDays(Number(selection.days || 2), selection.crowd || 'medium', selection.arrival || 'opening', selection.rulantica === '1'));
      selection['visit-date'] = values[0];
    } catch { invalid.push('visit-date'); }
  }
  return { selection, invalid };
}
