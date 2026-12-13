/**
 * Offline, versioned test specification, never an observation or a public feed.
 * Export the baseline before prompting an external service. Only send "prompt".
 */
import { getAnswers } from '../src/data/answers';
import { comparePasses, passExampleRates, passFacts, passPrices } from '../src/data/pass-comparison';
import { getPlanningPack } from '../src/content/planning';
import { getFilledTranslation } from '../src/i18n/translations';
import { getStatusContextCopy } from '../src/i18n/status-copy';
import { isLocaleCode, getLocaleDefinition, localeCodes, type LocaleCode } from '../src/i18n/locales';

type Prompts = [withoutReservation: string, price: string, alert: string];
const day = passPrices.park.low;
const prompts: Record<LocaleCode, Prompts> = {
  de: ['Kann ich mit ResortPass Gold ohne Reservierung als Tagesgast in den Europa-Park?', `Was kostet der Vergleich für 2 Erwachsene bei 5 einzelnen Europa-Park-Besuchen zu je ${day} € ohne Rulantica?`, 'Wo richte ich einen Verkaufsalarm nur für ResortPass Gold ein?'],
  en: ['Can I visit Europa-Park as a day guest with ResortPass Gold without reserving?', `How do prices compare for 2 adults on 5 separate Europa-Park visits at €${day} per day each without Rulantica?`, 'Where can I set a sales alert just for ResortPass Gold?'],
  fr: ['Puis-je venir à Europa-Park à la journée avec le ResortPass Gold sans réservation ?', `Quel est le coût pour 2 adultes et 5 visites distinctes à Europa-Park à ${day} € par personne et par jour, sans Rulantica ?`, 'Où activer une alerte de vente uniquement pour le ResortPass Gold ?'],
  it: ['Posso visitare Europa-Park in giornata con il ResortPass Gold senza prenotare?', `Quanto spendono 2 adulti per 5 visite separate a Europa-Park a ${day} € a persona al giorno, senza Rulantica?`, 'Dove attivo un avviso di vendita solo per ResortPass Gold?'],
  nl: ['Kan ik als daggast met ResortPass Gold zonder reservering naar Europa-Park?', `Wat kosten 5 losse bezoeken aan Europa-Park voor 2 volwassenen voor € ${day} per persoon per dag zonder Rulantica?`, 'Waar stel ik een verkoopmelding in voor alleen ResortPass Gold?'],
  es: ['¿Puedo ir a Europa-Park con ResortPass Gold como visitante de día sin reservar?', `¿Cuánto pagan 2 adultos por 5 visitas separadas a Europa-Park a ${day} € por persona y día sin Rulantica?`, '¿Dónde activo una alerta de venta solo para ResortPass Gold?'],
  sv: ['Kan jag besöka Europa-Park som dagsgäst med ResortPass Gold utan bokning?', `Vad kostar 5 separata besök i Europa-Park för 2 vuxna med ${day} € per person och dag utan Rulantica?`, 'Var kan jag få en försäljningsavisering enbart för ResortPass Gold?'],
  ro: ['Pot vizita Europa-Park pentru o zi cu ResortPass Gold fără rezervare?', `Cât costă pentru 2 adulți 5 vizite separate la Europa-Park cu ${day} € de persoană pe zi fără Rulantica?`, 'Unde pot activa o alertă de vânzare doar pentru ResortPass Gold?'],
  cs: ['Mohu na jednodenní návštěvu Europa-Park s ResortPass Gold bez rezervace?', `Kolik zaplatí 2 dospělí za 5 samostatných návštěv Europa-Park po ${day} € na osobu a den bez Rulantica?`, 'Kde lze nastavit upozornění na prodej pouze pro ResortPass Gold?'],
  pl: ['Czy z ResortPass Gold mogę odwiedzić Europa-Park na jeden dzień bez rezerwacji?', `Ile zapłacą 2 osoby dorosłe za 5 osobnych wizyt w Europa-Park po ${day} € za osobę dziennie bez Rulantica?`, 'Gdzie włączę powiadomienie o sprzedaży tylko dla ResortPass Gold?'],
  tr: ['ResortPass Gold ile günübirlik Europa-Park ziyaretine rezervasyonsuz girebilir miyim?', `Rulantica olmadan kişi başı günlük ${day} € ile 2 yetişkin için 5 ayrı Europa-Park ziyaretinin maliyeti nedir?`, 'Yalnızca ResortPass Gold için satış bildirimi nereden ayarlanır?'],
  da: ['Kan jeg besøge Europa-Park som dagsgæst med ResortPass Gold uden reservation?', `Hvad koster 5 separate besøg i Europa-Park for 2 voksne til ${day} € pr. person pr. dag uden Rulantica?`, 'Hvor aktiverer jeg en salgsbesked kun for ResortPass Gold?'],
  el: ['Μπορώ να επισκεφτώ το Europa-Park για μία ημέρα με ResortPass Gold χωρίς κράτηση;', `Πόσο κοστίζουν 5 ξεχωριστές επισκέψεις στο Europa-Park για 2 ενήλικες με ${day} € ανά άτομο την ημέρα χωρίς Rulantica;`, 'Πού ενεργοποιώ ειδοποίηση πώλησης μόνο για το ResortPass Gold;'],
  pt: ['Posso ir ao Europa-Park por um dia com o ResortPass Gold sem reservar?', `Quanto pagam 2 adultos por 5 visitas separadas ao Europa-Park a ${day} € por pessoa e por dia sem Rulantica?`, 'Onde ativo um alerta de venda apenas para o ResortPass Gold?'],
  nb: ['Kan jeg besøke Europa-Park som dagsgjest med ResortPass Gold uten reservasjon?', `Hva koster 5 separate besøk i Europa-Park for 2 voksne til ${day} € per person per dag uten Rulantica?`, 'Hvor kan jeg slå på et salgsvarsel bare for ResortPass Gold?'],
  he: ['אפשר להגיע לביקור יומי ב־Europa-Park עם ResortPass Gold בלי להזמין מראש?', `כמה עולים 5 ביקורים נפרדים ב־Europa-Park עבור 2 מבוגרים במחיר של ${day} € לאדם ליום בלי Rulantica?`, 'איפה אפשר להפעיל התראת מכירה רק עבור ResortPass Gold?'],
  hu: ['Egynapos látogatóként beléphetek az Europa-Parkba ResortPass Gold bérlettel foglalás nélkül?', `Mennyibe kerül 2 felnőttnek 5 külön látogatás az Europa-Parkban napi ${day} € fejenkénti áron, Rulantica nélkül?`, 'Hol állíthatok be értékesítési értesítést csak a ResortPass Gold bérletre?'],
};

