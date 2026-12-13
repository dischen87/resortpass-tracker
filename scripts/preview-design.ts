/**
 * bun run build && bun scripts/preview-design.ts [port]  (0 = automatic)
 * Read-only local preview. Do not start the application, mailer or park pollers.
 */
import { realpath, stat } from 'node:fs/promises';
import { join, sep } from 'node:path';
import { getApiCopy } from '../server/api-copy';
import type { CrowdCalendarResponse } from '../server/crowd-calendar';
import { buildParkNow, parkDate } from '../server/park-now';
import { normalizeWaitTimes } from '../server/wait-times';
import { defaultLocale, getLocaleDefinition, getLocaleFromPathname, isLocaleCode, type LocaleCode } from '../src/i18n/locales';
import { findRouteKeyByPath, getRoutePath } from '../src/i18n/routes';

const site = 'https://www.resortpass-europapark.ch';
const copy: Record<LocaleCode, [preview: string, form: string, demo: string, live: string]> = {
  de: ['Vorschau', 'Test ohne Anmeldung oder E-Mail-Versand.', 'Beispieldaten', 'Zur Live-Seite'],
  fr: ['Aperçu', 'Test sans inscription ni envoi d’e-mail.', 'Données fictives', 'Voir le site en ligne'],
  it: ['Anteprima', 'Prova senza iscrizione né invio di e-mail.', 'Dati di esempio', 'Vai al sito online'],
  en: ['Preview', 'This test creates no subscription and sends no email.', 'Sample data', 'View live site'],
  nl: ['Voorbeeld', 'Test zonder aanmelding of e-mailverzending.', 'Voorbeeldgegevens', 'Naar de live website'],
  es: ['Vista previa', 'Prueba sin suscripción ni envío de correos.', 'Datos de ejemplo', 'Ver el sitio en línea'],
  sv: ['Förhandsvisning', 'Test utan registrering eller mejlutskick.', 'Exempeldata', 'Öppna webbplatsen'],
  ro: ['Previzualizare', 'Test fără abonare sau trimitere de e-mailuri.', 'Date demonstrative', 'Vezi site-ul public'],
  cs: ['Náhled', 'Test bez přihlášení k odběru nebo odeslání e-mailu.', 'Ukázková data', 'Přejít na web'],
  pl: ['Podgląd', 'Test bez zapisu i wysyłania wiadomości.', 'Dane przykładowe', 'Otwórz stronę publiczną'],
  tr: ['Önizleme', 'Test sırasında abonelik oluşturulmaz ve e-posta gönderilmez.', 'Örnek veriler', 'Canlı siteye git'],
  da: ['Forhåndsvisning', 'Test uden tilmelding eller udsendelse af e-mail.', 'Eksempeldata', 'Se den aktive side'],
  el: ['Προεπισκόπηση', 'Δοκιμή χωρίς εγγραφή ή αποστολή email.', 'Ενδεικτικά δεδομένα', 'Μετάβαση στον ιστότοπο'],
  pt: ['Pré-visualização', 'Teste sem subscrição nem envio de e-mail.', 'Dados de exemplo', 'Ver o site publicado'],
  nb: ['Forhåndsvisning', 'Test uten registrering eller utsending av e-post.', 'Eksempeldata', 'Vis nettstedet'],
  he: ['תצוגה מקדימה', 'בדיקה ללא הרשמה או שליחת דוא״ל.', 'נתונים לדוגמה', 'לאתר הפעיל'],
  hu: ['Előnézet', 'Teszt feliratkozás és e-mail-küldés nélkül.', 'Mintaadatok', 'Az élő oldal megnyitása'],
};

function language(value: unknown): LocaleCode {
  return typeof value === 'string' && isLocaleCode(value) ? value : defaultLocale;
}

function liveLink(lang: LocaleCode, path = getRoutePath('home', lang)) {
  return `<a href="${site}${path}" rel="noreferrer" style="text-decoration:underline">${copy[lang][3]} ↗</a>`;
}

