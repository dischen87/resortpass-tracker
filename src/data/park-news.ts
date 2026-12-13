import { localeCodes, type LocaleCode } from '../i18n/locales';
import type { RouteKey } from '../i18n/routes';
import type { archivePhotos } from './news-archive';
import type { HTTPSUrl, ISODate } from './types';
import { newsEditions } from './park-news-copy';

export const newsCheckedAt = '2026-12-13';

// The operator has five editions. Name the language of the actual source,
// independently of the language used for our answers and internal links.
const sources = {
  de: ['de/freizeitpark/infos/planen-sie-ihren-besuch/winterzauber-im-europa-park', 'de/freizeitpark/goodbye-euro-mir'],
  fr: ['fr/parc-de-loisirs/infos/planifiez-votre-sejour/hiver-enchanteur-europa-park', 'fr/parc-de-loisirs/adieu-euro-mir'],
  en: ['en/theme-park/info/plan-your-visit/winter-magic-europa-park', 'en/theme-park/goodbye-euro-mir'],
  it: ['it/parco-divertimenti/info/pianifica-la-tua-visita/magia-invernale-alleuropa-park', 'it/parco-divertimenti/goodbye-euro-mir'],
  nl: ['nl/attractiepark/informatie/plan-je-bezoek/wintermagie-europa-park', 'nl/attractiepark/goodbye-euro-mir'],
} as const;

type StoryKey = 'winter' | 'euroMir' | 'renewal';
type SourceLang = keyof typeof sources;
type StoryCopy = (typeof newsEditions)[LocaleCode]['renewal'] & { source: HTTPSUrl; sourceLang: SourceLang };

export const parkStories: {
  key: StoryKey;
  id: string;
  photo: keyof typeof archivePhotos | 'entrance';
  route: RouteKey;
  nextReviewAt: ISODate;
  validUntil: ISODate | null;
}[] = [
  { key: 'winter', id: 'winter-2026-2027', photo: 'winter', route: 'openingHours', nextReviewAt: '2026-12-23', validUntil: '2027-01-10' },
  { key: 'euroMir', id: 'euro-mir-abschied', photo: 'euroMir', route: 'waitTimes', nextReviewAt: '2027-01-07', validUntil: '2027-01-09' },
  { key: 'renewal', id: 'resortpass-verlaengern', photo: 'entrance', route: 'resortPassGuide', nextReviewAt: '2027-01-12', validUntil: null },
];

export function parkDate(now = new Date()) {
  return now.toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
}

function localStory(key: StoryKey, lang: LocaleCode, today: string): StoryCopy {
  const sourceLang = lang in sources ? lang as SourceLang : 'en';
  const [winter, euroMir] = sources[sourceLang];
  const path = { winter, euroMir, renewal: sourceLang + '/resortpass/faq' }[key];
  const edition = newsEditions[lang];
  const january = key === 'winter' && today > '2026-12-25';
  return {
    ...edition[key],
    ...(january ? { headline: edition.winter.januaryHeadline, lead: edition.winter.januaryLead } : {}),
    source: `https://www.europapark.de/${path}`,
    sourceLang,
  };
}

export function getParkNews(today: string) {
  return parkStories
    .filter(({ validUntil }) => !validUntil || today <= validUntil)
    .map(story => ({
      ...story,
      copy: Object.fromEntries(localeCodes.map(lang => [lang, localStory(story.key, lang, today)])) as Record<LocaleCode, StoryCopy>,
    }));
}
