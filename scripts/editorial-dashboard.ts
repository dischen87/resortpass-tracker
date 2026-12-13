import { Database } from 'bun:sqlite';
import { existsSync } from 'node:fs';
import { z } from 'zod';
import { localeCodes } from '../src/i18n/locales';
import { shiftDay } from './editorial-search';

export type Metric = {day:string;event:string;lang:string;route:string;channel:string;count:number};

export function readMetrics(path:string, today:string) {
  if (!existsSync(path)) return null;
  const db = new Database(path,{readonly:true});
  try {
    if (!db.query("SELECT 1 FROM sqlite_master WHERE type='table' AND name='journey_metrics'").get()) return null;
    // No subscriber records, visitor IDs or unstructured logs.
    return db.query<Metric,[string,string]>(
      'SELECT day,event,lang,route,channel,SUM(count) AS count FROM journey_metrics WHERE day>=? AND day<? GROUP BY day,event,lang,route,channel ORDER BY day',
    ).all(shiftDay(today,-180),today);
  } finally {
    db.close();
  }
}

const aiSchema = z.array(z.object({
  date:z.iso.date(), service:z.enum(['chatgpt','gemini','claude','perplexity']),
  model:z.string().regex(/^[A-Za-z0-9 ._-]{1,48}$/), lang:z.enum(localeCodes),
  question:z.string().regex(/^[A-Za-z0-9._-]{1,80}$/), run:z.int().positive(),
  brand:z.boolean(), cited:z.boolean(), correct:z.boolean(), rightTarget:z.boolean().nullable(),
  selectionValid:z.boolean().optional(), selectionRestored:z.boolean().optional(),
}));
export type AiResponse = z.infer<typeof aiSchema>[number];
export function readAi(input:unknown) {
  const distinct = new Map<string,AiResponse>();
  for (const r of aiSchema.parse(input)) {
    distinct.set([r.date,r.service,r.model,r.lang,r.question,r.run].join('|'),r);
  }
  return [...distinct.values()];
}

function ratio(numerator:number,denominator:number) {
  return {numerator,denominator,rate:denominator ? numerator/denominator : null};
}

export function periods(metrics:Metric[]|null, tests:AiResponse[], today:string, start:string) {
  return [28,56].map(days=>{
    function summarize(from:string,to:string) {
      const rows = metrics?.filter(row=>row.day>=from && row.day<=to);
      const ai = tests.filter(row=>row.date>=from && row.date<=to && row.date<today);
      const counts:Record<string,number> = Object.create(null);
      for (const row of rows ?? []) counts[row.event] = (counts[row.event] ?? 0) + row.count;
      const validSelections = ai.filter(row=>row.selectionValid);
      const eligibleTargets = ai.filter(row=>row.rightTarget !== null);
      return {
        from,to,calendarComplete:today>to,observedDays: new Set(rows?.map(r=>r.day)).size,
        counts:rows?.length ? counts : null,
        technicalError:ratio(counts.agent_product_error ?? 0, counts.agent_product_requested ?? 0),
        ai:{
          responses:ai.length,correct:ratio(ai.filter(r=>r.correct).length,ai.length),
          brand:ratio(ai.filter(r=>r.brand).length,ai.length),
          citations:ratio(ai.filter(r=>r.cited).length,ai.length),
          rightTarget:ratio(eligibleTargets.filter(r=>r.rightTarget).length,eligibleTargets.length),
          untestedTargets:ai.length-eligibleTargets.length,
          restored:ratio(validSelections.filter(r=>r.selectionRestored).length,validSelections.length),
        },
        // The tracker collects event counts, never session identifiers.
        attributedSessions:null,sessionConversion:null, sales:null,
      };
    }
    return {days,before:summarize(shiftDay(start,-days),shiftDay(start,-1)),
      after:summarize(start,shiftDay(start,days-1)),nextCheck:shiftDay(start,days)};
  });
}

export function searchWindows(overview:{keys:string[];clicks:number;impressions:number;position:number}[], start:string) {
  const windows = [28,56].map(days=> {
    function measure(from:string,to:string) {
      const rows = overview.filter(r=>r.keys[0]>=from && r.keys[0]<=to);
      const clicks = rows.reduce((sum,r)=>sum+r.clicks,0);
      const impressions = rows.reduce((sum,r)=>sum+r.impressions,0);
      return {from,to,availableDays:rows.length,complete:rows.length===days,clicks:rows.length ? clicks : null,
        impressions:rows.length ? impressions : null,ctr:impressions ? clicks/impressions : null,
        position:impressions ? rows.reduce((sum,r)=>sum+r.position*r.impressions,0)/impressions : null};
    }
    return {days,before:measure(shiftDay(start,-days),shiftDay(start,-1)),after:measure(start,shiftDay(start,days-1))};
  });
  return windows;
}

