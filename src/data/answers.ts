import { passTarget } from './pass-target';
import { trackerEvidence, trackerSample } from './tracker-evidence';
import { passFacts } from './pass-comparison';
import type { LocaleCode } from '../i18n/locales';
import { getRoutePath, guideRouteKeys, type RouteKey } from '../i18n/routes';
import { getFilledTranslation } from '../i18n/translations';
import { getStatusContextCopy } from '../i18n/status-copy';
import { getPlanningPack } from '../content/planning';
import { openingHoursPacks, hoursCheckedAt, officialHoursUrls } from '../content/opening-hours';
import { guideSourceUrls } from './guide-sources';
import { authorProfile, SITE_URL } from './entity-graph';
import { checkedAtFor, lastModifiedFor } from './review-dates';

export function actionPath(route: RouteKey, lang: LocaleCode) {
  const page = getRoutePath(route, lang)!;
  switch (route) {
    case 'visitPlanner': return page + '#visit-planner';
    case 'resortPassPrices': return page + '#pass-calculator';
    case 'methodology': return getRoutePath('home',lang)! + '#history';
    case 'costCalculator': return page + '#cost-calculator';
    case 'home': return page + '#benachrichtigung';
    case 'parkGuide': return getRoutePath('visitPlanner',lang)! + '#visit-planner';
    case 'resortPassGuide': return getRoutePath('resortPassCompare',lang)! + '#tool';
    case 'openingHours': return page + '#hours-upcoming';
    case 'crowdCalendar': case 'waitTimes': return page;
    default: return page + '#tool';
  }
}

/** Only authored, public copy. No subscriber, licensed feed, query or status snapshot. */
export function getAnswers(locale: LocaleCode, origin = SITE_URL) {
  const t = (key:string) => getFilledTranslation(locale, key);
  const pack = getPlanningPack(locale);
  const url = (path:string) => new URL(path, origin).href;
  const make = (route: RouteKey, title: string, question: string, answer: string, evidence_url: string, fragment = '', variant?: 'silver'|'gold') => {
    const home = getRoutePath(route, locale)!;
    const guide = guideRouteKeys.some(key => key === route);
    return {
      entity_id: variant ? 'resortpass-' + variant : route, route, locale, title, question, answer,
      topic: route.startsWith('resortPass') || route === 'home' ? 'resortpass' : route,
      variant: variant ?? null, modified_at: lastModifiedFor(route), verified_at: guide ? checkedAtFor(route) : route === 'openingHours' ? hoursCheckedAt : null,
      author_profile_url: guide ? authorProfile(locale, origin).url : null,
      author: guide ? authorProfile(locale, origin) : null,
      evidence_url, source_url: url(home + fragment),
      human_url: url(home + (variant ? '#card-' + variant : '')),
      action_url: url(variant ? home + '?pass=' + variant + '#benachrichtigung' : actionPath(route, locale)),
    };
  };
  const entries = guideRouteKeys.flatMap(route => {
    const page = pack.pages[route];
    return [
      make(route, page.title, page.heading, page.answer, guideSourceUrls[route]),
      ...page.faqs.map((item, i) => make(route, page.title, item.question, item.answer, guideSourceUrls[route], '#faq-' + (i+1))),
    ];
  });
  const method = url(getRoutePath('methodology', locale)!);
  const evidence = trackerEvidence(locale);
  entries.push({...make('methodology',evidence.question,evidence.question,evidence.answer,method+'#history-2026-11','#history-2026-11'),verified_at:trackerSample.checkedAt});
  entries.push(make('home', t('meta.title'), t('info.tip_title'), getStatusContextCopy(locale).saleTiming, method, '#info'));
  for (const variant of ['silver','gold'] as const) {
    entries.push(make('home', t('info.' + variant + '_title'), t('info.what_title'), t('info.' + variant + '_desc'), passTarget(locale,variant).detailsUrl, '#info', variant));
  }
  for (const [key, items] of [
    ['wait', ['current','popular','closed','update','official','best_time','app']],
    ['crowd', ['source','accuracy','best','scale']],
  ] as const) {
    for (const item of items) entries.push(make(
      key === 'wait' ? 'waitTimes' : 'crowdCalendar', t(key + '.meta_title'),
      t(key + '.faq_' + item + '_q'), t(key + '.faq_' + item + '_a'), 'https://parkqueuetimes.com/', '#' + key + '-faq-title',
    ));
  }
  const hours = openingHoursPacks[locale];
  if (hours) for (const item of hours.faq) entries.push(make('openingHours', hours.metaTitle, item.question, item.answer, officialHoursUrls[locale] ?? officialHoursUrls.en!, '#hours-faq'));
  return entries.map(entry => {
    const variant = entry.variant;
    if (!variant) return entry;
    const facts = variant === 'silver' ? [passFacts.silverAdult, passFacts.silverReduced] : [passFacts.goldAdult,passFacts.goldReduced];
    return {
      ...entry, verified_at:facts[0].checkedAt, conditions:[entry.answer], required_inputs:['visit_dates','eligibility'],
      alternatives:[url(getRoutePath('resortPassCompare',locale)!)],
      availability:'unknown', observed_at:null, status_url:url('/api/status'),
      pricing:{ currency:'EUR', unit:'person/pass', total:null, live_price:null,
        variants:facts.map((fact,i)=>({
          id:entry.entity_id+(i ? '-reduced' : '-adult'), price:fact.value, price_type:'published',
          currency:'EUR',unit:'person/pass', eligibility:i ? t('status.children') : pack.resortPassTool.adults,
          valid_from:fact.validFrom, valid_until:fact.validUntil, verified_at:fact.checkedAt, evidence_url:fact.sourceUrl,
        })),
      },
    };
  });
}

export function searchWords(value: string) {
  return value.normalize('NFKD').replace(/\p{Diacritic}/gu, '').toLowerCase().split(/[^\p{Letter}\p{Number}]+/u).filter(term => term.length > 1);
}

export function findAnswers(locale: LocaleCode, query: string, origin = SITE_URL) {
  const terms = [...new Set(searchWords(query))];
  const results = getAnswers(locale, origin).map(item => {
    const words = searchWords(item.title + ' ' + item.question);
    const answer = searchWords(item.answer);
    const score = terms.reduce((sum, word) => sum + (words.includes(word) ? 4 : answer.includes(word) ? 1 : 0), 0);
    const hits = terms.filter(word => words.includes(word) || answer.includes(word)).length;
    return { item, score: hits >= Math.min(2,terms.length) ? score : 0 };
  }).filter(hit => hit.score).sort((a,b) => b.score - a.score);
  return results.map(hit => hit.item);
}
