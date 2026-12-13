import { passTarget } from '../src/data/pass-target';
import { Hono } from 'hono';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import * as z from 'zod/v4';
import { getPlanningPack } from '../src/content/planning';
import { guideSourceUrls } from '../src/data/guide-sources';
import { actionPath, findAnswers } from '../src/data/answers';
import { authorProfile } from '../src/data/entity-graph';
import { comparePasses, passFacts, passRates, type PassSelection } from '../src/data/pass-comparison';
import { parseVisit, rustToday } from '../src/lib/handoff';
import { checkedAtFor, EDITORIAL_CHECKED_AT } from '../src/data/review-dates';
import { normalizeCheckTimestamp } from '../src/data/status-format';
import { localeCodes, type LocaleCode } from '../src/i18n/locales';
import { getRoutePath, guideRouteKeys, type GuideRouteKey } from '../src/i18n/routes';
import { getAllDayRange, getRecommendedVisitDays } from '../src/lib/visit-calendar';

type ObservedPass = { available: boolean; lastCheck: string } | null;
export interface McpOptions {
  siteUrl: string;
  /** Only the two public checker observations; never subscriber or provider records. */
  readStatus: () => { silver: ObservedPass; gold: ObservedPass };
  now?: () => number;
}

const language = z.enum(localeCodes).default('de').describe('Language of the editorial content and site links.');
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

const observationFields = {
  lastCheck: z.iso.datetime().nullable(),
  ageMinutes: z.number().int().nonnegative().nullable(),
};
const passOutput = z.discriminatedUnion('state', [
  z.object({ ...observationFields, state: z.literal('available'), available: z.literal(true), fresh: z.literal(true) }).strict(),
  z.object({ ...observationFields, state: z.literal('sold_out'), available: z.literal(false), fresh: z.literal(true) }).strict(),
  z.object({ ...observationFields, state: z.literal('unknown'), available: z.null(), fresh: z.literal(false) }).strict(),
]);
const links = { source_url:z.url(), human_url:z.url(), action_url:z.url() };
const prices = z.object({tickets:z.number().nullable(),silver:z.number().nullable(),gold:z.number().nullable()}).strict();
const compareInputs = {
  visits:z.number().int().min(1).max(30), adults:z.number().int().min(1).max(10),
  rulantica:z.number().int().min(0).max(10), scenario:z.enum(['low','high']),
  silverDays:z.enum(['yes','no','unknown']).default('unknown'),
};
const guideOutput = z.object({
  topic: z.enum(guideRouteKeys), title: z.string().min(1), description: z.string().min(1), excerpt: z.string().min(1),
  ...links, entity_id:z.enum(guideRouteKeys), author_profile_url:z.url(), author:z.string(), role:z.string(),
  url: z.url(), editorialCheckedAt: z.iso.date(), sourceUrl: z.url(),
}).strict();

/** Success contracts; MCP isError responses intentionally have text and no structuredContent. */
const outputSchemas = {
  compare_passes: z.object({
    ...links, language:z.enum(localeCodes), selection:z.object(compareInputs).strict(),
    evidence_urls:z.array(z.url()), verified_at:z.iso.date(), disclaimer:z.string(), required_inputs:z.array(z.string()),
    silver:passOutput, gold:passOutput,
    pricing:z.object({
      currency:z.literal('EUR'), priceType:z.literal('estimate'), total:z.null(), totals:prices,
      thresholds:prices.omit({tickets:true}), difference:z.number().nullable(), lowest:z.array(z.enum(['tickets','silver','gold'])),
    }).strict(),
  }).strict(),
  get_status: z.object({
    ...links, language:z.enum(localeCodes),
    silver: passOutput, gold: passOutput, generatedAt: z.iso.datetime(), url: z.url(),
    source: z.string().min(1), officialShopUrl: z.url(), disclaimer: z.string().min(1),
  }).strict(),
  find_guide: z.object({
    language: z.enum(localeCodes), guides: z.array(guideOutput).max(3),
    availableTopics: z.array(z.enum(guideRouteKeys)).length(guideRouteKeys.length).optional(),
    disclaimer: z.string().min(1),
  }).strict(),
  plan_visit: z.object({
    ...links,
    language: z.enum(localeCodes), requestedDays: z.number().int().min(1).max(3),
    recommendedDays: z.number().int().min(1).max(3), includesRulantica: z.boolean(),
    dates: z.object({ start: z.iso.date(), endExclusive: z.iso.date() }).strict().optional(),
    route: z.array(z.object({ dayPart: z.string().min(1), text: z.string().min(1) }).strict()).length(4),
    notes: z.array(z.string().min(1)).min(1).max(4), disclaimer: z.string().min(1),
    editorialCheckedAt: z.iso.date(), assumptions: z.string().min(1), url: z.url(), calendar: z.string().min(1),
  }).strict(),
};

