import { expect, test } from 'bun:test';
import { Database } from 'bun:sqlite';
import { createCounter, metricsApp } from './metrics';
import { referralChannel } from '../src/lib/journey-events';

const origin = 'https://tracker.invalid';

test('only exact known domains identify an AI referral and an explicit campaign wins', () => {
  expect(referralChannel('', 'https://chatgpt.com/share/example')).toBe('chatgpt.com');
  expect(referralChannel('', 'https://chat.openai.com/')).toBe('chat.openai.com');
  expect(referralChannel('?utm_source=chatgpt.com', '')).toBe('chatgpt.com');
  expect(referralChannel('?utm_source=partner', 'https://chatgpt.com/')).toBe('unknown');
  expect(referralChannel('?utm_source=chatgpt.com&utm_source=partner', '')).toBe('unknown');
  for (const referrer of ['', 'not a URL', 'http://chatgpt.com/', 'https://chatgpt.com.example.org/',
    'https://evilchatgpt.com/', 'https://chatgpt.com@another.invalid/']) {
    expect(referralChannel('', referrer)).toBe('unknown');
  }
});

test('event endpoint accepts only same-origin, enumerated aggregates and excludes test and bot traffic', async () => {
  const db = new Database(':memory:');
  try {
    const app = metricsApp(origin, createCounter(db));
    const view = {event:'product_viewed', lang:'fr', route:'resortPassPrices', channel:'chatgpt.com'};
    const post = (payload: unknown, headers: Record<string,string> = {}) => app.request('/', {
      method:'POST',
      headers: {'content-type':'application/json', origin, ...headers},
      body: typeof payload === 'string' ? payload : JSON.stringify(payload),
    });
    expect((await app.request('/')).status).toBe(404);
    expect((await post(view, {origin:''})).status).toBe(403);
    expect((await post(view, {origin:origin+'.example.org'})).status).toBe(403);
    for (const patch of [
      {event:'alert_confirmed'}, {event:'request_accepted'}, {event:'agent_product_served'},
      {lang:'zz'}, {route:'confirm'}, {route:'unsubscribe'}, {route:'communityNew'},
      {channel:'https://chatgpt.com/?private=test'}, {query:'private'}, {email:'test@example.test'},
      {token:'private'}, {test:true}, {route:'/resortpass-preise/?adults=2'},
    ]) expect((await post({...view,...patch})).status).toBe(400);
    expect((await post('{malformed')).status).toBe(400);
    for (const agent of ['Googlebot','ChatGPT-User','Claude-User','Perplexity-User','HeadlessChrome','crawler']) {
      expect((await post(view,{'user-agent':agent})).status).toBe(204);
    }
    expect((await post(view,{'x-resortpass-test':'1'})).status).toBe(204);
    expect(db.query('SELECT * FROM journey_metrics').all()).toHaveLength(0);
    for (let n=0;n<2;n++) expect((await post(view)).status).toBe(204);
    expect(db.query('SELECT event,lang,route,channel,count FROM journey_metrics').all()).toEqual([{...view,count:2}]);
    expect(db.query<{name:string},[]>('PRAGMA table_info(journey_metrics)').all().map(r=>r.name)).toEqual(
      ['day','event','lang','route','channel','count'],
    );
  } finally {
    db.close();
  }
});

// The application starts timers and initializes its database at import time.
// Isolate the module graph and all mocks from the remainder of the test suite.
// Exercise production Hono handlers, SQLite and mail rendering without starting
// a listener, connecting to SMTP, reading .env or starting provider polling.
async function runApiTest(scenario:string) {
  const child = Bun.spawn([process.execPath,'--no-env-file','--eval',`
    import assert from 'node:assert/strict';
    import { mock } from 'bun:test';
    const outbox=[];
    const origin=process.env.SITE_URL;
    globalThis.fetch = () => { throw new Error('External requests are disabled'); };
    mock.module('nodemailer', () => ({
      default: { createTransport: () => ({sendMail: async mail => {outbox.push(mail);}}) },
    }));
    mock.module('./wait-times.ts', () => ({
      startWaitTimesPoller:()=>{},getWaitTimes:()=>{},getWaitTimesCacheHealth:()=>{},
    }));
    mock.module('./crowd-calendar.ts', () => ({
      startCrowdCalendarPoller:()=>{},getCrowdCalendar:()=>{},getCrowdCalendarCacheHealth:()=>{},
    }));
    const {default:app}=await import('./index.ts');
    const {getDb}=await import('./db.ts');
    const {supportedLanguages}=await import('./locales.ts');
    const {getApiCopy}=await import('./api-copy.ts');
    const db=getDb();
    const request=(path, body, headers={})=>app.fetch(new Request(origin+'/api/'+path,{
      method:body===undefined?'GET':'POST',
      headers:{origin,'content-type':'application/json',...headers},
      ...(body===undefined?{}:{body:JSON.stringify(body)}),
    }));
    const total=event=>db.query('SELECT coalesce(sum(count),0) AS n FROM journey_metrics WHERE event=?').get(event).n;
    const subscriber=email=>db.query('SELECT lang,notify_silver,notify_gold,confirmed,confirm_token FROM subscribers WHERE email=?').get(email);
    try {
      ${scenario}
      db.close();
      process.exit(0);
    } catch(err) { console.error(err); process.exit(1); }
  `], {
    cwd:import.meta.dir, env:{SITE_URL:origin,DB_PATH:':memory:',API_PORT:'0',SMTP_HOST:'smtp.invalid',SMTP_PORT:'1'},
    stdout:'ignore', stderr:'pipe',
  });
  const [exitCode,stderr] = await Promise.all([child.exited,new Response(child.stderr).text()]);
  if (exitCode) throw new Error(stderr || 'Isolated API test failed');
  expect(exitCode).toBe(0);
}

