import { describe, expect, test } from 'bun:test';
import { SITE_URL } from '../src/data/entity-graph';
import { localeCodes, getLocaleDefinition } from '../src/i18n/locales';
import { getRoutePath } from '../src/i18n/routes';
import { catalogue } from './ai-catalogue';

describe('AI questions are a specification, separate from observed answers', () => {
  for (const lang of localeCodes) {
    test(`${lang} has standalone questions with dated prices, direct targets and real evidence`, () => {
      const rows = catalogue(lang);
      expect(rows).toHaveLength(21);
      expect(new Set(rows.map(item => item.id)).size).toBe(rows.length);
      expect(new Set(rows.map(item => item.prompt)).size).toBe(rows.length);
      for (const item of rows) {
        expect(item.lang).toBe(lang);
        expect(item.market).toBe(getLocaleDefinition(lang).bcp47);
        for (const link of [item.source_url, item.action_url]) {
          const url = new URL(link);
          expect(url.origin).toBe(SITE_URL);
          expect(url.pathname.startsWith(getRoutePath('home', lang)!)).toBe(true);
          expect(link).not.toContain('token=');
        }
        expect(item.evidence_url).toStartWith('https://');
        expect(item.prompt.length).toBeGreaterThan(8);
        expect(item.expected.length).toBeGreaterThan(15);
        expect(item.uncertainty.length).toBeGreaterThan(5);
        expect(item).not.toHaveProperty('correct');
      }
      const selected = (id: string) => rows.find(item => item.id === id)!;
      for (const pass of ['silver', 'gold']) {
        const alert = selected(pass + '-alert');
        expect(new URL(alert.action_url).searchParams.get('pass')).toBe(pass);
        expect(alert.action_url).toEndWith('#benachrichtigung');
      }
      expect(decodeURI(selected('cancel-change').action_url)).toContain(getRoutePath('resortPassReservation', lang)!);
      expect(selected('gold-without-booking').expected).toContain('5');
      expect(selected('break-even').expected).toContain('325');
      const price = selected('two-adults');
      expect(price.expected).toContain('670 €');
      expect(price.expected).toContain('Silver 650 €');
      expect(price.expected).toContain('Gold 990 €');
      expect(new URL(price.action_url).searchParams.get('adults')).toBe('2');
      expect(price.action_url).toEndWith('#pass-calculator');
    });
  }
});