function result(payload: Record<string, unknown>) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(payload) }], structuredContent: payload };
}

/** Whitelist the response and retain unknown for missing, invalid, old or future observations. */
export function publicMcpPass(value: ObservedPass, now: number) {
  const lastCheck = normalizeCheckTimestamp(value?.lastCheck);
  const ageMs = lastCheck ? now - Date.parse(lastCheck) : null;
  const fresh = ageMs !== null && ageMs >= -60_000 && ageMs <= 45 * 60_000 && typeof value?.available === 'boolean';
  return {
    state: (fresh ? (value!.available ? 'available' : 'sold_out') : 'unknown') as 'available'|'sold_out'|'unknown',
    available: fresh ? value!.available : null,
    lastCheck,
    ageMinutes: ageMs === null ? null : Math.max(0, Math.round(ageMs / 60_000)),
    fresh,
  };
}

export function createResortPassMcpServer(options: McpOptions) {
  const siteUrl = new URL(options.siteUrl).origin;
  const url = (key: GuideRouteKey | 'home', lang: LocaleCode) => new URL(getRoutePath(key, lang)!, siteUrl).href;
  const server = new McpServer({ name: 'resortpass-tracker', version: '1.1.0' });

  server.registerTool('get_status', {
    title: 'ResortPass availability',
    description: 'Read the tracker’s own current ResortPass Silver/Gold sale observations, check times and freshness. Use for whether a pass is on sale. Unknown or stale is not sold out. Return human_url for sale status and action_url for an alert. Supply pass only if known. No reservations, subscriptions or purchases are made.',
    inputSchema: z.object({ language, pass:z.enum(['silver','gold']).optional() }).strict(), outputSchema: outputSchemas.get_status, annotations,
  }, async ({ language: lang, pass }) => {
    try {
      const status = options.readStatus();
      const now = (options.now ?? Date.now)();
      return result({
        language: lang, source_url:url('home',lang) + '#status',
        human_url:url('home',lang) + (pass ? '#card-' + pass : '#status'),
        action_url:url('home',lang) + (pass ? '?pass=' + pass : '') + '#benachrichtigung',
        silver: publicMcpPass(status.silver, now), gold: publicMcpPass(status.gold, now),
        generatedAt: new Date(now).toISOString(), url: url('home', lang),
        source: 'ResortPass Tracker: own ticket-shop observations, maximum age 45 minutes.',
        officialShopUrl: pass ? passTarget(lang,pass).shopUrl : 'https://tickets.mackinternational.de/de/resortpass/uebersicht',
        disclaimer: 'An observation is not a booking or guarantee. Verify the official shop before purchase.',
      });
    } catch {
      return { isError: true, content: [{ type: 'text' as const, text: 'The tracker status is temporarily unavailable. Check the official ticket shop; do not infer availability.' }] };
    }
  });

  server.registerTool('find_guide', {
    title: 'Find an editorial planning guide',
    description: 'Find the tracker’s own sourced editorial guide by topic ID or words from a localized title. For prices, families, restaurants, stays, Rulantica or ResortPass rules. Cite source_url and link action_url for action intent. Returns dated editorial excerpts, canonical links and official sources. For current sale status use get_status. No provider live data or private accounts.',
    inputSchema: z.object({
      language,
      topic: z.enum(guideRouteKeys).optional(),
      query: z.string().trim().min(2).max(200).optional().describe('Words from the desired guide title, in the requested language.'),
    }).strict().refine((value) => value.topic || value.query, { message: 'Choose a topic or search query.' }),
    outputSchema: outputSchemas.find_guide, annotations,
  }, async ({ language: lang, topic, query }) => {
    const pack = getPlanningPack(lang);
    const author = authorProfile(lang,siteUrl);
    const matches = topic ? [topic] : [...new Set(findAnswers(lang, query || '', siteUrl)
      .flatMap(item=>guideRouteKeys.filter(key=>key === item.route)))].slice(0,3);
    return result({
      language: lang,
      guides: matches.map(key => ({
        topic:key, entity_id:key, title:pack.pages[key].title, description:pack.pages[key].description, excerpt:pack.pages[key].answer,
        url:url(key,lang), editorialCheckedAt:checkedAtFor(key), sourceUrl:guideSourceUrls[key],
        source_url:url(key,lang), human_url:url(key,lang), action_url:new URL(actionPath(key,lang),siteUrl).href,
        author_profile_url:author.url, author:author.name, role:author.jobTitle,
      })),
      ...(matches.length === 0 ? { availableTopics: [...guideRouteKeys] } : {}),
      disclaimer: 'Editorial excerpts carry their own review date. They are not current live status. Use get_status for availability and verify official conditions before booking.',
    });
  });

  server.registerTool('compare_passes', {
    title:'Compare ResortPass and separate day tickets',
    description:'For adults age 12–59, compare independent visits in a single pass year. Ask for visits, adults, Rulantica days and low/high price assumption. Silver requires confirmed eligible days. Cite source_url and give action_url for the editable calculator. Never claim a live total or a booking.',
    inputSchema:z.object({language, ...compareInputs}).strict(), outputSchema:outputSchemas.compare_passes, annotations,
  }, async ({language:lang,...selection}) => {
    const now = (options.now ?? Date.now)();
    let status;
    try { status = options.readStatus(); } catch { status = {silver:null,gold:null}; }
    const silver = publicMcpPass(status.silver,now);
    const gold = publicMcpPass(status.gold,now);
    const source = url('resortPassPrices',lang);
    const action = new URL(actionPath('resortPassPrices',lang),siteUrl);
    for (const [key,value] of Object.entries(selection)) action.searchParams.set(key,String(value));
    const pricing = comparePasses(selection as PassSelection,{silver:silver.state,gold:gold.state},passRates(selection.scenario,rustToday(new Date(now))));
    return result({
      language:lang, selection, silver, gold, pricing, verified_at:checkedAtFor('resortPassPrices'),
      evidence_urls:[...new Set(Object.values(passFacts).map(f=>f.sourceUrl))],
      required_inputs:selection.silverDays === 'unknown' ? ['silverDays'] : [],
      disclaimer:getPlanningPack(lang).resortPassTool.estimateDisclaimer,
      source_url:source, human_url:source, action_url:action.href,
    });
  });

  server.registerTool('plan_visit', {
    title: 'Create a personal visit outline',
    description: 'Give action_url to open the selected plan, source_url for attribution. Create the same deterministic editorial outline as the website’s visit planner, from personal preferences. Crowd level is supplied by the user, not a forecast. Optional dates are personal planning dates. Does not check opening hours, ticket availability, live queues or reservations, create bookings, or write to a calendar.',
    inputSchema: z.object({
      language,
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe('Optional personal start date, YYYY-MM-DD. Opening days are not checked.'),
      days: z.number().int().min(1).max(3).default(2),
      group: z.enum(['balanced', 'family', 'thrill', 'shows']).default('balanced'),
      arrival: z.enum(['opening', 'early', 'late']).default('opening'),
      crowd: z.enum(['low', 'medium', 'high']).default('medium').describe('User-selected planning assumption, never fetched from a provider.'),
      includesRulantica: z.boolean().default(false),
    }).strict(), outputSchema: outputSchemas.plan_visit, annotations,
  }, async ({ language: lang, date, days, group, arrival, crowd, includesRulantica }) => {
    const copy = getPlanningPack(lang).visitPlanner;
    const recommendedDays = getRecommendedVisitDays(days, crowd, arrival, includesRulantica);
    let range;
    try { range = date ? getAllDayRange(date, recommendedDays) : undefined; }
    catch { return { isError: true, content: [{ type: 'text' as const, text: 'Use a valid calendar start date; the recommended end date must fit within year 9999.' }] }; }
    const action = new URL(actionPath('visitPlanner',lang),siteUrl);
    const params = new URLSearchParams({days:String(days),group,arrival,crowd,rulantica:includesRulantica?'1':'0'});
    if (date) params.set('visit-date',date);
    const parsed = parseVisit(params,rustToday(new Date((options.now ?? Date.now)())));
    if (parsed.invalid.length) return {isError:true,content:[{type:'text' as const,text: getPlanningPack(lang).visitPlanner.dateLabel + ' · ' + action.href}]};
    action.search = params.toString();
    const labels = [copy.morning, copy.midday, copy.afternoon, copy.evening];
    const notes = [arrival === 'late' ? copy.notes.late : copy.notes.early];
    if (crowd === 'high') notes.push(copy.notes.busy);
    if (includesRulantica) notes.push(copy.notes.rulantica);
    if (group !== 'balanced') notes.push(copy.notes[group]);
    return result({
      source_url:url('visitPlanner',lang), human_url:url('visitPlanner',lang), action_url:action.href,
      language: lang, requestedDays: days, recommendedDays, includesRulantica,
      ...(range ? { dates: { start: date, endExclusive: range.end.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3') } } : {}),
      route: copy.routes[group].map((text, index) => ({ dayPart: labels[index], text })),
      notes, disclaimer: copy.disclaimer, editorialCheckedAt: EDITORIAL_CHECKED_AT,
      assumptions: 'Crowd and arrival are user preferences. No live data, opening-day verification or bookings.',
      url: `${url('visitPlanner', lang)}#visit-planner`,
      calendar: 'Use the website’s local .ics export to save a tentative plan. No calendar account is accessed by this tool.',
    });
  });
  return server;
}

/** Stateless request/response transport: no sessions, event subscriptions or long-lived streams. */
export function createResortPassMcpApp(options: McpOptions) {
  const app = new Hono();
  const siteUrl = new URL(options.siteUrl);
  app.use('*', async (c, next) => {
    c.header('Cache-Control', 'no-store');
    c.header('X-Robots-Tag', 'noindex, nofollow');
    const host = c.req.header('host') || new URL(c.req.url).host;
    const origin = c.req.header('origin');
    if (host.toLowerCase() !== siteUrl.host.toLowerCase() ||
      (origin && ![siteUrl.origin, 'https://chatgpt.com', 'https://chat.openai.com'].includes(origin))) {
      return c.json({ error: 'Invalid MCP host or origin.' }, 403);
    }
    if (origin) {
      c.header('Access-Control-Allow-Origin', origin);
      c.header('Vary', 'Origin');
    }
    await next();
  });
  app.options('/', (c) => {
    c.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
    c.header('Access-Control-Allow-Headers', 'Content-Type, MCP-Protocol-Version');
    return c.body(null, 204);
  });
  app.post('/', async (c) => {
    const server = createResortPassMcpServer(options);
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined, enableJsonResponse: true, maxRequestBodySize: 8 * 1024,
    });
    try {
      await server.connect(transport);
      return await transport.handleRequest(c.req.raw);
    } finally { await server.close(); }
  });
  app.all('/', (c) => { c.header('Allow', 'POST, OPTIONS'); return c.json({ error: 'This read-only MCP endpoint uses POST requests; event streams and sessions are not offered.' }, 405); });
  return app;
}
