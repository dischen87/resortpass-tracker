/**
 * bun scripts/verify-http.mjs --local       Read the built dist + exercise the actual Hono answers routes in memory.
 * bun scripts/verify-http.mjs --live        GET requests only, no real tokens, no JavaScript, no mutation.
 * Reports under data/editorial. A mismatch sets a nonzero exit code. No browsing data is stored.
 */
import { load } from 'cheerio';
import { localeCodes, getLocaleDefinition } from '../src/i18n/locales';
import { routeRegistry, guideRouteKeys, getRoutePath } from '../src/i18n/routes';
import { answersApp } from '../server/answers';
import { alertCaptions } from '../src/content/alert-video';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const arg = process.argv[2];
if (!['--local','--live'].includes(arg)) throw Error('Use --local or --live.');
const live = arg === '--live';
const mode = live ? 'live' : 'local';
const started = new Date().toISOString();
const origin = 'https://www.resortpass-europapark.ch';
const dist = join(import.meta.dir, '../dist');
const localApi = answersApp(origin);
const limit = 4;
const counts = {};
const failures = [];
const results = { started, mode, concurrency:limit, origin, counts, failures, pages: [], answers: [], probes: [], skipped: live ? [] : ['Caddy status and response headers', 'redirects and HTTP bot parity'] };
const inc = (key,n=1) => {counts[key] = (counts[key] ?? 0) + n};
const check = (condition, context, note) => {
  inc('assertions');
  if (!condition) failures.push({context,note});
};
const safe = async (context,fn) => {
  try { await fn() }
  catch(e) { failures.push({context, error:String(e.message || e).slice(0,250)}) }
};
async function pool(list, fn) {
  const pending = list.slice();
  await Promise.all(Array.from({length:limit}, async () => {
    while (pending.length) {
      const item = pending.shift();
      await safe(typeof item === 'string'? item : item.path || item.lang || 'run',()=>fn(item));
    }
  }));
}
const full = (path) => new URL(path,origin).href;
const compact = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[^\p{Letter}\p{Number}]+/gu,'');
const same = (a,b) => !!a && new URL(a).href === full(b);
const expected = new Map();
const docs = new Map();
const alternate = (route,lang) => getRoutePath(route,lang==='x-default'?'de':lang);
for(const [route, def] of Object.entries(routeRegistry)) {
  for(const lang of localeCodes) {
    const path = getRoutePath(route, lang);
    if (path) expected.set(path,{path,lang,route,index:def.indexable,guide:guideRouteKeys.includes(route)});
  }
}
async function get(path, headers={}) {
  const u = new URL(path,origin);
  if(u.origin !== origin || u.username || u.password) throw Error('Non-local HTTP path refused');
  const options={ headers: {'X-ResortPass-Test':'1', 'User-Agent':'ResortPassReleaseTest/1.0', ...headers}, redirect:'manual' };
  if(!live) {
    if(u.pathname.startsWith('/api/answers/')) return localApi.request(u.href.replace('/api/answers/','/'), options);
    const file=Bun.file(join(dist,decodeURI(u.pathname),u.pathname.endsWith('/')?'index.html':''));
    if(!await file.exists()) throw Error('Missing in dist');
    return new Response(file);
  }
  inc('httpRequests');
  return fetch(u,{...options,signal:AbortSignal.timeout(20000)});
}
function matchAlternates(entries,ref,context) {
  const found=new Map(entries);
  check(entries.length===18 && found.size===18,context,'Expected 17 hreflang variants and x-default');
  for(const lang of [...localeCodes,'x-default']){
    const path=alternate(ref.route,lang);
    check(same(found.get(lang),path),context,'Wrong hreflang '+lang);
    inc('hreflangTargets');
  }
}
const sitemapPaths = new Set();
async function sitemap() {
  const index=await get('/sitemap-index.xml');
  check(index.ok,'sitemap-index','HTTP '+index.status);
  const $=load(await index.text(),{xml:true});
  const lists=$('sitemap loc').map((i,e)=>$(e).text()).get();
  check(lists.length>0 && lists.length<=10,'sitemap-index','Invalid number of sitemaps');
  for(const loc of lists.slice(0,10)) {
    if(!/^https:\/\/www\.resortpass-europapark\.ch\/sitemap-\d+\.xml$/.test(loc)) throw Error('Unexpected sitemap child URL');
    const res=await get(loc);
    check(res.ok,loc,'HTTP '+res.status);
    const xml=load(await res.text(),{xml:true});
    for(const row of xml('url').toArray()) {
      const url=new URL(xml(row).children('loc').text());
      const path=decodeURI(url.pathname);
      const ref=expected.get(path);
      check(url.href===full(path) && ref?.index, path,'Non-canonical/unknown/private in sitemap');
      check(!sitemapPaths.has(path), path,'Duplicate sitemap row');
      sitemapPaths.add(path);
      if(!ref?.index) continue;
      const entries=xml(row).children('[hreflang]').toArray().map(el=>[xml(el).attr('hreflang'),xml(el).attr('href')]);
      matchAlternates(entries,ref, 'xml '+path);
      inc('sitemapUrls');
    }
  }
  for(const {path,index} of expected.values()) check(sitemapPaths.has(path) === index,path,'Sitemap membership');
}
const signature = (body) => createHash('sha256').update(body).digest('hex');
const tokenParam='?token=synthetic-audit-marker';
async function readPage(ref) {
  const {path,lang,index,guide,route}=ref;
  const locale=getLocaleDefinition(lang);
  const start=performance.now();
  const r=await get(path+(index?'':tokenParam),{Accept:'text/html,application/xhtml+xml'});
  const body=await r.text();
  const ms=Math.round(performance.now()-start);
  check(r.status===200,path,'HTTP '+r.status);
  if(live){
    check(r.headers.get('content-type')?.toLowerCase().includes('text/html'),path,'HTML MIME');
    check(r.headers.get('x-content-type-options')==='nosniff',path,'nosniff missing');
    if(index) check(!/noindex|none/i.test(r.headers.get('x-robots-tag')||''),path,'noindex HTTP header');
    else {
      check(/\bno-store\b/i.test(r.headers.get('cache-control')||''),path,'Expected no-store, got '+r.headers.get('cache-control'));
      check((r.headers.get('referrer-policy')||'').split(',').at(-1).trim()==='no-referrer',path,'Unexpected Referrer-Policy '+r.headers.get('referrer-policy'));
    }
  }
  const $=load(body);
  const canonical=$('link[rel=canonical]').attr('href');
  const robots=$('meta[name=robots]').attr('content') || '';
  const h1=$('h1').text().trim();
  const links=$('link[rel=alternate][hreflang]').toArray().map(e=>[$(e).attr('hreflang'),$(e).attr('href')]);
  const title=$('title').first().text().trim();
  check($('html').attr('lang')===locale.bcp47 && $('html').attr('dir')===locale.direction,path,'Locale/direction mismatch');
  check(!!title && $('meta[name=description]').attr('content')?.trim(),path,'Missing title/description');
  check($('h1').length===1 && h1,path,'H1 count/text');
  check($('link[rel=canonical]').length===1 && same(canonical,path),path,'Noncanonical or dirty canonical '+canonical);
  check(index?/^index,\s*follow/i.test(robots):/^noindex,\s*nofollow/i.test(robots),path,'Meta robots '+robots);
  if(index){
    matchAlternates(links,ref,'html '+path);
    inc('publicPages');
  } else {
    check(!links.length && !body.includes('synthetic-audit-marker'),path,'Private token or hreflang leaked');
    inc('privatePages');
  }
  const ids = new Set($('[id]').toArray().map(e=>$(e).attr('id')));
  const ld=$('script[type="application/ld+json"]').toArray().flatMap(el=>{const v=JSON.parse($(el).html());return v['@graph'] || [v]});
  const schema=type=>ld.find(x=>[x['@type']].flat().includes(type));
  const anchors = selector=>$(selector).toArray().map(el=>({url:new URL($(el).attr('href'),full(path)),label:$(el).text().trim()})).filter(a=>a.url.origin===origin);
  const all=anchors('a[href]');
  if(guide){
    const a = schema('Article')?.author;
    const wanted=full(getRoutePath('methodology',lang)+'#mathias-graf');
    check(a?.['@type']==='Person' && a?.url && same(a.url,wanted) && a?.['@id']===origin+'/#author' && a?.name==='Mathias Graf',path,'Article.author not stable person/profile');
    check(all.some(({url,label})=>url.href===wanted && label==='Mathias Graf'),path,'Unlinked byline');
    inc('guides');
  }
  if(route==='methodology') {
    check($('#mathias-graf #profile-name').text().includes('Mathias Graf'),path,'Personal anchor/name missing');
    const back=anchors('#mathias-graf a[href]').map(a=>a.url.href);
    for(const key of guideRouteKeys) {
      const target=full(getRoutePath(key,lang));
      check(back.includes(target),path,'Missing backlink '+target);
      inc('backlinks');
    }
    inc('profiles');
  }
  if(route==='home') {
    const movie=schema('VideoObject');
    check(movie?.duration==='PT12S' && movie?.inLanguage===locale.bcp47 && movie?.contentUrl===full('/video/gold-'+locale.direction+'.mp4'),path,'VideoObject mismatch');
    check($('#alert-video video track').attr('srclang')===lang && $('#alert-video video track').attr('src')==='/video/'+lang+'.vtt',path,'Video language');
    inc('videoEmbeds');
  }
  $('script,style,template,svg').remove();
  const faq = new Map($('details[id^=faq-]').toArray().map(el=>[$(el).attr('id'),compact($(el).text())]));
  const main=compact($('main').text());
  const sourceNotes=compact($('#history-2026-11 p').slice(0,2).text());
  docs.set(path,{...ref,ids,faq,main,sourceNotes,all,hash:signature(body),schemaFaq:schema('FAQPage')?.mainEntity || []});
  results.pages.push({path,lang,route,status:r.status,ms,canonical,robots,title,h1,alternates:links.length,bytes:Buffer.byteLength(body),cache:r.headers.get('cache-control'),referrer:r.headers.get('referrer-policy')});
}
function internalLinks(){
  for(const [path,page] of docs)for(const {url} of page.all){
    const target=decodeURI(url.pathname);
    if(!expected.has(target) && (/^\/(api|video|images|_astro|fonts)\//.test(target)||/\.[a-z0-9]{2,6}$/i.test(target)))continue;
    check(docs.has(target),path,'No internal human target '+target);
    inc('internalLinks');
    if(url.hash){
      check(docs.get(target)?.ids.has(decodeURIComponent(url.hash.slice(1))),path,'Link anchor missing '+target+url.hash);
      inc('internalAnchors');
    }
  }
}
async function answers(lang) {
  const path='/api/answers/'+lang;
  const r=await get(path,{Accept:'application/json'});
  check(r.status===200,path,'HTTP '+r.status);
  check(r.headers.get('cache-control')?.includes('no-store') && r.headers.get('x-robots-tag')?.includes('noindex'),path,'Answer API privacy headers');
  const rows=await r.json();
  check(Array.isArray(rows) && rows.length>0,path,'Missing rows');
  const seen=new Set();
  for(const row of rows) {
    const ctx=lang+' '+row.route+' '+row.source_url;
    const route=getRoutePath(row.route,lang);
    check(row.locale===lang && row.answer && row.question && row.entity_id,ctx,'Missing content or wrong locale');
    seen.add(row.route);
    const source=docs.get(route);
    for(const field of ['source_url','human_url','action_url','author_profile_url','evidence_url']) {
      if(field==='author_profile_url' && !source?.guide)continue;
      const url=new URL(row[field]);
      if(field==='evidence_url' && url.origin!==origin) {
        check(url.protocol==='https:' && !url.username && !url.password,ctx,'Invalid external evidence URL');
        continue;
      }
      const target=decodeURI(url.pathname);
      const doc=docs.get(target);
      check(url.origin===origin && !url.username && !url.password && doc?.lang===lang && doc?.index,ctx,'Wrong language or nonpublic '+field+' '+target);
      if(field==='source_url'||field==='human_url')check(target===route && !url.search,ctx,'Wrong offer '+field);
      if(field==='author_profile_url')check(target===getRoutePath('methodology',lang) && url.hash==='#mathias-graf',ctx,'Wrong author');
      if(field==='action_url' && row.variant)check(url.searchParams.get('pass')===row.variant && url.hash==='#benachrichtigung',ctx,'Wrong variant');
      if(url.hash){
        check(doc?.ids.has(decodeURIComponent(url.hash.slice(1))),ctx,'Missing '+field+' anchor '+target+url.hash);
        inc('answerAnchors');
      }
      inc('answerLinks');
    }
    const hash=new URL(row.source_url).hash.slice(1);
    const t=hash.startsWith('faq-') ? source?.faq.get(hash) : source?.main;
    check(t?.includes(compact(row.question)),ctx,'Question not in visible HTML');
    check((row.route==='methodology'?source?.sourceNotes:t)?.includes(compact(row.answer)),ctx,'Answer not in visible HTML');
    if(hash.startsWith('faq-')){
      check(source?.schemaFaq.some(f=>compact(f.name)===compact(row.question) && compact(f.acceptedAnswer?.text)===compact(row.answer)),ctx,'FAQ JSON-LD mismatch');
      inc('guideFaqs');
    }
    inc('answerRows');
  }
  for(const route of [...guideRouteKeys,'home','waitTimes','crowdCalendar','openingHours','methodology'])check(seen.has(route),path,'Missing route '+route);
  results.answers.push({lang,rows:rows.length,routes:seen.size});
}
async function robotTests(){
  const res=await get('/robots.txt');
  const text=(await res.text()).replace(/#.*/g,'');
  check(res.ok && text.includes('Sitemap: '+origin+'/sitemap-index.xml'),'/robots.txt','Status/sitemap');
  const wildcard=text.split(/User-agent:\s*\*/i)[1]?.split(/User-agent:/i)[0] || '';
  const disallows=wildcard.split('\n').flatMap(line=>/^Disallow:\s*/i.test(line.trim())?[line.split(':').at(-1).trim()]:[]);
  const blocked=path=>disallows.some(rule=>new RegExp('^'+rule.replaceAll('*','.*')).test(path));
  for(const {path,index} of expected.values())check(blocked(path)!==index,path,'robots.txt disallow mismatch');
  check(blocked('/api/status'),'/robots.txt','API not excluded');
}
async function liveTests(){
  await pool([...localeCodes],async lang=>{
    const path='/video/'+lang+'.vtt';
    const r=await get(path);
    check(r.status===200 && (r.headers.get('content-type')||'').includes('text/vtt'),path,'VTT response status or MIME type');
    check((await r.text()).trim()===alertCaptions(lang).trim(),path,'Caption differs from transcript');
    inc('liveCaptionTracks');
  });
  for(const direction of ['ltr','rtl'])for(const ext of ['mp4','png']){
    const path='/video/gold-'+direction+'.'+ext;
    const r=await get(path);
    check(r.status===200 && (r.headers.get('content-type')||'').includes(ext==='mp4'?'video/mp4':'image/png'),path,'Movie or poster status/MIME');
    const expectedAsset=await Bun.file(join(dist,path)).arrayBuffer();
    check(signature(new Uint8Array(await r.arrayBuffer()))===signature(new Uint8Array(expectedAsset)),path,'Media differs from verified local file');
    inc('liveVideoAssets');
  }
  const redirects=[
    ['/sitemap.xml','/sitemap-index.xml'],['/wartezeiten','/wartezeiten/'],['/confirm'+tokenParam,'/confirm/'+tokenParam],
    ['/resortpass-preise?visits=8&adults=2','/resortpass-preise/?visits=8&adults=2'],
    ['/en/wartezeiten/','/en/wait-times/'],['/fr/wartezeiten/','/fr/temps-d-attente/'],['/it/wartezeiten/','/it/tempi-di-attesa/'],
    ['/en/impressum/','/en/legal-notice-and-privacy/'],['/fr/impressum/','/fr/mentions-legales-et-confidentialite/'],['/it/impressum/','/it/note-legali-e-privacy/'],
    ['/en/index.html','/en/'],['/fr/index.html?pass=gold','/fr/?pass=gold'],
  ];
  await pool(redirects,async ([path,dest])=>{
    const r=await get(path);
    const location=r.headers.get('location');
    check([301,308].includes(r.status) && location && full(location)===full(dest),path.split('?')[0],'Redirect status/target mismatch '+r.status);
    await r.body?.cancel();
    results.probes.push({path:path.split('?')[0],type:'redirect',status:r.status,exactTarget:!!location&&full(location)===full(dest)});
    inc('redirects');
  });
  for(const [path,status] of [['/resortpass-not-a-page-audit/definitely-missing/',404],['/api/answers/xx',400],['/api/answers/de?id=missing-audit',404],['/api/confirm',405]]){
    const r=await get(path);
    check(r.status===status,path,'Expected '+status+', got '+r.status);
    const html=await r.text();
    if(!path.startsWith('/api/'))check(/\bnoindex\b/i.test(html),path,'404 must be noindex');
    results.probes.push({path,status:r.status,type:'status'});
  }
  const agents=['Googlebot','bingbot','OAI-SearchBot','ChatGPT-User','Claude-SearchBot','Claude-User','PerplexityBot','Perplexity-User','GPTBot','ClaudeBot','UnknownReader'];
  const probes=[
    ...agents.map(agent=>({agent,path:'/'})),
    ...localeCodes.map((lang,i)=>({agent:agents[i%agents.length],path:getRoutePath('resortPassPrices',lang)})),
    ...['parkGuide','openingHours','methodology','waitTimes','crowdCalendar','visitPlanner'].map((key,i)=>({agent:agents[i],path:getRoutePath(key,'fr')})),
    {agent:'Mozilla/5.0',path:'/',ref:'https://chatgpt.com/'},
  ];
  await pool(probes,async ({agent,path,ref})=>{
    const start=performance.now();
    const r=await get(path,{'User-Agent':agent,Accept:'text/html',...(ref?{Referer:ref}:{})});
    const hash=signature(await r.text());
    let equal=hash===docs.get(path)?.hash;
    // The status timer can advance while this audit traverses the sitemap.
    if(!equal){
      const checkAgain=await get(path,{Accept:'text/html'});
      equal=checkAgain.status===200 && hash===signature(await checkAgain.text());
      inc('clockRechecks');
    }
    check(equal && r.status===200,agent+' '+path,'Browser vs simulated client HTML mismatch HTTP '+r.status);
    results.probes.push({agent,path,simulated:true,status:r.status,identicalHtml:equal,ms:Math.round(performance.now()-start)});
    inc('simulatedClients');
  });
}
await safe('sitemap',sitemap);
await safe('robots',robotTests);
await pool([...expected.values()],readPage);
await safe('links',internalLinks);
await pool([...localeCodes],answers);
if(live)await safe('HTTP probes',liveTests);
for(const [name,n] of Object.entries({guides:204,backlinks:204,profiles:17,publicPages:306,privatePages:51,sitemapUrls:306,videoEmbeds:17}))check(counts[name]===n,name,'Expected '+n+' inspected');
results.pages.sort((a,b)=>a.path.localeCompare(b.path));results.answers.sort((a,b)=>a.lang.localeCompare(b.lang));
results.finished=new Date().toISOString();
const file=join(import.meta.dir,'../data/editorial/audit-http-'+mode+'.json');
await Bun.write(file,JSON.stringify(results,null,2)+'\n');
console.log(JSON.stringify({mode,started,finished:results.finished,file,counts,failures:failures.length,examples:failures.slice(0,12)},null,2));
if(failures.length)process.exitCode=1;
