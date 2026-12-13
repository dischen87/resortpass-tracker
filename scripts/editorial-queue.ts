import { getRoutePath, type RouteKey } from '../src/i18n/routes';
import type { Metric } from './editorial-dashboard';
import { isLocaleCode, type LocaleCode } from '../src/i18n/locales';
import { type Observation, opportunities } from './editorial-search';

export interface Answer {
  locale: LocaleCode;
  route: RouteKey;
  question: string;
  answer: string;
  source_url: string;
  evidence_url: string | null;
  entity_id: string;
  variant?:string|null;
}

const normalize = (value:string) => value.toLowerCase().normalize('NFKD')
  .replace(/\p{M}/gu,'').replace(/[^\p{L}\d]+/gu,' ').trim();

// Distinct local search vocabulary, in addition to the exact localized questions
// and slugs published by the site. A hit suggests an owner, never an approval.
const terms: [RouteKey, RegExp][] = [
  ['home', /alarm|alert|alerte|avvis|verkoopmelding|aviso|avisering|notify|notifica|upozorn|powiadom|bildirim|besked|ειδοποι|varsling|varsel|התרא|ertesit/],
  ['waitTimes', /wartezeit|wait time|waiting time|queue|temps d attente|attesa|wachttijd|tiempo.*espera|vantetid|asteptare|cekaci|oczekiwania|bekleme|ventetid|αναμον|espera|המתנה|varakozas/],
  ['crowdCalendar', /besucherprognose|auslastung|andrang|wie voll|crowd|how busy|affluence|frequentation|affollamento|drukte|afluencia|besokstryck|aglomerat|navstevnost|frekwencj|yogunluk|besogstal|κοσμ|lotacao|besokstall|עומס|tomeg/],
  ['openingHours', /offnungszeit|opening hour|horaires|orari|openingstijd|horario|oppettid|orar |oteviraci|godziny|ac.l.s|abningstid|ωραριο|apningstid|פתיחה|nyitvatartas/],
  ['resortPassReservation', /reserv|buchung|booking|prenot|rezerw|rezerv|bokning|κρατησ|הזמנ|להזמין|foglal|storno|cancel|annul|refund|rembours|umbuchen/],
  ['resortPassCompare', /silver.*gold|gold.*silver|vergleich|compar|differen|unterschied|verschil|skillnad|rozdil|roznic|karsilastirma|forskel|διαφορ|forskjell|הבדל|kulonbseg/],
  ['resortPassPrices', /preis|kost|lohnt|price|cost|how much|worth|prix|combien|tarif|prezz|quanto|prij|precio|pris|pret|cen[ay]|fiyat|τιμη|preco|מחיר|mennyibe|arak/],
  ['home', /verfugbar|verkauf|ausverkauft|wann.*wieder|available|availability|on sale|sold out|disponib|en vente|disponiv|beschikbaar|te koop|tillganglig|dostupn|dostepn|sat.s|tilgangelig|διαθεσι|tilgjengelig|זמין|elerheto/],
  ['resortPassGuide', /jahreskart|annual pass|pass annuel|abbonamento|abonnement|jaarkaart|resort ?pass|resort passe|silver|gold/],
];
const cancellation = /storno|cancel|annul|refund|rembours|umbuchen|stornier|ruckerstatt/;
export function classify(r:Observation, published?:RouteKey) {
  const query = normalize(r.query);
  const pass = /jahreskart|annual pass|pass annuel|jaarkaart|abbonamento|resort ?pass|silver|gold/.test(query);
  let route = terms.find(([,pattern])=>pattern.test(query))?.[0] ?? r.observedRoute;
  if (route === 'resortPassPrices' && !pass) route = r.observedRoute ?? 'costCalculator';
  const excludesWater = /(?:ohne|without|sans|senza|zonder|sin|utan|fara|bez|uden|χωρι[σς]|sem|uten|ללא|בלי) rulantica|rulantica (?:nelkul|haric|olmadan)/.test(query);
  if (excludesWater && /€/.test(r.query) && /\d/.test(query)) route='resortPassPrices';
  if (query.includes('rulantica') && !excludesWater && !['waitTimes','openingHours','crowdCalendar'].includes(route ?? '')) {
    route = pass ? 'resortPassRulantica' : 'rulanticaGuide';
  }
  if (published) route = published;
  const variant = ['silver','gold'].filter(name=>query.includes(name)).join('+') || 'any';
  const intent = cancellation.test(query) ? 'change' : route === 'home' ? 'availability'
    : route === 'resortPassReservation' ? 'reserve' : route === 'resortPassPrices' ? 'price'
    : route === 'resortPassCompare' ? 'compare' : 'information';
  const url = route && getRoutePath(route,r.lang);
  return {route, variant, intent, target:url ?? null};
}

