import type { LocaleCode } from '../i18n/locales';

type Lesson = {
  question: string;
  cues: [selection: string, clearSilver: string, confirm: string];
  limit: string;
  action: string;
};

export const alertVideoDate = '2026-12-13';
export const alertVideoSeconds = 12;

// The visible transcript, chapters and WebVTT share their wording and timing.
const lessons: Record<LocaleCode, Lesson> = {
  de: {
    question: 'Wie erhalte ich nur den Alarm für ResortPass Gold?',
    cues: ['Nur Gold auswählen.', 'Silver abwählen, Gold angehakt lassen.', 'Formular absenden und per E-Mail bestätigen.'],
    limit: 'Der Alarm reserviert keinen Pass.', action: 'Nur Gold vorauswählen',
  },
  en: {
    question: 'How do I get alerts for ResortPass Gold only?',
    cues: ['Select Gold only.', 'Untick Silver and leave Gold ticked.', 'Submit the form and confirm by email.'],
    limit: 'An alert does not reserve a pass.', action: 'Preselect Gold only',
  },
  fr: {
    question: 'Comment recevoir une alerte uniquement pour le ResortPass Gold ?',
    cues: ['Sélectionne seulement Gold.', 'Décoche Silver et laisse Gold coché.', 'Envoie le formulaire et confirme par e-mail.'],
    limit: 'L’alerte ne réserve pas de pass.', action: 'Présélectionner Gold uniquement',
  },
  it: {
    question: 'Come ricevo avvisi solo per il ResortPass Gold?',
    cues: ['Seleziona solo Gold.', 'Togli la spunta a Silver e lasciala su Gold.', 'Invia il modulo e conferma via e-mail.'],
    limit: 'L’avviso non prenota un pass.', action: 'Preseleziona solo Gold',
  },
  nl: {
    question: 'Hoe krijg ik alleen meldingen voor ResortPass Gold?',
    cues: ['Kies alleen Gold.', 'Vink Silver uit en laat Gold aangevinkt.', 'Verstuur het formulier en bevestig per e-mail.'],
    limit: 'Een melding reserveert geen pas.', action: 'Alleen Gold vooraf selecteren',
  },
  es: {
    question: '¿Cómo recibo avisos solo para el ResortPass Gold?',
    cues: ['Selecciona solo Gold.', 'Desmarca Silver y deja marcado Gold.', 'Envía el formulario y confirma por correo.'],
    limit: 'El aviso no reserva un pase.', action: 'Preseleccionar solo Gold',
  },
  sv: {
    question: 'Hur får jag aviseringar bara för ResortPass Gold?',
    cues: ['Välj bara Gold.', 'Avmarkera Silver och låt Gold vara valt.', 'Skicka formuläret och bekräfta via mejl.'],
    limit: 'Aviseringen reserverar inget kort.', action: 'Förvälj bara Gold',
  },
  ro: {
    question: 'Cum primesc alerte doar pentru ResortPass Gold?',
    cues: ['Selectează doar Gold.', 'Debifează Silver și lasă Gold bifat.', 'Trimite formularul și confirmă prin e-mail.'],
    limit: 'Alerta nu rezervă un abonament.', action: 'Preselectează doar Gold',
  },
  cs: {
    question: 'Jak dostávat upozornění jen na ResortPass Gold?',
    cues: ['Vyber pouze Gold.', 'Zruš výběr Silver a nech zaškrtnutý Gold.', 'Odešli formulář a potvrď odběr e-mailem.'],
    limit: 'Upozornění nezajišťuje rezervaci karty.', action: 'Předvolit pouze Gold',
  },
  pl: {
    question: 'Jak otrzymywać powiadomienia tylko o ResortPass Gold?',
    cues: ['Wybierz tylko Gold.', 'Odznacz Silver i zostaw zaznaczone Gold.', 'Wyślij formularz i potwierdź zapis e-mailem.'],
    limit: 'Powiadomienie nie rezerwuje karty.', action: 'Zaznacz tylko Gold',
  },
  tr: {
    question: 'Yalnızca ResortPass Gold için nasıl bildirim alırım?',
    cues: ['Yalnızca Gold’u seç.', 'Silver işaretini kaldır, Gold seçili kalsın.', 'Formu gönder ve e-postayla onayla.'],
    limit: 'Bildirim kart ayırmaz.', action: 'Yalnızca Gold’u seç',
  },
  da: {
    question: 'Hvordan får jeg kun besked om ResortPass Gold?',
    cues: ['Vælg kun Gold.', 'Fjern fluebenet ved Silver, og behold Gold.', 'Send formularen, og bekræft via e-mail.'],
    limit: 'Beskeden reserverer ikke et kort.', action: 'Vælg kun Gold på forhånd',
  },
  el: {
    question: 'Πώς λαμβάνω ειδοποιήσεις μόνο για το ResortPass Gold;',
    cues: ['Επίλεξε μόνο Gold.', 'Αποεπίλεξε το Silver και κράτησε το Gold.', 'Στείλε τη φόρμα και επιβεβαίωσε με email.'],
    limit: 'Η ειδοποίηση δεν κάνει κράτηση κάρτας.', action: 'Προεπιλογή μόνο του Gold',
  },
  pt: {
    question: 'Como recebo alertas só para o ResortPass Gold?',
    cues: ['Seleciona apenas Gold.', 'Desmarca Silver e mantém Gold selecionado.', 'Envia o formulário e confirma por e-mail.'],
    limit: 'O alerta não reserva um passe.', action: 'Pré-selecionar apenas Gold',
  },
  nb: {
    question: 'Hvordan får jeg bare varsler om ResortPass Gold?',
    cues: ['Velg bare Gold.', 'Fjern krysset ved Silver og behold Gold.', 'Send skjemaet og bekreft via e-post.'],
    limit: 'Et varsel reserverer ikke et kort.', action: 'Forhåndsvelg bare Gold',
  },
  he: {
    question: 'איך מקבלים התראות רק על ResortPass Gold?',
    cues: ['יש לבחור רק ב־Gold.', 'מסירים את הסימון מ־Silver ומשאירים את Gold.', 'שולחים את הטופס ומאשרים בדוא״ל.'],
    limit: 'ההתראה אינה שומרת כרטיס.', action: 'בחירה מראש ב־Gold בלבד',
  },
  hu: {
    question: 'Hogyan kaphatok értesítést csak a ResortPass Gold bérletről?',
    cues: ['Csak a Gold legyen kijelölve.', 'Vedd ki a pipát a Silver mellől. A Gold marad.', 'Küldd el az űrlapot, majd erősítsd meg e-mailben.'],
    limit: 'Az értesítés nem foglal le bérletet.', action: 'Csak a Gold előzetes kiválasztása',
  },
};

export function alertVideo(lang: LocaleCode) {
  const lesson = lessons[lang];
  const times = [0, 3, 7, alertVideoSeconds];
  const chapters = lesson.cues.map((text, i) => ({
    start: times[i], end: times[i + 1], text,
  }));
  return { ...lesson, chapters };
}

export function alertCaptions(lang: LocaleCode) {
  const timestamp = (seconds: number) => '00:00:' + String(seconds).padStart(2, '0') + '.000';
  return 'WEBVTT\n\n' + alertVideo(lang).chapters.map(({ start, end, text }) =>
    `${timestamp(start)} --> ${timestamp(end)}\n${text}\n`
  ).join('\n');
}
