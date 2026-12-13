import { test, expect } from 'bun:test';
import { answersApp } from './answers';
import { localeCodes } from '../src/i18n/locales';
import { getRoutePath, guideRouteKeys } from '../src/i18n/routes';
import { author, authorProfile, SITE_URL } from '../src/data/entity-graph';
import { parseVisit } from '../src/lib/handoff';

const api = answersApp(SITE_URL);
async function read(path:string, status = 200, init?:RequestInit) {
  const response = await api.request(path, init);
  expect(response.status).toBe(status);
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(response.headers.get('x-robots-tag')).toContain('noindex');
  return await response.json() as any;
}

test('Answer IDs, profiles, evidence and local actions stay aligned across all locales', async () => {
  for (const lang of localeCodes) {
    const rows = await read('/'+lang);
    for (const key of guideRouteKeys) {
      const page = rows.find((row:any) => row.entity_id === key);
      expect(page.author).toEqual(authorProfile(lang));
      expect(page.author_profile_url).toBe(page.author.url);
      expect(page.source_url).toBe(new URL(getRoutePath(key,lang)!,SITE_URL).href);
      expect(page.human_url).toBe(page.source_url);
    }
    for (const row of rows) {
      expect(row.locale).toBe(lang);
      expect(row.question.length).toBeGreaterThan(3);
      expect(row.answer.length).toBeGreaterThan(5);
      expect(row.evidence_url).toMatch(/^https:\/\//);
      expect(new URL(row.action_url).origin).toBe(SITE_URL);
      expect(row.answer).not.toMatch(/^(wait|info|crowd)\./);
      if (row.variant) {
        expect(row.pricing.variants).toHaveLength(2);
        expect(row.pricing.total).toBeNull();
        expect(new URL(row.action_url).searchParams.get('pass')).toBe(row.variant);
      }
    }
    const renamed = authorProfile(lang,SITE_URL,{...author, name:'Test', anchor:'test'});
    expect(renamed['@id']).toBe(author.id);
    expect(renamed.name).toBe('Test');
    expect(renamed.url).toBe(authorProfile(lang).url.replace('#mathias-graf','#test'));
  }
});
test('Only supported state survives. Errors preserve the useful fields and give a local fallback', async () => {
  const alert = await read('/fr?id=home&pass=gold&redirect=https://invalid.example&email=fake');
  expect(alert.action_url).toBe(SITE_URL + '/fr/?pass=gold#benachrichtigung');
  for (const path of ['home&pass=gold&pass=silver','resortpass-gold&pass=silver','home&pass=unknown']) {
    expect((await read('/it?id='+path,422)).invalid).toEqual(['pass']);
  }
  await read('/qq',400);
  await read('/fr?id=home&id=visitPlanner',400);
  expect((await read('/fr?id=retired',404)).human_url).toBe(new URL(getRoutePath('parkGuide','fr')!,SITE_URL).href);
  const visit = await read('/en?id=visitPlanner&visit-date=2000-01-01&days=2&group=family',422);
  expect(visit.invalid).toEqual(['visit-date']);
  expect(new URL(visit.action_url).search).toBe('?days=2&group=family');
  expect(parseVisit(new URLSearchParams('visit-date=2028-02-29&visit-date=2028-02-29'),'2028-01-01').invalid).toEqual(['visit-date']);
  const comparison = await read('/de?id=resortPassPrices&visits=6&adults=2&scenario=low&silverDays=no&next=foreign');
  expect(new URL(comparison.action_url).searchParams.get('adults')).toBe('2');
  expect(comparison.action_url).not.toContain('foreign');
});
test('Search accepts a short POST only and returns just authored material', async () => {
  const search = (query:string, status=200) => read('/fr/search',status,{method:'POST',body:JSON.stringify({query})});
  const matches = await search('ResortPass Gold test@example.test');
  expect(matches.length).toBeGreaterThan(0);
  expect(matches[0].locale).toBe('fr');
  expect(JSON.stringify(matches)).not.toContain('example.test');
  await search(' ',400);
  await search('x'.repeat(201),400);
});

test('A specific variant uses the same sale window as MCP and never includes private fields', async () => {
  const timestamp = new Date().toISOString();
  const live = answersApp(SITE_URL,undefined,()=>({
    gold:{available:false,lastCheck:timestamp,secret:'never-return-this'},
    silver:{available:true,lastCheck:'2020-03-04T13:50:00.000Z'},
  }));
  const gold = await (await live.request('/de?id=resortpass-gold')).json() as any;
  expect(gold.availability).toBe('sold_out');
  expect(gold.observed_at).toBe(timestamp);
  expect(JSON.stringify(gold)).not.toContain('never-return-this');
  const silver = await (await live.request('/de?id=resortpass-silver')).json() as any;
  expect(silver.availability).toBe('unknown');
  expect(silver.fresh).toBe(false);
  const broken = answersApp(SITE_URL,undefined,()=>{throw Error('offline')});
  const fallback = await (await broken.request('/he?id=resortpass-gold')).json() as any;
  expect(fallback.availability).toBe('unknown');
  expect(fallback.observed_at).toBeNull();
});
