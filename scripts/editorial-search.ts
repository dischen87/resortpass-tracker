import { createSign } from 'node:crypto';
import { z } from 'zod';
import { getLocaleFromPathname, localeCodes } from '../src/i18n/locales';
import { findRouteKeyByPath, routeRegistry, type RouteKey } from '../src/i18n/routes';

const property = 'sc-domain:resortpass-europapark.ch';
const endpoint = 'https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(property) + '/searchAnalytics/query';
const tokenUrl = 'https://oauth2.googleapis.com/token';
const dayMs = 86400_000;
export const shiftDay = (date: string, days: number) => new Date(Date.parse(date) + days * dayMs).toISOString().slice(0, 10);

export function yearAgo(day:string) {
  const value = new Date(day);
  value.setUTCFullYear(value.getUTCFullYear()-1);
  return value.toISOString().slice(0,10);
}

export const sources = ['gsc', 'search', 'support', 'reviews', 'assistant'] as const;
export type Source = typeof sources[number];
const row = z.object({
  date: z.iso.date(), from: z.iso.date().optional(), lang: z.enum(localeCodes).optional(),
  route: z.enum(Object.keys(routeRegistry) as [RouteKey, ...RouteKey[]]).optional(),
  query: z.string().trim().min(2).max(160), page: z.string().max(512).optional(),
  count: z.int().positive().optional(), clicks: z.int().nonnegative().optional(),
  impressions: z.int().positive().optional(), position: z.number().positive().optional(),
  device: z.enum(['MOBILE','DESKTOP','TABLET']).optional(),
  country: z.string().regex(/^[a-z]{2,3}$/i).optional(),
  appearance: z.string().regex(/^[A-Z0-9_]{2,80}$/).optional(),
  approved: z.boolean().optional(),
});