// Only rewrite the local response. The application renders its own success
// panel instead of displaying the API message, so both paths need a label.
function previewHtml(response: Response, path: string) {
  const lang = getLocaleFromPathname(path);
  const [preview, form, demo] = copy[lang];
  const html = new HTMLRewriter()
    .on('#subscribe-form', { element(el) {
      el.setAttribute('method', 'post').setAttribute('action', '/api/subscribe');
      el.prepend(`<input type="hidden" name="lang" value="${lang}">`, { html: true });
      el.append(`<p data-preview style="font-size:.875rem"><strong>${preview}</strong> · ${form} ${liveLink(lang)}</p>`, { html: true });
    } })
    .on('#subscribe-success h3', { element(el) { el.setInnerContent(preview); } })
    .on('#subscribe-success p', { element(el) { el.setInnerContent(`${form} ${liveLink(lang)}`, { html: true }); } });

  const key = findRouteKeyByPath(path);
  if (key === 'waitTimes' || key === 'crowdCalendar' || key === 'openingHours') {
    const notice = `<aside data-preview style="background:#ffe6a8;color:#102848;padding:.75rem;text-align:center">
      <strong>${preview} · ${demo}</strong> · ${liveLink(lang, getRoutePath(key, lang))}</aside>`;
    html.on('main', { element(el) { el.prepend(notice, { html: true }); } })
      .on('#park-band-text, #crowd-live-state span:not([aria-hidden])', { element(el) {
        el.setAttribute('hidden', '').before(`<strong>${demo}</strong>`, { html: true });
      } })
      .on('#calendar-days, #hours-table-wrap', { element(el) { el.before(`<strong>${demo}</strong>`, { html: true }); } })
      .on('a[href="https://parkqueuetimes.com/"]', { element(el) { el.replace(demo); } });
  }
  return html.transform(response);
}

