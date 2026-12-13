/** Private daily job. Does not write to the site, call provider feeds or send mail. */
import { mkdir, readdir, rename, writeFile, appendFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { getParkNews, newsCheckedAt } from '../src/data/park-news';
import { officialHoursUrls, hoursCheckedAt } from '../src/content/opening-hours';
import { centralFacts } from '../src/data/facts';
import { author } from '../src/data/entity-graph';
import { checkedAtFor } from '../src/data/review-dates';
import { guideSourceUrls } from '../src/data/guide-sources';
import { localeCodes } from '../src/i18n/locales';
import { getRouteAlternates, type RouteKey, type GuideRouteKey } from '../src/i18n/routes';
import { cleanObservation, gscToken, opportunities, parseBaseline, pullGsc, shiftDay, yearAgo, sources, type Observation } from './editorial-search';
import { answerIndex, classify, queue, uniqueRows, type Answer } from './editorial-queue';
import { dashboard, periods, readAi, readMetrics, searchWindows, type AiResponse } from './editorial-dashboard';

async function save(path:string,data:unknown) {
  // Same volume, atomic rename. Interrupted writes leave the prior version readable.
  const temp = path + '.tmp';
  await writeFile(temp, typeof data === 'string' ? data : JSON.stringify(data,null,2)+'\n',{mode:0o600});
  await rename(temp,path);
}

type Watch = {url:string;digest:string|null;lastFetched:string|null;changedSince:string|null;error:boolean};

export async function checkSource(url:string, date:string, old?:Watch, request:typeof fetch=fetch):Promise<Watch> {
  try {
    const res = await request(url,{signal:AbortSignal.timeout(7500), headers:{'user-agent':'ResortPassTracker-Editorial/1.0 (+https://www.resortpass-europapark.ch/)'}});
    if (!res.ok || !res.headers.get('content-type')?.includes('text/html')) throw new Error('No HTML');
    const html = await res.text();
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? html;
    const text = main.replace(/<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
      .replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    if (text.length<200 || /just a moment|verify you are human|captcha challenge/i.test(text)) throw new Error('Empty response');
    const digest = new Bun.CryptoHasher('sha256').update(text).digest('hex');
    return {url,digest,lastFetched:date,changedSince:old?.changedSince ?? (old?.digest && digest !== old.digest ? date : null),error:false};
  } catch {
    return {url,digest:old?.digest ?? null,lastFetched:old?.lastFetched ?? null,changedSince:old?.changedSince ?? null,error:true};
  }
}

function sourceReport(watch:Watch, today:string) {
  const facts = centralFacts.filter(f=>f.sourceUrl===watch.url);
  const guides = (Object.keys(guideSourceUrls) as GuideRouteKey[]).filter(key=>guideSourceUrls[key]===watch.url);
  if (facts.some(f=>f.id.startsWith('resortpass-'))) guides.push('resortPassPrices','resortPassCompare','resortPassGuide','resortPassReservation','resortPassRulantica');
  if (facts.some(f=>f.id.includes('price'))) guides.push('costCalculator','resortPassPrices');
  if (facts.some(f=>f.topic==='rulantica')) guides.push('rulanticaGuide','resortPassRulantica');
  if (facts.some(f=>f.topic==='resort_accommodation')) guides.push('stayGuide');
  const hours = Object.values(officialHoursUrls).includes(watch.url);
  const story = getParkNews(today).find(s=>Object.values(s.copy).some(c=>c.source===watch.url));
  const affected = new Set<RouteKey>(guides);
  if (hours) affected.add('openingHours');
  if (story) affected.add('home');
  if (!affected.size) affected.add('parkGuide');
  const earliestReview = facts.map(f=>f.nextReviewAt).sort()[0];
  return {...watch, owner:author.name, reviewer:null, guides:[...affected].map(route=>({
      route, checkedAt:route==='home' ? newsCheckedAt : hours ? hoursCheckedAt : checkedAtFor(route),
      nextReviewAt:route==='home' ? story!.nextReviewAt : hours ? shiftDay(hoursCheckedAt,7) : earliestReview ?? shiftDay(checkedAtFor(route),90),
      routes:getRouteAlternates(route),
    })),
    facts:facts.map(f=>({id:f.id,checkedAt:f.checkedAt,nextReviewAt:f.nextReviewAt,due:f.nextReviewAt<=today}))};
}

interface Cache {
  watches:Watch[];
  observations:Observation[];
  overview:Awaited<ReturnType<typeof pullGsc>>['overview'];
  lastSuccessfulRun?:string;
  lastCompletedRun?:string;
  lastGscPull?:string;
}

interface Job {
  directory:string;
  dbPath:string;
  answers:Answer[];
  start:string;
  request?:typeof fetch;
  skipGsc?:boolean;
  now?:Date;
  urls?:string[];
}

export async function run(job:Job) {
  const {directory:dir,answers,dbPath,start} = job;
  const started = (job.now ?? new Date()).toISOString(), today = started.slice(0,10);
  await mkdir(dir + '/inbox',{recursive:true,mode:0o700});
  const ledger = dir + '/runs.jsonl';
  await appendFile(ledger,JSON.stringify({started,stage:'started'})+'\n',{mode:0o600});
  const cache = Bun.file(dir + '/state.json');
  const prior:Cache = await cache.exists() ? await cache.json() : {watches:[],observations:[],overview:[]};
  const errors:string[] = [], missing:string[] = [];
  let discarded = 0;
  const incoming:Observation[] = [];
  function collect(rows: unknown,source:Observation['source']) {
    if (!Array.isArray(rows)) throw new Error('Invalid import');
    for (const input of rows) {
      const r = cleanObservation(input,source,today);
      if (r) incoming.push(r);
      else discarded++;
    }
  }

  let baseline;
  const saved = Bun.file(dir + '/baseline.json');
  if (await saved.exists()) {
    try {
      const {reports,...info} = parseBaseline(await saved.json());
      baseline=info;
      collect(reports,'gsc');
    } catch { errors.push('baseline'); }
  }
  for (const name of (await readdir(dir + '/inbox')).sort()) {
    const source = sources.find(s=>name.startsWith(s+'-'));
    if (!source || !/^[a-z]+-\d{4}-\d{2}-\d{2}(-[0-9]+)?\.json$/.test(name)) continue;
    try { collect(await Bun.file(dir + '/inbox/' + name).json(),source); }
    catch { errors.push(source+'-import'); }
  }
  let overview=prior.overview,lastGscPull=prior.lastGscPull;
  try {
    const token = job.skipGsc ? undefined : await gscToken(dir);
    if (token) {
      const data = await pullGsc(token,today,job.request);
      collect(data.reports,'gsc');
      overview=data.overview;
      lastGscPull=started;
    } else missing.push('gsc-api');
  } catch { errors.push('gsc-api'); }

  const retained = uniqueRows([...prior.observations,...incoming]).filter(r=>r.date>=shiftDay(today,-420));
  const latest = Object.fromEntries(sources.map(source=>[source,retained.filter(r=>r.source===source).map(r=>r.date).sort().at(-1) ?? null]));
  let metrics = null, ai:AiResponse[]=[];
  try { metrics=readMetrics(dbPath,today); }
  catch { errors.push('metrics'); }
  if (!metrics?.length) missing.push('metrics-complete-days');
  const searches = (metrics ?? []).filter(m=>m.event==='internal_search' && m.day>=shiftDay(today,-28));
  for (const row of searches) if (!latest.search || row.day>latest.search) latest.search=row.day;
  for (const source of sources) if (!latest[source]) missing.push(source);
  const latestGsc = latest.gsc;
  // Keep only the three GSC comparison windows in the cache, not hundreds of
  // overlapping copies of all queries. Daily source exports remain re-playable.
  const windows = latestGsc ? [latestGsc,shiftDay(latestGsc,-28),yearAgo(latestGsc)] : [];
  const observations = retained.filter(r=>r.source!=='gsc' || windows.includes(r.date));
  const web = observations.filter(r=>r.source==='gsc');
  // Never add overlapping 28-day snapshots together, or mix estimated top-10
  // transcription and a more detailed export for the same window.
  const compare = opportunities(web);
  const current = compare.filter(r=>r.date===latestGsc);
  const hasPages = current.some(o=>o.page);
  const tasks = queue([...current.filter(r=>r.page || !hasPages),
    ...opportunities(observations.filter(r=>r.source!=='gsc' && r.date>=shiftDay(today,-28)))],answers,searches);

  const tests = Bun.file(dir+'/ai-tests.json');
  if (await tests.exists()) {
    try { ai=readAi(await tests.json()); }
    catch { errors.push('ai-tests'); }
  }
  if (!ai.length) missing.push('ai-tests');

  const urls = job.urls ?? [...new Set([
    ...centralFacts.map(f=>f.sourceUrl),
    ...Object.values(guideSourceUrls),
    ...Object.values(officialHoursUrls),
    ...getParkNews(today).flatMap(story=>Object.values(story.copy).map(c=>c.source)),
  ])];
  const approvals = Bun.file(dir+'/reviewed-sources.json');
  const approved = new Map<string,string>();
  if (await approvals.exists()) {
    try {
      const records = await approvals.json();
      if (!Array.isArray(records)) throw new Error('Invalid review records');
      for (const record of records) {
        if (record?.url && record?.digest && record?.date && record.date<=today) {
          approved.set(record.url+'|'+record.digest,record.date);
        }
      }
    } catch { errors.push('reviewed-sources'); }
  }
  const watches:Watch[]=[];
  for (const url of urls) {
    const watch = await checkSource(url,today,prior.watches.find(w=>w.url===url),job.request);
    if (watch.error) errors.push(url);
    else if (watch.changedSince && (approved.get(url+'|'+watch.digest) ?? '') >= watch.changedSince) watch.changedSince=null;
    watches.push(watch);
  }
  const reviews = watches.map(w=>sourceReport(w,today));
  const openGuides = [...new Set(reviews.flatMap(r=>r.guides.filter(g=>r.error || r.changedSince || g.nextReviewAt<=today).map(g=>g.route)))];
  const finished = (job.now ?? new Date()).toISOString();
  const state:Cache={watches,observations,overview,lastCompletedRun:finished,lastGscPull,
    lastSuccessfulRun:errors.length ? prior.lastSuccessfulRun : finished};
  const summary = {
    started,finished,status:errors.length ? 'partial':'completed',
    lastSuccessfulRun:state.lastSuccessfulRun ?? null,lastGscPull:lastGscPull ?? null,
    missing,errors,discarded,latest,baseline:baseline ?? null,
    checks:watches.length,changed:watches.filter(w=>w.changedSince).length,due:reviews.flatMap(r=>r.facts).filter(f=>f.due).length,
    openGuides,questions:tasks.length,open:tasks.filter(t=>t.status!=='matched').length,
    periods:periods(metrics,ai,today,start),search:searchWindows(overview,start),
  };
  await save(dir+'/dashboard.html',dashboard(summary,tasks,metrics));
  const lookup = answerIndex(answers);
  await save(dir+'/review.json',{tasks,reviews,queries:compare.map(r=>({...r,...classify(r,lookup(r)?.route)})),metrics,ai});
  await save(dir+'/summary.json',summary);
  await save(dir+'/state.json',state);
  await appendFile(ledger,JSON.stringify({started,finished,stage:summary.status,errors,missing})+'\n');
  return summary;
}

if (import.meta.main) {
  const directory = resolve('data/editorial');
  try {
    const {getAnswers} = await import('../src/data/answers');
    const report = await run({directory,dbPath:process.env.DB_PATH ?? 'data/resortpass.db',answers:localeCodes.flatMap(lang=>getAnswers(lang)),
      start:'2026-12-14'});
    console.log(JSON.stringify({status:report.status,questions:report.questions,checks:report.checks,errors:report.errors.length,missing:report.missing}));
  } catch {
    console.error('Editorial run failed. Validate the private input files and run ledger before retrying.');
    process.exitCode=1;
  }
}
