/**
 * Refresh the narrow volatile parts of already deployed pages. Never rebuild
 * or replace assets, modify checker files, or copy the image's baked-in dist.
 */
import { readFile, rename, writeFile, stat, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { localeCodes, getLocaleDefinition, type LocaleCode } from '../src/i18n/locales';
import { getTranslation } from '../src/i18n/translations';
import { guideRouteKeys, getRoutePath } from '../src/i18n/routes';
import { resolveBuildTimeStatus } from '../src/data/status-snapshot';
import { getStatusCopy } from '../src/data/availability-answer';
import { formatStatusAnswer, formatStatusDescription, formatPassLabel, formatPassCheck, formatStatusStamp, updateAvailabilityFaq, type StatusSnapshot } from '../src/data/status-format';
import { parkDate } from '../src/data/park-news';
import { getPlanningPack } from '../src/content/planning';
import { passTarget, passes } from '../src/data/pass-target';

export async function refreshHtml(html:string, lang:LocaleCode, snapshot:StatusSnapshot, home:boolean) {
  const copy = getStatusCopy(lang);
  const tag = getLocaleDefinition(lang).bcp47;
  const answer = formatStatusAnswer(snapshot,copy,tag);
  const description = formatStatusDescription(snapshot,copy);
  const day = parkDate(new Date(snapshot.capturedAt));
  let updated = 0;
  const rewrite = new HTMLRewriter();
  for (const pass of passes) {
    const current = snapshot[pass];
    const label = formatPassLabel(current,copy);
    const stamp = formatPassCheck(current,copy,tag);
    if (home) {
      const id = '#card-' + pass;
      const { shopLang,shopUrl } = passTarget(lang,pass);
      rewrite.on(id, {element(el){ updated++; el.setAttribute('data-pass-state',current.state); }})
        .on('#hero-pill-' + pass,{element(el){ el.setAttribute('data-pass-state',current.state).setAttribute('data-state',current.state); }})
        .on(id + ' [data-pass-label]',{element(el){el.setInnerContent(label);}})
        .on(id + ' [data-pass-check]',{element(el){el.setInnerContent(stamp);}})
        .on(id + ' [data-pass-buy]',{element(el){el.remove();}})
        .on(id + ' [data-pass-status]',{element(el){
          if (current.state === 'available') {
            const buy = Bun.escapeHTML(getTranslation(lang,'status.buy_now')) + (lang === shopLang ? '' : ' (English)');
            el.append(`<a data-pass-buy href="${shopUrl}" hreflang="${shopLang}" class="btn-primary mt-3" target="_blank" rel="noopener noreferrer">${buy}</a>`,{html:true});
          }
        }});
    } else {
      const id = '[data-pass="' + pass + '"]';
      rewrite.on(id,{element(el){updated++;el.setAttribute('data-state',current.state);}})
        .on(id+' [data-status-text]',{element(el){el.setInnerContent(label);}})
        .on(id+' [data-status-time]',{element(el){el.setInnerContent(stamp);}})
        .on('[data-result="'+pass+'"] small',{element(el){
          el.setInnerContent(label + (pass === 'silver' ? ' · '+getPlanningPack(lang).resortPassTool.checkSilver : ''));
        }});
    }
  }
  if (home) {
    rewrite.on('[data-availability-answer]',{element(el){el.setInnerContent(answer);}})
      .on('#last-check-text',{element(el){el.setInnerContent(formatStatusStamp(snapshot,copy,tag));}})
      .on('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]',{element(el){el.setAttribute('content',description);}})
      .on('#park-news [data-valid-until]',{element(el){if ((el.getAttribute('data-valid-until') ?? day)<day) el.remove();}})
      .on('#park-news [data-january]',{element(el){ if(day>'2026-12-25') el.setInnerContent(el.getAttribute('data-january')!); }});
    // Parse each complete JSON-LD block before writing any file.
    html = html.replace(/(<script[^>]* id="(schema-webpage|schema-webapp|availability-faq-schema)"[^>]*>)([\s\S]*?)<\/script>/g,
      (_, open, id, raw) => {
        const old = JSON.parse(raw);
        const next = id === 'availability-faq-schema' ? updateAvailabilityFaq(old,answer) : {...old,description};
        return open + JSON.stringify(next).replaceAll('<','\\u003c') + '</script>';
      });
  }
  const result = await rewrite.transform(new Response(html)).text();
  if (updated !== 2 || (home && !result.includes(JSON.stringify(answer)))) throw new Error('Unexpected status template: '+lang);
  return result;
}

if (import.meta.main) {
  const root = resolve('dist');
  const snapshot = await resolveBuildTimeStatus({endpoint: process.env.BUILD_STATUS_URL || 'http://127.0.0.1:3000/api/status'});
  let changed = 0;
  for (const lang of localeCodes) for (const route of ['home' as const, ...guideRouteKeys.filter(key => key.startsWith('resortPass'))]) {
    const file = root + getRoutePath(route,lang)! + 'index.html';
    const before = await stat(file);
    const old = await readFile(file,'utf8');
    const next = await refreshHtml(old,lang,snapshot,route==='home');
    if (next === old) continue;
    const temp = file+'.tmp-'+process.pid;
    await writeFile(temp,next,{mode:0o644});
    const current = await stat(file);
    if (before.ino !== current.ino || before.mtimeMs !== current.mtimeMs) {
      await unlink(temp);
      throw new Error('Concurrent release detected');
    }
    await rename(temp,file);
    changed++;
  }
  console.log({changed, silver:snapshot.silver.state,gold:snapshot.gold.state});
  if (snapshot.fetchFailed) throw new Error('Status unavailable, published unknown');
}
