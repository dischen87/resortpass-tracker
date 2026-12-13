import { publicMcpPass, type McpOptions } from './mcp';
import { getRoutePath } from '../src/i18n/routes';
import { isTestOrBot, type Count } from './metrics';
import { Hono } from 'hono';
import { isLocaleCode } from '../src/i18n/locales';
import { findAnswers, getAnswers } from '../src/data/answers';
import { parseVisit, parseAlert } from '../src/lib/handoff';
import { parsePassSelection } from '../src/data/pass-comparison';
import { costFacts, estimateCost, parseCostSelection } from '../src/lib/cost-selection';
import { getPlanningPack } from '../src/content/planning';
import { journeyCopy } from '../src/i18n/journeys';

export function answersApp(siteUrl: string, count?: Count, readStatus?: McpOptions['readStatus']) {
  function observed(rows:ReturnType<typeof getAnswers>) {
    if (!readStatus || !rows.some(row=>row.variant)) return rows;
    try {
      const current = readStatus();
      const now = Date.now();
      return rows.map(row=>{
        if (!row.variant) return row;
        const pass = publicMcpPass(current[row.variant],now);
        return {...row, availability:pass.state, observed_at:pass.lastCheck, fresh:pass.fresh};
      });
    } catch {
      return rows; // Authored fallback is explicitly unknown.
    }
  }
  const origin = new URL(siteUrl).origin;
  const app = new Hono();
  app.use('*', async (c, next) => {
    c.header('Cache-Control', 'no-store');
    c.header('X-Robots-Tag', 'noindex, nofollow');
    await next();
  });
  app.get('/:lang', c => {
    const lang = c.req.param('lang');
    if (!isLocaleCode(lang)) return c.json({ error:'unsupported_locale' }, 400);
    const params = new URL(c.req.url).searchParams;
    const id = params.get('id');
    const all = getAnswers(lang,origin);
    const fallback = new URL(getRoutePath('parkGuide', lang)!,origin).href;
    if (params.getAll('id').length > 1 || id === '') return c.json({error:'invalid_id',human_url:fallback},400);
    if (id === null) return c.json(observed(all));
    const answer = all.find(item=> item.entity_id === id);
    if (!answer) return c.json({error:'unknown_id', human_url:fallback},404);
    const action = new URL(answer.action_url);
    const invalid: string[] = [];
    if (answer.variant && params.has('pass') && parseAlert(params) !== answer.variant) {
      invalid.push('pass');
      action.searchParams.delete('pass');
    } else if (id === 'visitPlanner') {
      const result = parseVisit(params);
      for (const [key,value] of Object.entries(result.selection)) action.searchParams.set(key, value);
      invalid.push(...result.invalid);
    } else if (id === 'costCalculator') {
      const { selection, restored, invalid, missing } = parseCostSelection(params);
      for (const key of restored) action.searchParams.set(key, String(selection[key]));
      const copy = getPlanningPack(lang);
      const problem = invalid.length || missing.length;
      const pricing = !problem && restored.length ? estimateCost(selection) : null;
      const references = [
        ...costFacts[selection.days === 1 ? 'one' : 'two'],
        ...(selection.rulantica === 'none' ? [] : costFacts[selection.rulantica]),
        ...(selection.parking ? [costFacts.parking] : []),
      ];
      return c.json({
        ...answer, action_url: action.href, pricing, availability: 'unknown', live_price: null, observed_at: null,
        selection: Object.fromEntries(restored.map(key => [key, selection[key]])),
        ...(pricing ? { assumptions: selection } : {}),
        invalid, missing, disclaimer: copy.costCalculator.variableNote + ' ' + copy.costCalculator.assumptionNote,
        evidence_urls: [...new Set(references.map(fact => fact.sourceUrl))],
        ...(problem ? { message: copy.resortPassTool.invalid } :
          !pricing ? { message: restored.length ? copy.common.verifyBeforeVisit : copy.costCalculator.intro } : {}),
      }, problem ? 422 : 200);
    } else if (id === 'resortPassPrices') {
      const result = parsePassSelection(params);
      for (const key of result.restored) action.searchParams.set(key, String(result.selection[key]));
      invalid.push(...result.invalid);
    } else if (id === 'home') {
      const pass = parseAlert(params);
      if (pass) action.searchParams.set('pass',pass);
      if (pass === null) invalid.push('pass');
    }
    return c.json({...observed([answer])[0], action_url:action.href, ...(invalid.length ? {invalid, message:journeyCopy(lang).invalid} : {})},invalid.length ? 422 : 200);
  });
  // Do not put free-text queries in server access logs or return the original query.
  app.post('/:lang/search', async c => {
    const lang = c.req.param('lang');
    if (!isLocaleCode(lang)) return c.json({error:'unsupported_locale'},400);
    const body = await c.req.json().catch(() => null);
    if (typeof body?.query !== 'string' || body.query.trim().length < 2 || body.query.length > 200)
      return c.json({error:'invalid_query'},400);
    const results = findAnswers(lang,body.query,origin).slice(0,5);
    // Count the first published topic returned, not a query, click or inferred intent.
    if (c.req.header('origin') === origin && !isTestOrBot(c.req.raw.headers)) {
      count?.('internal_search',lang,results[0]?.route ?? 'unknown');
    }
    return c.json(observed(results));
  });
  return app;
}