type TableValue = string|number|boolean|null|undefined;
function table(title:string,headers:string[],values: TableValue[][]) {
  const safe = (value:TableValue) => Bun.escapeHTML(value === null || value === undefined ? '—' : String(value));
  const tr = (cells:TableValue[],tag:'th'|'td')=>'<tr>'+cells.map(c=>'<'+tag+'>'+safe(c)+'</'+tag+'>').join('')+'</tr>';
  return '<h2>'+safe(title)+'</h2><div><table><thead>'+tr(headers,'th')+'</thead><tbody>'+values.map(row=>tr(row,'td')).join('')+'</tbody></table></div>';
}

export function dashboard(summary:{
  started:string; baseline:{end:string;gesamt:[string,number,number,number,number][]}|null;
  checks:number;changed:number;due:number;openGuides:string[];periods:ReturnType<typeof periods>; search:ReturnType<typeof searchWindows>; missing:string[]; errors:string[];
}, queue:ReturnType<typeof import('./editorial-queue').queue>, metrics:Metric[]|null) {
  const periodRows = summary.periods.flatMap(p=>[p.before,p.after].map(window=>[window.from,window.to,window.observedDays,
    ...['product_viewed','ai_referral_landing','product_selection_restored','availability_checked','price_calculated','request_started','request_accepted','alert_confirmed','plan_exported','video_started','agent_product_requested','agent_product_served','agent_product_error'].map(e=>window.counts?.[e]),
    window.ai.responses,window.ai.brand.numerator,window.ai.citations.numerator,window.ai.correct.numerator,
    window.ai.rightTarget.numerator + '/' + window.ai.rightTarget.denominator,window.ai.restored.numerator + '/' + window.ai.restored.denominator]));
  return `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>ResortPass Redaktion</title><style>body{margin:4vw;font:16px/1.5 system-ui;color:#132f4e}div{overflow:auto;max-height:50vh}table{border-collapse:collapse;text-align:left;width:100%}td,th{padding:.5em;vertical-align:top}thead{background:#132f4e;color:white;position:sticky;top:0}tr:nth-child(even){background:#eef4fa}</style>
    <h1>ResortPass · Redaktion und Messung</h1>
    <p>Interner Stand ${Bun.escapeHTML(summary.started)}. Fehlende Quellen ${Bun.escapeHTML(summary.missing.join(', ') || 'keine')}. Fehler ${Bun.escapeHTML(summary.errors.join(', ') || 'keine')}.</p>
    <p>Ein Strich steht für fehlende Daten. Aufrufe und bestätigte Alarme werden getrennt gezählt. Sitzungen, individuelle Zuordnung und Ticketverkäufe sind unbekannt. Die KI-Herkunft ist nur teilweise erkennbar.</p>
    <p>Geprüfte Quellseiten ${summary.checks} · Änderungen ${summary.changed} · fällige Fakten ${summary.due} · offene Ratgeber ${Bun.escapeHTML(summary.openGuides.join(', ') || 'keine')}</p>
    ${summary.baseline ? table('Search Console · je 28 Tage bis ca. '+summary.baseline.end+' · Berichte überschneiden sich',['Gruppe','Klicks','Klicks zuvor','Impressionen','Impressionen zuvor'],summary.baseline.gesamt) : ''}
    ${table('A · Websuche vor und nach der Änderung',['Von','Bis','Datentage','Klicks','Impressionen','CTR %','Position'],
      summary.search.flatMap(p=>[p.before,p.after].map(w=>[w.from,w.to,w.availableDays,w.clicks,w.impressions,w.ctr===null?null:(w.ctr*100).toFixed(2),w.position?.toFixed(2)])))}
    ${table('B · Übergaben und getrennte KI-Tests',['Von','Bis','Tage mit Ereignis','Ansicht','KI-Einstieg','Übernahme','Status','Rechner','Start','Annahme','Bestätigung','Kalender','Video','API/MCP','Antwort','Fehler','KI-Tests','Marke','Zitat','Korrekt','Ziel','Übernahme im Test'],periodRows)}
    ${table('Redaktionsaufträge',['Sprache','Fragen','Vorschlag','Stand','Letzter Tag','Impressionen','Suchen','Antwortentwurf zur Prüfung','Beleg'],
      queue.map(q=>[q.lang,q.queries.join(' · ') || q.topic,q.target,q.status,q.last,q.frequency.gsc,q.frequency.search,q.draft,q.evidence ?? q.source]))}
    ${table('Ereignisse je Tag',['UTC','Sprache','Seite','Kanal','Ereignis','Anzahl'],(metrics ?? []).map(m=>[m.day,m.lang,m.route,m.channel,m.event,m.count]))}</html>`;
}
