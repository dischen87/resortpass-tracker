import { localeCodes, type LocaleCode } from '../../i18n/locales';
import { alertCaptions } from '../../content/alert-video';

export function getStaticPaths() {
  return localeCodes.map(lang => ({ params: { lang } }));
}

export function GET({ params }: { params: { lang: LocaleCode } }) {
  return new Response(alertCaptions(params.lang), { headers: { 'Content-Type': 'text/vtt; charset=utf-8' } });
}
