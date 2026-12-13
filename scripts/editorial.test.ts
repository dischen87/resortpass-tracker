import { answersApp } from '../server/answers';
import { createCounter } from '../server/metrics';
import { verifyTrackerSample } from './editorial-evidence';
import { trackerSample, trackerEvidence } from '../src/data/tracker-evidence';
import { expect, test } from 'bun:test';
import { Database } from 'bun:sqlite';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from './editorial';
import { cleanObservation, opportunities, pullGsc } from './editorial-search';
import { periods, readAi, searchWindows } from './editorial-dashboard';
import { catalogue } from './ai-catalogue';
import { getAnswers } from '../src/data/answers';
import { answerIndex, classify, queue, uniqueRows, type Answer } from './editorial-queue';
import { localeCodes } from '../src/i18n/locales';
import { getRoutePath } from '../src/i18n/routes';

const now = new Date('2026-12-13T08:00:00Z'), today='2026-12-13';
const row = {date:'2026-12-10',query:'ResortPass Silver Preis',page:'/resortpass-preise/',clicks:1,impressions:100,position:7,device:'MOBILE',country:'che'};
const observe = (changes:Record<string,unknown>) => cleanObservation({...row,...changes},'gsc',today)!;
const fakeFetch = (response:(init:RequestInit)=>Response) => (async (_url:string,init:RequestInit)=>response(init)) as unknown as typeof fetch;

test('GSC compares only compatible presentation, position, market, device and language with a weighted reference',()=>{
  const compared = opportunities([
    observe({appearance:'PRODUCT'}),
    observe({appearance:'PRODUCT',query:'Wie viel kostet ResortPass Silver?',impressions:300,clicks:20}),
    observe({appearance:'PRODUCT',query:'Kosten ResortPass Silver',clicks:4}),
    ...[{appearance:'VIDEO'},{position:2},{country:'deu'},{device:'TABLET'},{page:'/fr/prix-resortpass/'},{query:'ResortPass Tracker'}]
      .map(change=>observe({appearance:'PRODUCT',clicks:80,...change})),
    observe({}),
  ]);
  expect(compared[0].benchmark).toBe(24/400);
  expect(compared[0].clickGap).toBe(5);
  expect(compared.at(-1)?.benchmark).toBeNull();
  expect(queue([compared[0],compared.at(-1)!],[])[0].frequency.gsc).toBe(100);
});

test('GSC API uses final Web data, full 28-day periods, year comparison and separate feature filters',async()=>{
  const calls:Record<string,any>[]=[];
  const {reports} = await pullGsc('mock',today,fakeFetch(init=>{
    const params = JSON.parse(String(init.body));
    calls.push(params);
    const keys = params.dimensions[0]==='date' ? ['2026-12-10'] : params.dimensions[0]==='searchAppearance'
      ? ['PRODUCT'] : [row.query,row.page,row.country,row.device];
    return Response.json({rows:[{keys,impressions:100,clicks:1,position:7}]});
  }));
  expect(calls.every(c=>c.type==='web' && c.dataState==='final')).toBe(true);
  expect(reports.filter(r=>!r.appearance).map(r=>[r.from,r.date])).toEqual([
    ['2026-11-13','2026-12-10'],['2026-10-16','2026-11-12'],['2025-11-13','2025-12-10'],
  ]);
  expect(calls.filter(c=>c.dimensionFilterGroups.length)).toHaveLength(3);
  await expect(pullGsc('mock',today,fakeFetch(()=>new Response(null,{status:403})))).rejects.toThrow();
});

test('No sensitive labels, unapproved messages, private routes, external URLs or partial days',()=>{
  for (const change of [{query:'my@email.test'},{query:'Telefon +41 71 000 00 00'},{page:'/confirm/?token=private'},
    {page:'https://outside.invalid/'},{date:today},{query:'<script>'}]) expect(observe(change)).toBeNull();
  expect(cleanObservation(row,'support',today)).toBeNull();
  expect(JSON.stringify(observe({page:'/resortpass-preise/?q=private'}))).not.toContain('private');
  for (const lang of localeCodes) {
    const normalized = observe({page:getRoutePath('resortPassPrices',lang)});
    expect(normalized.lang).toBe(lang);
    expect(classify(normalized).target).toBe(getRoutePath('resortPassPrices',lang)!);
  }
});

