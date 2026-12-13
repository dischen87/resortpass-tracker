import { expect, test } from 'bun:test';
import { refreshHtml } from './refresh-status';
import { createUnknownSnapshot } from '../src/data/status-format';
import { localeCodes } from '../src/i18n/locales';

test('status refresh updates visible answers, metadata and schema without retaining a purchase action', async ()=>{
  const template = `<meta name="description" content="old"><p data-availability-answer>old</p><script type="application/ld+json" id="availability-faq-schema">{"mainEntity":[{},{"acceptedAnswer":{}}]}</script>
    <section id="park-news"><article data-valid-until="2026-01-01">expired</article></section>
    ${['silver','gold'].map(pass=>`<article id="card-${pass}"><div data-pass-status><span id="hero-pill-${pass}"><span data-pass-label>old</span></span></div></article>`).join('')}`;
  const now = '2026-12-13T00:00:00Z';
  const unknown = createUnknownSnapshot(now);
  for (const lang of localeCodes) {
    const sale = {...unknown,silver:{state:'available' as const,lastCheck:now}};
    const updated = await refreshHtml(template,lang,sale,true);
    expect(updated).not.toContain('expired');
    expect(updated).toContain('/ticket/resortpass-silver');
    expect((await refreshHtml(updated,lang,sale,true)).match(/data-pass-buy/g)).toHaveLength(1);
    const failed = await refreshHtml(updated,lang,unknown,true);
    expect(failed).not.toContain('data-pass-buy');
    expect(failed).not.toContain('old</span>');
  }
});