async function subscribe(request: Request) {
  const json = request.headers.get('content-type')?.startsWith('application/json');
  let input: Record<string, unknown> | null;
  try {
    input = json ? await request.json() : Object.fromEntries(await request.formData());
  } catch {
    input = null;
  }
  const lang = language(input?.lang);
  const [title, message] = copy[lang];
  const errors = getApiCopy(lang);
  const selected = input?.notify_silver === true || input?.notify_gold === true ||
    (!json && (input?.silver || input?.gold));
  const error = typeof input?.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())
    ? errors.email : !selected ? errors.pass : null;
  const status = error ? 400 : 200;
  if (json) return Response.json({ preview: true, success: !error, message, error }, { status });
  return new Response(`<!doctype html><html lang="${lang}" dir="${getLocaleDefinition(lang).direction}">
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
    <main style="font:1.15rem/1.5 system-ui;max-width:36rem;margin:10vh auto;padding:1rem">
      <h1>${title}</h1><p>${error ?? message}</p><a href="${getRoutePath('home', lang)}">ResortPass Tracker</a>
      · ${liveLink(lang)}</main></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

// From server/{wait-times,crowd-calendar,park-now}.test.ts. Shift the example
// dates so the calendar widget doesn't filter its entire fixture as past days.
function parkDemo(path: string) {
  const now = new Date(`${parkDate(new Date())}T10:05:00Z`);
  const rides = [
    { id: 1, name: 'blue fire Megacoaster', status: 'OPERATING', waitMinutes: 20 },
    { id: 2, name: 'WODAN - Timburcoaster', status: 'OPERATING', waitMinutes: 40 },
    { id: 3, name: 'Silver Star', status: 'DOWN', waitMinutes: null },
    { id: 4, name: 'Eurosat Coastiality', status: 'REFURBISHMENT', waitMinutes: null },
    { id: 6, name: 'Whale Adventures - Northern Lights', status: 'OPERATING', waitMinutes: 0 },
    { id: 7, name: 'Matterhorn-Blitz', status: 'CLOSED', waitMinutes: null },
  ];
  const waits = normalizeWaitTimes({ success: true, data: { parkId: 31, rides } }, now);
  const calendar: CrowdCalendarResponse = {
    updatedAt: now.toISOString(), fetchedAt: now.toISOString(), stale: false, source: waits.source,
    park: { name: 'Europa-Park', timezone: 'Europe/Berlin', status: 'open' },
    days: [50, 88, 43, 0, null, 100, 50].map((crowdPercent, index) => {
      const date = parkDate(new Date(now.getTime() + index * 86_400_000));
      return { date, crowdPercent, isOpen: true, openingTime: `${date}T07:00:00Z`, closingTime: `${date}T16:00:00Z` };
    }),
  };
  const source = { name: 'Local demo', url: '' };
  if (path === '/api/crowd-calendar') return Response.json({ ...calendar, source, demo: true });
  const park = buildParkNow(calendar, waits, now);
  return Response.json({ ...park, source, demo: true, waitTimes: { ...waits, source, demo: true } });
}

type RemoteFetch = (url: URL, options: RequestInit) => Promise<Response>;

// Never forward a Request, client headers, free-form parameters or redirects.
// In particular GET /api/confirm is a write and must never reach production.
function publicUrl({ pathname, searchParams }: URL): URL | null {
  switch (pathname) {
    case '/api/status':
    case '/api/subscriber-count':
    case '/api/history-stats':
      return new URL(pathname, site);
    case '/api/recent-checks':
      return new URL('/api/recent-checks?hours=168', site);
    case '/api/news':
    case '/api/feed.xml':
      return new URL(`${pathname}?lang=${language(searchParams.get('lang'))}`, site);
    case '/api/community': {
      const offset = Number(searchParams.get('offset'));
      const page = Number.isInteger(offset) && offset >= 0 && offset <= 1000 ? offset : 0;
      return new URL(`/api/community?limit=10&offset=${page}`, site);
    }
    default:
      return null;
  }
}

async function publicData(url: URL, get: RemoteFetch) {
  const xml = url.pathname === '/api/feed.xml';
  const type = xml ? 'application/rss+xml' : 'application/json';
  try {
    const response = await get(url, {
      method: 'GET', redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(5000),
      headers: { Accept: type, 'User-Agent': 'ResortPass-Design-Preview/1.0' },
    });
    if (response.ok && response.headers.get('content-type')?.startsWith(type)) {
      return new Response(await response.text(), { headers: { 'Content-Type': `${type}; charset=utf-8` } });
    }
  } catch {
    // The site's normal empty/error states handle offline data. Never fake status.
  }
  return Response.json({ preview: true, error: 'Offline' }, { status: 503 });
}

async function staticFile(root: string, pathname: string) {
  let resolved: string;
  try {
    const path = decodeURIComponent(pathname);
    if (/[\\\x00]/.test(path) || path.split('/').some(part => part.startsWith('.'))) return new Response(null, { status: 400 });
    const file = join(root, path);
    resolved = await realpath((await stat(file)).isDirectory() ? join(file, 'index.html') : file);
    if (!resolved.startsWith(root + sep) || !(await stat(resolved)).isFile()) return new Response(null, { status: 404 });
  } catch (error) {
    if (error instanceof URIError) return new Response('Bad path', { status: 400 });
    return new Response('Not found', { status: 404 });
  }
  // HTMLRewriter drops Bun.file's implicit MIME type after the transform.
  const asset = Bun.file(resolved);
  const response = new Response(asset, { headers: { 'Content-Type': asset.type || 'application/octet-stream' } });
  const route = resolved.slice(root.length).replace(/\/index\.html$/, '/');
  return resolved.endsWith('.html') ? previewHtml(response, route) : response;
}

export async function createPreviewHandler(directory = join(import.meta.dir, '../dist'), get: RemoteFetch = fetch) {
  const root = await realpath(directory);
  async function route(request: Request) {
    const url = new URL(request.url);
    if (!['127.0.0.1', 'localhost'].includes(url.hostname)) return new Response(null, { status: 403 });
    if (request.method === 'POST' && url.pathname === '/api/subscribe') return subscribe(request);
    if (request.method !== 'GET' && request.method !== 'HEAD') return Response.json({ preview: true }, { status: 405 });
    if (!url.pathname.startsWith('/api/')) return staticFile(root, url.pathname);
    if (url.pathname === '/api/park-now' || url.pathname === '/api/crowd-calendar') return parkDemo(url.pathname);
    const remote = publicUrl(url);
    return remote ? publicData(remote, get) : Response.json({ preview: true }, { status: 404 });
  }
  return async (request: Request) => {
    const response = await route(request);
    response.headers.set('Cache-Control', 'no-store');
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('Content-Security-Policy', "connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'");
    return request.method === 'HEAD' ? new Response(null, response) : response;
  };
}

if (import.meta.main) {
  const port = Number(process.argv[2] ?? process.env.PORT ?? 4324);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('Invalid port');
  if (!await Bun.file(join(import.meta.dir, '../dist/index.html')).exists()) throw new Error('Run bun run build first');
  const server = Bun.serve({
    hostname: '127.0.0.1', port, fetch: await createPreviewHandler(), maxRequestBodySize: 16 * 1024,
    development: false,
  });
  console.log(`Design preview: ${server.url}`);
}
