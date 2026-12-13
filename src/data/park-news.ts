import type { RouteKey } from '../i18n/routes';
import type { archivePhotos } from './news-archive';
import type { HTTPSUrl, ISODate } from './types';

type Edition = 'de' | 'fr' | 'en';

interface StoryCopy {
  topic: string;
  headline: string;
  lead: string;
  question: string;
  answer: string;
  action: string;
  alt: string;
  source: HTTPSUrl;
}

interface Story {
  id: string;
  photo: keyof typeof archivePhotos | 'entrance';
  route: RouteKey;
  nextReviewAt: ISODate;
  validUntil: ISODate | null;
  copy: Record<Edition, StoryCopy>;
}

export const newsCheckedAt = '2026-12-12';

export const newsLabels = {
  de: { title: 'Neues aus dem Park', checked: 'Stand', source: 'Quelle beim Europa-Park' },
  fr: { title: 'Les actualités du parc', checked: 'Mis à jour le', source: 'Source officielle d’Europa-Park' },
  en: { title: 'Park news', checked: 'Updated', source: 'Europa-Park source' },
};

export function parkDate(now = new Date()) {
  return now.toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
}

export function getParkNews(today: string) {
  const januaryFocus = today > '2026-12-25';
  const stories: Story[] = [
    {
      id: 'winter-2026-2027',
      photo: 'winter',
      route: 'openingHours',
      nextReviewAt: '2026-12-23',
      validUntil: '2027-01-10',
      copy: {
        de: {
          topic: 'Öffnungstage',
          headline: januaryFocus ? 'Das letzte Winterwochenende' : 'Weihnachtspause in Rust',
          lead: januaryFocus
            ? 'Am 9. Januar 2027 öffnet der Europa-Park zum letzten Mal in dieser Wintersaison für reguläre Tagesgäste.'
            : 'Am 24. und 25. Dezember 2026 bleibt der Europa-Park geschlossen. Der letzte reguläre Öffnungstag ist der 9. Januar 2027.',
          question: 'Wer hat am 10. Januar Zutritt?',
          answer: 'Nur geladene Gäste und Personen, die im Europa-Park Erlebnis-Resort übernachten. Eine Reservierung mit dem ResortPass ist für diesen Tag ausgeschlossen.',
          action: 'Öffnungstage prüfen',
          alt: 'Das beleuchtete Riesenrad und weihnachtliche Lichter am See in Rust',
          source: 'https://www.europapark.de/de/freizeitpark/infos/planen-sie-ihren-besuch/winterzauber-im-europa-park',
        },
        fr: {
          topic: 'Horaires',
          headline: januaryFocus ? 'Le dernier week-end d’hiver' : 'La pause de Noël à Rust',
          lead: januaryFocus
            ? 'Le 9 janvier 2027 marque la fin de la saison hivernale à Europa-Park pour les visiteurs à la journée.'
            : 'Europa-Park ferme les 24 et 25 décembre 2026. Le 9 janvier 2027 sera le dernier jour de la saison pour les visiteurs à la journée.',
          question: 'Qui peut entrer le 10 janvier ?',
          answer: 'Seuls les invités et les personnes qui passent la nuit à Europa-Park Resort auront accès au parc. Les réservations avec un ResortPass seront impossibles ce jour-là.',
          action: 'Consulter le calendrier',
          alt: 'La grande roue illuminée et les lumières de Noël au bord du lac à Rust',
          source: 'https://www.europapark.de/fr/parc-de-loisirs/infos/planifiez-votre-sejour/hiver-enchanteur-europa-park',
        },
        en: {
          topic: 'Opening dates',
          headline: januaryFocus ? 'Last winter weekend' : 'Christmas break in Rust',
          lead: januaryFocus
            ? '9 January 2027 is the final day of the winter season for regular day visitors to Europa-Park.'
            : 'Europa-Park closes on 24 and 25 December 2026. The last regular day of the winter season is 9 January 2027.',
          question: 'Who can visit on 10 January?',
          answer: 'Only invited guests and people staying overnight at Europa-Park Resort can enter the park. ResortPass reservations are unavailable for that day.',
          action: 'Check opening dates',
          alt: 'The lit Ferris wheel and Christmas lights by the lake in Rust',
          source: 'https://www.europapark.de/en/theme-park/info/plan-your-visit/winter-magic-europa-park',
        },
      },
    },
    {
      id: 'euro-mir-abschied',
      photo: 'euroMir',
      route: 'waitTimes',
      nextReviewAt: '2027-01-07',
      validUntil: '2027-01-09',
      copy: {
        de: {
          topic: 'Achterbahnen',
          headline: 'Abschied von Euro-Mir',
          lead: 'Nach 30 Saisons geht die Zeit von Euro-Mir zu Ende. Für den 9. Januar 2027 hat der Europa-Park eine Abschiedsfeier angekündigt.',
          question: 'Ist eine letzte Fahrt möglich?',
          answer: 'Der Termin der Feier garantiert keine Fahrt. Prüfe am Besuchstag, ob Euro-Mir in Betrieb ist. Auf dem Gelände plant der Park eine neue Familienachterbahn.',
          action: 'Fahrbetrieb prüfen',
          alt: 'Die blauen Schienen und Spiegeltürme der Euro-Mir',
          source: 'https://www.europapark.de/de/freizeitpark/goodbye-euro-mir',
        },
        fr: {
          topic: 'Grands huit',
          headline: 'Au revoir, Euro-Mir !',
          lead: 'Après 30 saisons, Euro-Mir tire sa révérence. Europa-Park a annoncé une cérémonie d’adieu pour le 9 janvier 2027.',
          question: 'Un dernier tour est-il possible ?',
          answer: 'La cérémonie ne garantit pas un dernier tour. Vérifie le jour même si Euro-Mir fonctionne. Le parc prévoit de nouvelles montagnes russes familiales sur ce site.',
          action: 'Voir les attractions ouvertes',
          alt: 'Les rails bleus et les tours en miroir d’Euro-Mir',
          source: 'https://www.europapark.de/fr/parc-de-loisirs/adieu-euro-mir',
        },
        en: {
          topic: 'Rollercoasters',
          headline: 'Farewell to Euro-Mir',
          lead: 'Euro-Mir is retiring after 30 seasons. Europa-Park has announced a farewell event for 9 January 2027.',
          question: 'Can I take one last ride?',
          answer: 'The event does not guarantee a ride. Check whether Euro-Mir is running on the day of your visit. The park plans a family rollercoaster for the site.',
          action: 'Check ride status',
          alt: 'Euro-Mir’s blue track and mirrored towers',
          source: 'https://www.europapark.de/en/theme-park/goodbye-euro-mir',
        },
      },
    },
    {
      id: 'resortpass-verlaengern',
      photo: 'entrance',
      route: 'resortPassGuide',
      nextReviewAt: '2027-01-12',
      validUntil: null,
      copy: {
        de: {
          topic: 'Jahreskarten',
          headline: 'ResortPass verlängern',
          lead: 'Auch wenn der ResortPass ausverkauft ist, kannst du deinen gültigen Pass meist in den letzten 14 Tagen der Laufzeit verlängern.',
          question: 'Was gilt nach Ablauf?',
          answer: 'Innerhalb von zwei Jahren kannst du den Pass reaktivieren, sofern er verfügbar ist. Bleibt ein Kind im Sondertarif, wende dich an die Information am Haupteingang.',
          action: 'Zum ResortPass-Ratgeber',
          alt: 'Das Europa-Park-Schild über dem Haupteingang',
          source: 'https://www.europapark.de/de/resortpass/faq',
        },
        fr: {
          topic: 'ResortPass',
          headline: 'Renouveler son pass',
          lead: 'Même si le ResortPass est épuisé, tu peux généralement le renouveler pendant les 14 derniers jours de sa validité.',
          question: 'Et après son expiration ?',
          answer: 'Tu peux réactiver ton pass dans les deux ans, sous réserve de disponibilité. Si ton enfant conserve le tarif spécial, adresse-toi au point d’information à l’entrée principale.',
          action: 'Lire le guide ResortPass',
          alt: 'L’enseigne Europa-Park au-dessus de l’entrée principale',
          source: 'https://www.europapark.de/fr/resortpass/faq',
        },
        en: {
          topic: 'Pass renewals',
          headline: 'When passes sell out',
          lead: 'Even if the ResortPass is sold out, you can usually renew your valid pass during the last 14 days before it expires.',
          question: 'What if my pass has expired?',
          answer: 'You can reactivate your pass within two years, subject to availability. If your child is staying on the special rate, visit the information desk at the main entrance.',
          action: 'Read the ResortPass guide',
          alt: 'The Europa-Park sign above the main entrance',
          source: 'https://www.europapark.de/en/resortpass/faq',
        },
      },
    },
  ];
  return stories.filter(({ validUntil }) => !validUntil || today <= validUntil);
}
