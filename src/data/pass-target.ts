import type { LocaleCode } from '../i18n/locales';
import { isPrimaryLocale } from '../i18n/tiers';

export const passes = ['silver','gold'] as const;
export function passTarget(locale:LocaleCode, pass:typeof passes[number]) {
  const detailsLang = isPrimaryLocale(locale) ? locale : 'en';
  const shopLang = ['de','fr','nl'].includes(locale) ? locale : 'en';
  return {
    detailsLang, shopLang,
    detailsUrl:'https://www.europapark.de/' + detailsLang + '/resortpass/europa-park-resortpass-' + pass,
    shopUrl:'https://tickets.mackinternational.de/' + shopLang + '/ticket/resortpass-' + pass,
  };
}