test('Variants, aliases and sources stay separate. Corrected rows supersede earlier values.',()=>{
  const rows = uniqueRows([observe({}),observe({impressions:120}),observe({query:'Wie viel kostet ResortPass Silver?'}),
    observe({query:'Preis ResortPass Gold'}),observe({query:'ResortPass Silver Preis für Kinder'}),
    cleanObservation({...row,count:4,approved:true},'support',today)!]);
  expect(rows).toHaveLength(5);
  const tasks = queue(opportunities(rows),[]);
  expect(tasks).toHaveLength(3);
  expect(tasks[0].frequency).toEqual({gsc:220,support:4});
  expect(tasks[0].queries).toHaveLength(2);
});

test('One full run, repeat, changed price, source failure, interrupted write and recovery',async()=>{
  const directory = mkdtempSync(join(tmpdir(),'resortpass-review-'));
  const dbPath=directory+'/test.db';
  try {
    mkdirSync(directory+'/inbox');
    const db = new Database(dbPath);
    db.exec("CREATE TABLE journey_metrics(day TEXT, event TEXT, route TEXT, lang TEXT, channel TEXT, count INTEGER); INSERT INTO journey_metrics VALUES ('2026-12-10','request_started','home','de','unknown',2), ('2026-12-13','alert_confirmed','home','de','unknown',1);");
    db.close();
    await Bun.write(directory+'/inbox/gsc-2026-12-10.json',JSON.stringify([row,row,{...row,query:'other@email.test'}]));
    const answers:Answer[]=[{locale:'de',route:'resortPassPrices',answer:'Example 1 €',question:'ResortPass Silver Preis',
      source_url:'https://www.resortpass-europapark.ch/resortpass-preise/',entity_id:'resortPassPrices',evidence_url:'https://test.invalid/'}];
    const job = {directory,dbPath,now,answers,skipGsc:true,start:'2026-12-14',urls:['https://test.invalid/']};
    const load = async()=>Bun.file(directory+'/review.json').json();
    const request = fakeFetch(()=>new Response('<main>'+answers[0].answer.repeat(30)+'</main>',{headers:{'Content-Type':'text/html'}}));
    const before = await run({...job,request});
    expect(before.status).toBe('completed');
    expect(before.questions).toBe(1);
    expect(before.discarded).toBe(1);
    expect(before.periods[0].before.counts).toEqual({request_started:2});
    expect((await load()).tasks[0].status).toBe('matched');
    await run({...job,request});
    expect((await load()).tasks[0].frequency.gsc).toBe(100);
    expect(await Bun.file(directory+'/state.json').text()).not.toContain('other@email');
    const nextDay = new Date('2026-12-14T08:00:00Z');
    const failed = await run({...job,now:nextDay, request:fakeFetch(()=>new Response(null,{status:500}))});
    expect(failed.status).toBe('partial');
    expect(failed.lastSuccessfulRun).toBe(before.finished);
    expect((await load()).reviews[0].lastFetched).toBe(today);
    await Bun.write(directory+'/state.json.tmp','{interrupted');
    answers[0].answer='Example 2 €';
    const after = await run({...job,now:nextDay,request});
    expect(after.changed).toBe(1);
    expect(after.lastSuccessfulRun).toBe(after.finished);
    expect((await load()).tasks[0].draft).toBe('Example 2 €');
    expect(await Bun.file(directory+'/dashboard.html').text()).toContain('Example 2 €');
    expect((await run({...job,now:nextDay,request})).changed).toBe(1);
    const {url,digest} = (await load()).reviews[0];
    await Bun.write(directory+'/reviewed-sources.json',JSON.stringify([{url,digest,date:'2026-12-14'}]));
    expect((await run({...job,now:nextDay,request})).changed).toBe(0);
  } finally { rmSync(directory,{recursive:true,force:true}); }
});

test('28 and 56 complete days, AI denominators and unavailable outcomes remain distinct',()=>{
  const sample={date:'2026-12-15',service:'chatgpt',model:'test',lang:'de',question:'price',run:1,brand:true,cited:false,correct:true,rightTarget:true};
  const tests=readAi([sample,sample,{...sample,run:2,rightTarget:null}]);
  const [first,second]=periods(null,tests,'2027-01-11','2026-12-14');
  expect(first.nextCheck).toBe('2027-01-11');
  expect(second.nextCheck).toBe('2027-02-08');
  expect(first.after.calendarComplete).toBe(true);
  expect(second.after.calendarComplete).toBe(false);
  expect(first.after.ai.brand.denominator).toBe(2);
  expect(first.after.ai.rightTarget).toEqual({numerator:1,denominator:1,rate:1});
  expect(first.after.ai.restored.rate).toBeNull();
  expect(first.after.sessionConversion).toBeNull();
  expect(searchWindows([],'2026-12-14')[0].before.ctr).toBeNull();
});


