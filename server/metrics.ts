import { Hono } from 'hono';
import { z } from 'zod';
import type { Database } from 'bun:sqlite';
import { browserEvents, channels, type Channel } from '../src/lib/journey-events';
import { localeCodes, type LocaleCode } from '../src/i18n/locales';
import { routeRegistry, type RouteKey } from '../src/i18n/routes';

type Event = typeof browserEvents[number] | 'request_accepted' | 'alert_confirmed' |
  'internal_search' | 'agent_product_requested' | 'agent_product_served' | 'agent_product_error';
export type Count = (event: Event, lang: LocaleCode | 'unknown', route: RouteKey | 'mcp' | 'answers' | 'unknown', channel?: Channel) => void;
export function createCounter(db: Database): Count {
  db.exec(`CREATE TABLE IF NOT EXISTS journey_metrics (
    day TEXT NOT NULL, event TEXT NOT NULL, lang TEXT NOT NULL, route TEXT NOT NULL, channel TEXT NOT NULL,
    count INTEGER NOT NULL, PRIMARY KEY(day,event,lang,route,channel)
  ) WITHOUT ROWID`);
  const increment = db.prepare(`INSERT INTO journey_metrics VALUES(date('now'),?,?,?,?,1)
    ON CONFLICT(day,event,lang,route,channel) DO UPDATE SET count=count+1`);
  return (event, lang, route, channel = 'unknown') => {
    try { increment.run(event, lang, route, channel); }
    catch { console.warn('Aggregate counter unavailable'); }
  };
}

export function isTestOrBot(headers: Headers) {
  return headers.get('x-resortpass-test') === '1' || headers.get('dnt') === '1' ||
    /bot|crawler|spider|headless|lighthouse|chatgpt-user|claude-user|perplexity-user/i.test(headers.get('user-agent') ?? '');
}

const payload = z.object({
  event: z.enum(browserEvents), lang: z.enum(localeCodes), channel: z.enum(channels),
  route: z.enum((Object.keys(routeRegistry) as RouteKey[]).filter(key => routeRegistry[key].indexable)),
}).strict();
export function metricsApp(origin: string, count: Count) {
  return new Hono().post('/', async c => {
    if (c.req.header('origin') !== new URL(origin).origin) return c.body(null, 403);
    const input = payload.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return c.body(null, 400);
    const { event, lang, route, channel } = input.data;
    if (!isTestOrBot(c.req.raw.headers)) count(event,lang,route,channel);
    return c.body(null, 204);
  });
}