// External feeds must contain approved, anonymous topic labels only. Drop suspect
// rows in memory; never log request text, private message fields or URL parameters.
export function cleanObservation(input: unknown, source: Source, today: string) {
  const parsed = row.safeParse(input);
  if (!parsed.success) return null;
  const v = parsed.data;
  if (v.date >= today || (v.from && v.from > v.date) || (source !== 'gsc' && !v.approved)) return null;
  if (source === 'gsc' && (!v.impressions || v.clicks === undefined || v.clicks > v.impressions)) return null;
  if (/@|https?:|www\.|\d(?:[. /()+-]*\d){5}|(?<!\p{L})(?:token|password|passwort|adresse|email|iban|mail|tel)(?!\p{L})|[^\p{L}\p{M}\p{N} '’!?¿¡.,€\-–·;־]/iu.test(v.query)) return null;
  let observedRoute = v.route, lang = v.lang, page;
  if (v.page) {
    const url = URL.parse(v.page, 'https://www.resortpass-europapark.ch/');
    if (!url || !['www.resortpass-europapark.ch','resortpass-europapark.ch'].includes(url.hostname) ||
        !['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return null;
    observedRoute = findRouteKeyByPath(url.pathname);
    if (!observedRoute) return null;
    lang = getLocaleFromPathname(url.pathname);
    page = url.origin + url.pathname;
  }
  if (!lang || (observedRoute && !routeRegistry[observedRoute].indexable)) return null;
  const {date, query, device, position, clicks, impressions, appearance} = v;
  return {
    source, from: v.from ?? date, date, query, lang, observedRoute, page, device, country: v.country?.toLowerCase(),
    position, clicks, impressions, appearance, count: source === 'gsc' ? v.impressions! : (v.count ?? 1),
    brand: /resort\s*pass(?:\s+|-)tracker|resortpass-europapark\.ch/i.test(query),
    ctr: impressions && clicks !== undefined ? clicks / impressions : null,
  };
}
export type Observation = NonNullable<ReturnType<typeof cleanObservation>>;

// Never infer presentation from "Web" or from average rank alone. Exclude the
// subject itself from its benchmark, so a lone observation cannot rank itself.
export function opportunities(rows: Observation[]) {
  const pool = new Map<string, {clicks: number; impressions: number}>();
  function bucket(r: Observation) {
    if (!r.appearance || !r.position || !r.device || !r.country || r.source !== 'gsc') return;
    const rank = r.position <= 3 ? Math.round(r.position) : r.position <= 10 ? 10 : r.position <= 20 ? 20 : 21;
    return [r.from, r.date, r.lang, r.country, r.device, r.appearance, r.brand, rank].join('|');
  }
  for (const r of rows) {
    const key = bucket(r);
    if (!key) continue;
    const group = pool.get(key) ?? {clicks: 0, impressions: 0};
    group.impressions += r.impressions!;
    group.clicks += r.clicks!;
    pool.set(key, group);
  }
  return rows.map(r => {
    const key = bucket(r), group = key ? pool.get(key) : undefined;
    const benchmark = group && group.impressions > r.impressions!
      ? (group.clicks - r.clicks!) / (group.impressions - r.impressions!) : null;
    return {...r, benchmark, clickGap: benchmark === null ? null : Math.max(0, r.impressions! * benchmark - r.clicks!)};
  });
}

// Read-only service account. Only the fixed property and fixed Google endpoints
// are used, never a URL or scope supplied by credentials or inbox files.
export async function gscToken(directory: string) {
  if (process.env.GSC_ACCESS_TOKEN) return process.env.GSC_ACCESS_TOKEN;
  const file = Bun.file(directory + '/gsc-service-account.json');
  if (!await file.exists()) return;
  const key = z.object({client_email: z.email(), private_key: z.string()}).parse(await file.json());
  const iat = Math.floor(Date.now()/1000);
  const encode = (obj: unknown) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const payload = [encode({alg:'RS256',typ:'JWT'}), encode({iss:key.client_email, scope:'https://www.googleapis.com/auth/webmasters.readonly', aud:tokenUrl, iat, exp:iat+600})].join('.');
  const signature = createSign('RSA-SHA256').update(payload).sign(key.private_key, 'base64url');
  const res = await fetch(tokenUrl, {method:'POST', redirect:'error', signal:AbortSignal.timeout(10000), body:new URLSearchParams({
    grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion:payload + '.' + signature,
  })});
  if (!res.ok) throw new Error('GSC auth failed');
  return z.object({access_token:z.string().min(1)}).parse(await res.json()).access_token;
}

const result = z.object({rows:z.array(z.object({
  keys:z.array(z.string()), clicks:z.number(), impressions:z.number(), position:z.number(),
})).default([])});

export async function pullGsc(token: string, today: string, request: typeof fetch = fetch) {
  async function query(startDate:string, endDate:string, dimensions:string[], appearance?:string) {
    const rows = [];
    for (let startRow=0; ; startRow += 25000) {
      const res = await request(endpoint, {method:'POST', redirect:'error', signal:AbortSignal.timeout(30_000),
        headers:{Authorization:'Bearer ' + token,'Content-Type':'application/json'},
        body:JSON.stringify({startDate,endDate,type:'web',dataState:'final',dimensions,startRow,rowLimit:25000,
          dimensionFilterGroups: appearance ? [{filters:[{dimension:'searchAppearance',operator:'equals',expression:appearance}]}] : [],
        })});
      if (!res.ok) throw new Error('GSC query failed');
      const chunk = result.parse(await res.json()).rows;
      rows.push(...chunk);
      if (chunk.length < 25000) return rows;
    }
  }
  const overview = await query(shiftDay(today,-140), shiftDay(today,-1), ['date']);
  const end = overview.map(r=>r.keys[0]).sort().at(-1);
  if (!end) throw new Error('No finalized Web data');
  const previousYear = yearAgo(end);
  const reports = [];
  for (const date of [end, shiftDay(end,-28),previousYear]) {
    const from = shiftDay(date,-27);
    const features = await query(from,date,['searchAppearance']);
    // Feature slices overlap and are never added to the unfiltered Web rows.
    for (const appearance of [undefined,...features.map(f=>f.keys[0])]) {
      const results = await query(from,date,['query','page','country','device'],appearance);
      for (const {keys:[query,page,country,device],position,clicks,impressions} of results) {
        reports.push({date,from,query,page,country,device,position,clicks,impressions,appearance});
      }
    }
  }
  return {reports,overview};
}

// Import the audited 12 December screenshot transcription, which has no
// per-query target, market, device, position or search appearance breakdown.
export function parseBaseline(data: unknown) {
  const {property:site,suchanfragen_top10:top,drei_monate_web:{bis:end},gesamt,position_web} = z.object({
    property:z.literal(property), drei_monate_web:z.object({bis:z.iso.date()}),
    suchanfragen_top10:z.array(z.tuple([z.string(),z.number(),z.number(),z.number(),z.number()])),
    gesamt:z.array(z.tuple([z.string(),z.number(),z.number(),z.number(),z.number()])), position_web:z.array(z.number()),
  }).parse(data);
  const reports = top.flatMap(([query,clicks,prevClicks,impressions,prevImpressions]) => {
    const lang = /affluence|frequentation|attente/.test(query) ? 'fr' : /wann|karte|auslastung/.test(query) ? 'de' : undefined;
    if (!lang) return []; // No trustworthy language for queries consisting entirely of brand names.
    return [{from:shiftDay(end,-27),date:end,query,lang,clicks,impressions},
      {from:shiftDay(end,-55),date:shiftDay(end,-28),query,lang,clicks:prevClicks,impressions:prevImpressions}];
  });
  return {site, end, reports, gesamt, position_web, unknownLanguage:top.length - reports.length/2};
}