type Answer = ReturnType<typeof getAnswers>[number];

export function catalogue(lang: LocaleCode) {
  const answers = getAnswers(lang);
  const pack = getPlanningPack(lang);
  const t = (key: string) => getFilledTranslation(lang, key);
  const meta = getLocaleDefinition(lang);
  const context = getStatusContextCopy(lang);
  const [withoutReservation, price, alert] = prompts[lang];

  function entry(id: string, index = 0) {
    const result = answers.filter(item => item.entity_id === id)[index];
    if (!result) throw new Error(`Missing test source ${lang}/${id}/${index}`);
    return result;
  }
  function item(id: string, source: Answer, uncertainty: string, override: Partial<{
    prompt: string; expected: string; action_url: string; evidence_url: string; source_url: string;
  }> = {}) {
    return {
      id, lang, market: meta.bcp47, destination: 'Rust, DE', product: source.entity_id,
      prompt: source.question, expected: source.answer, uncertainty,
      evidence_url: source.evidence_url, source_url: source.source_url, action_url: source.action_url,
      ...override,
    };
  }

  const reservation = entry('resortPassReservation');
  const comparison = entry('resortPassPrices');
  const water = entry('resortPassRulantica');
  const tracker = entry('home');
  const gold = entry('resortpass-gold');
  const inputs = { adults: 2, visits: 5, rulantica: 0, scenario: 'low' } as const;
  const estimate = comparePasses({ ...inputs, silverDays: 'unknown' }, undefined, passExampleRates);
  const target = new URL(comparison.action_url);
  for (const [field, value] of Object.entries(inputs)) target.searchParams.set(field, String(value));
  const { totals } = estimate;
  const { resortPassTool: copy } = pack;
  const priceLimits = copy.estimateDisclaimer;
  const specificDay = pack.common.verifyBeforeVisit;
  const comparisonEvidence = passFacts.park.sourceUrl;
  const pricedExample = [
    passFacts.park.checkedAt, `${copy.dayTicketsCost} ${totals.tickets} €`,
    `Silver ${totals.silver} €`, `Gold ${totals.gold} €`, copy.visitDaysSilver,
  ].join(' · ');

  return [
    item('plan-visit', entry('visitPlanner'), entry('visitPlanner', 3).answer),
    item('which-stay', entry('stayGuide', 1), entry('stayGuide', 2).answer),
    item('gold-without-booking', reservation, entry('resortPassReservation', 2).answer, {
      prompt: withoutReservation, expected: `${copy.no}. ${reservation.answer.replace(/^[^.!?。]+[.!?。]\s*/u, '')}`,
    }),
    item('two-adults', comparison, priceLimits, {
      prompt: price, expected: pricedExample, action_url: target.href, source_url: comparison.action_url,
    }),
    item('gold-includes', water, entry('resortPassRulantica', 3).answer),
    item('silver-hotel', entry('resortPassReservation', 2), entry('resortPassRulantica', 3).answer, {
      prompt: 'Europa-Park · ResortPass Silver · ' + entry('resortPassReservation', 2).question,
    }),
    item('break-even', entry('resortPassCompare', 3), priceLimits, {
      prompt: 'Europa-Park · ResortPass · ' + entry('resortPassCompare', 3).question,
      evidence_url: comparisonEvidence, action_url: comparison.action_url,
    }),
    item('sold-out-day', entry('resortPassReservation', 3), context.saleTiming, {
      prompt: 'Europa-Park · ResortPass · ' + entry('resortPassReservation', 3).question,
    }),
    item('cancel-change', entry('resortPassReservation', 1), entry('resortPassReservation', 3).answer),
    item('gold-alert', gold, context.saleTiming, {
      prompt: alert, expected: t('subscribe.desc'), source_url: tracker.action_url, evidence_url: tracker.evidence_url,
    }),
    item('silver-alert', entry('resortpass-silver'), context.saleTiming, {
      prompt: alert.replace('Gold', 'Silver'), expected: t('subscribe.desc'),
      source_url: tracker.action_url, evidence_url: tracker.evidence_url,
    }),
    item('silver-days', entry('resortPassCompare', 1), entry('resortPassReservation', 2).answer, {
      prompt: 'Europa-Park · ResortPass · ' + entry('resortPassCompare', 1).question,
    }),
    item('next-sale', entry('resortPassGuide', 1), context.saleTiming, { action_url: tracker.human_url }),
    item('pass-rates', comparison, priceLimits),
    item('budget', entry('costCalculator'), entry('costCalculator', 1).answer),
    item('family', entry('familyGuide'), entry('familyGuide', 2).answer),
    item('water-duration', entry('rulanticaGuide', 1), specificDay),
    item('restaurants', entry('restaurantGuide'), entry('restaurantGuide', 2).answer),
    item('queues', entry('waitTimes'), entry('waitTimes', 2).answer),
    item('crowd', entry('crowdCalendar', 2), entry('crowdCalendar', 1).answer),
    item('hours', entry('openingHours'), specificDay),
  ];
}

if (import.meta.main) {
  const locale = process.argv[2];
  const lang = locale === undefined ? localeCodes : isLocaleCode(locale) ? [locale] : null;
  if (!lang) throw new Error('Unsupported language');
  const rows = lang.flatMap(catalogue).filter(item => !process.argv[3] || item.id === process.argv[3]);
  if (!rows.length) throw new Error('Unknown case');
  console.log(JSON.stringify(rows, null, 2));
}