test('pending alert, scanner GET, explicit confirmation and retry count one backend outcome per locale', async () => {
  await runApiTest(`
    assert.equal(supportedLanguages.length,17);
    for(const [i,lang] of supportedLanguages.entries()) {
      const email='tracker-'+lang+'@example.test';
      const headers={'x-forwarded-for':'192.0.2.'+(i+1)};
      const body={lang,email,notify_gold:true,notify_silver:false,channel:'chatgpt.com'};
      const pending=await request('subscribe',body,headers);
      assert.equal(pending.status,200);
      assert.equal(pending.headers.get('cache-control'),'no-store');
      assert.deepEqual(await pending.json(),{success:true,message:getApiCopy(lang).subscribed});
      const token=subscriber(email).confirm_token;
      assert.match(token,/^[a-f0-9]{64}$/);
      assert.equal(outbox.length,i+1);
      const link=origin+(lang==='de'?'':'/'+lang)+'/confirm/?token='+token;
      assert.equal(outbox[i].to,email);
      assert.ok(outbox[i].html.includes(link));
      assert.ok(outbox[i].text.includes(link));
      assert.equal(total('request_accepted'),i+1);
      assert.equal(total('alert_confirmed'),i);
      const scanner=await request('confirm?token='+token,undefined,{'user-agent':'Googlebot'});
      assert.equal(scanner.status,405);
      assert.equal(scanner.headers.get('allow'),'POST');
      assert.equal(scanner.headers.get('cache-control'),'no-store');
      assert.equal((await request('confirm',{lang,token:'invalid'})).status,400);
      assert.equal(subscriber(email).confirmed,0);
      assert.equal(subscriber(email).confirm_token,token);
      const confirmed=await request('confirm',{lang,token});
      assert.equal(confirmed.status,200);
      assert.equal(confirmed.headers.get('cache-control'),'no-store');
      assert.deepEqual(await confirmed.json(),{success:true,message:getApiCopy(lang).confirmed});
      assert.equal((await request('confirm',{lang,token})).status,400);
      assert.equal((await request('subscribe',{...body,notify_gold:false,notify_silver:true},headers)).status,200);
      assert.deepEqual(subscriber(email),{lang,notify_silver:0,notify_gold:1,confirmed:1,confirm_token:null});
      assert.equal(outbox.length,i+1);
      assert.equal(total('request_accepted'),i+1);
      assert.equal(total('alert_confirmed'),i+1);
      assert.equal(db.query("SELECT channel FROM journey_metrics WHERE event='request_accepted' AND lang=?").get(lang).channel,'chatgpt.com');
      assert.equal(db.query("SELECT channel FROM journey_metrics WHERE event='alert_confirmed' AND lang=?").get(lang).channel,'unknown');
    }
    assert.equal((await (await request('subscriber-count')).json()).count,17);
    assert.equal(db.query('SELECT count(*) AS n FROM journey_metrics').get().n,34);
  `);
}, 20_000);

test('malformed pass flags cannot create a pending request or send a confirmation', async () => {
  await runApiTest(`
    const email='invalid@example.test';
    const variants=[[false,false],['false',true],[false,'true'],[0,1],[null,true],[true,{}],[[],false]];
    for(const [i,[notify_silver,notify_gold]] of variants.entries()) {
      const response=await request('subscribe',{lang:'de',email,notify_silver,notify_gold},{'x-forwarded-for':'192.0.2.'+(i+1)});
      assert.equal(response.status,400);
    }
    assert.equal(subscriber(email),null);
    assert.equal(outbox.length,0);
    assert.equal(total('request_accepted'),0);
  `);
}, 20_000);

test('bot and test submissions never increment human goals; API responses use their own counters', async () => {
  await runApiTest(`
    for(const [i,headers] of [{'user-agent':'ChatGPT-User'},{'x-resortpass-test':'1'}].entries()) {
      const email='preview-'+i+'@example.test';
      const pending=await request('subscribe',{lang:'de',email,notify_silver:true,notify_gold:false},headers);
      assert.equal(pending.status,200);
      const token=subscriber(email).confirm_token;
      assert.equal((await request('confirm',{lang:'de',token},headers)).status,200);
    }
    assert.equal(total('request_accepted'),0);
    assert.equal(total('alert_confirmed'),0);
    assert.equal((await request('answers/de?id=home')).status,200);
    assert.equal((await request('answers/de?id=invalid')).status,404);
    await request('answers/de?id=home',undefined,{'x-resortpass-test':'1'});
    assert.equal(total('agent_product_requested'),2);
    assert.equal(total('agent_product_served'),1);
    assert.equal(total('agent_product_error'),1);
    assert.equal(total('alert_confirmed'),0);
  `);
}, 20_000);