export function uniqueRows(rows:Observation[]) {
  // Correction files with the same observation key replace a value.
  const unique = new Map<string,Observation>();
  for (const r of rows) {
    const key = [r.source,r.from,r.date,r.lang,r.page,r.observedRoute,r.query,r.country,r.device,r.appearance].join('|');
    unique.set(key,r);
  }
  return [...unique.values()];
}

export function answerIndex(answers:Answer[]) {
  const index = new Map<string, Answer[]>();
  for (const answer of answers) {
    const key = answer.locale+'|'+normalize(answer.question);
    index.set(key,[...index.get(key) ?? [],answer]);
  }
  return (r:Observation) => {
    const phrase = normalize(r.query);
    const bare = phrase.replace(/^europa park resortpass /,'');
    const matches = index.get(r.lang+'|'+phrase) ?? index.get(r.lang+'|'+bare)
      ?? index.get(r.lang+'|'+bare.replace(/^(?:silver|gold) /,'')) ?? [];
    return matches.find(a=>a.route===r.observedRoute) ?? (matches.length===1 ? matches[0] : undefined);
  };
}

export function queue(rows: ReturnType<typeof opportunities>, answers:Answer[], searches:Metric[] = []) {
  const lookup = answerIndex(answers);
  type Item = {
    topic: string; variant:string; intent:string; lang:LocaleCode; target:string|null;
    entity:string|null; last:string; frequency:Partial<Record<Observation['source'],number>>;
    queries:string[]; status:'matched'|'review'|'missing'; draft:string|null;
    source:string|null; evidence:string|null; clickGap:number|null;
  };
  const groups = new Map<string,Item>();
  // Search-appearance slices may overlap one another and the Web total.
  // Count the base row once and retain only the largest observed slice gap.
  const withTotal = new Set(rows.filter(r=>!r.appearance).map(r=>[r.date,r.query,r.lang,r.page,r.device,r.country].join('|')));
  const counted = new Set<string>();
  for (const r of rows) {
    const sliceKey = [r.date,r.query,r.lang,r.page,r.device,r.country].join('|');
    const count = !r.appearance || !(withTotal.has(sliceKey) || counted.has(sliceKey));
    if (r.appearance) counted.add(sliceKey);
    const exact = lookup(r);
    const {route,variant,intent,target} = classify(r,exact?.route);
    const canonical = normalize(r.query);
    const candidates = answers.filter(a=>a.locale === r.lang && a.route === route);
    const best = exact ?? (intent === 'change'
      ? candidates.find(a=>cancellation.test(normalize(a.question)))
      : candidates.find(a=>a.variant===variant) ?? candidates[0]);
    // Preserve specific restrictions and uncommon questions for human review.
    const qualifier = canonical.match(/\b(?:\d+|kind\w*|child\w*|hotel\w*|senior\w*|weekend|wochenende|parking|parken)\b/g)?.sort().join(' ') ?? '';
    const topic = [route ?? 'unmapped',variant,intent,qualifier, intent === 'information' && !['waitTimes','crowdCalendar'].includes(route ?? '') ? canonical : ''].join('|');
    const key = r.lang + '|' + topic;
    const item:Item = groups.get(key) ?? {
      topic,variant,intent,lang:r.lang,target,entity:best?.entity_id ?? null,
      last:r.date,frequency:{},queries:[],status:exact ? 'matched' : best ? 'review' : 'missing',
      draft:best?.answer ?? null,source:best?.source_url ?? null,evidence:best?.evidence_url ?? null,clickGap:null,
    };
    if (!exact && item.status === 'matched') item.status = 'review';
    if (!item.queries.includes(r.query)) item.queries.push(r.query);
    if (count) item.frequency[r.source] = (item.frequency[r.source] ?? 0) + r.count;
    if (r.clickGap !== null) item.clickGap = Math.max(item.clickGap ?? 0,r.clickGap);
    if (r.date > item.last) item.last = r.date;
    groups.set(key,item);
  }
  // A top result is a routing signal only. Keep it separate from actual questions.
  for (const {lang,route,count,day} of searches) {
    if (!isLocaleCode(lang)) continue;
    const page = answers.find(a=>a.locale===lang && a.route===route);
    const topic = 'search|' + (page?.route ?? 'unknown');
    const key = lang+'|'+topic;
    const item:Item = groups.get(key) ?? {
      topic,lang,variant:'any',intent:'unknown',target:page ? getRoutePath(page.route,lang) ?? null : null,
      entity:page?.route ?? null,last:day,frequency:{},queries:[],status:page?'review':'missing',
      draft:null,source:null,evidence:null,clickGap:null,
    };
    item.frequency.search = (item.frequency.search ?? 0) + count;
    if (day>item.last) item.last=day;
    groups.set(key,item);
  }
  const priority = (x:Item) => Number(['availability','reserve','change','price','compare'].includes(x.intent));
  return [...groups.values()].sort((a,b)=>priority(b)-priority(a) || (b.clickGap ?? -1)-(a.clickGap ?? -1)
    || (b.frequency.gsc ?? 0)-(a.frequency.gsc ?? 0));
}