test('All language editions recognize the catalogue as private editorial input, without recording it as external traffic',()=>{
  const lookup = answerIndex(localeCodes.flatMap(lang=>getAnswers(lang)));
  for (const lang of localeCodes) {
    for (const item of catalogue(lang)) {
      const r=cleanObservation({query:item.prompt,lang,date:'2026-12-10',approved:true},'assistant',today);
      expect(r).not.toBeNull();
      if (!r) continue;
      const {route,variant} = classify(r,lookup(r)?.route);
      expect(route==='home' && variant!=='any' ? 'resortpass-'+variant : route).toBe(item.product);
    }
  }
});

test('Historical evidence uses one closed month for both variants and all languages',async()=>{
  const nov = {year:'2026',month:'11',total_checks:2876,available_checks:0};
  await verifyTrackerSample(fakeFetch(()=>Response.json([nov,{...nov,month:'12',total_checks:20}])));
  for (const rows of [[],[nov,nov],[{...nov,available_checks:1}],[{...nov,total_checks:2875}]]) {
    await expect(verifyTrackerSample(fakeFetch(()=>Response.json(rows)))).rejects.toThrow();
  }
  expect(trackerSample.rows.map(r=>r.pass)).toEqual(['silver','gold']);
  for (const lang of localeCodes) {
    const {question,answer} = trackerEvidence(lang);
    expect(question).toContain('2026');
    expect(answer.replace(/[^0-9]/g,'')).toContain('2876');
    expect(answer).toContain('UTC');
    expect(answer).not.toContain('{n}');
  }
});

test('search to daily queue keeps only the published result topic or unknown, never private query text', async () => {
  const directory=mkdtempSync(join(tmpdir(),'resortpass-search-'));
  const dbPath=join(directory,'test.db');
  const db=new Database(dbPath);
  try {
    const origin='https://tracker.invalid';
    const app=answersApp(origin,createCounter(db));
    const search=(query:string,headers:Record<string,string>={})=>app.request('/de/search',{
      method:'POST',headers:{'content-type':'application/json',origin,...headers},
      body:JSON.stringify({query,route:'injected',email:'private@example.test'}),
    });
    const known='ResortPass Silver private@example.test';
    const [first]=await (await search(known)).json();
    expect(first.route).toBeTruthy();
    await search(known);
    const unknown='xyzuqqx private@example.test';
    expect(await (await search(unknown)).json()).toEqual([]);
    const ignored:Record<string,string>[]=[{dnt:'1'},{'user-agent':'Googlebot'},{'x-resortpass-test':'1'},{origin:'https://outside.invalid'}];
    for (const headers of ignored) {
      await search(known,headers);
    }
    expect((await search('x')).status).toBe(400);
    const rows=db.query('SELECT event,lang,route,count FROM journey_metrics ORDER BY count DESC').all();
    expect(rows).toEqual([
      {event:'internal_search',lang:'de',route:first.route,count:2},
      {event:'internal_search',lang:'de',route:'unknown',count:1},
    ]);
    db.exec("UPDATE journey_metrics SET day='2026-12-12'");
    const job={directory,dbPath,now,answers:getAnswers('de'),urls:[],skipGsc:true,start:'2026-12-14'};
    expect((await run(job)).latest.search).toBe('2026-12-12');
    expect((await run(job)).questions).toBe(2);
    const {tasks}:{tasks:ReturnType<typeof queue>}=await Bun.file(join(directory,'review.json')).json();
    expect(tasks.find(t=>t.topic==='search|unknown')).toMatchObject({queries:[],draft:null,target:null,frequency:{search:1}});
    expect(tasks.find(t=>t.entity===first.route)).toMatchObject({queries:[],draft:null,frequency:{search:2}});
    for (const file of ['test.db','review.json','state.json','summary.json','dashboard.html','runs.jsonl']) {
      expect(await Bun.file(join(directory,file)).text()).not.toMatch(/xyzuqqx|private@example|injected/);
    }
  } finally { db.close(); rmSync(directory,{recursive:true,force:true}); }
});
