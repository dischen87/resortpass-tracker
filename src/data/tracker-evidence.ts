import { getLocaleDefinition, type LocaleCode } from '../i18n/locales';

// Frozen, completed UTC month. Reproduce with bun scripts/editorial-evidence.ts.
// Separate per-pass observations, never interpreted as distinct shopping sessions.
export const trackerSample = {
  month: '2026-11',
  checkedAt: '2026-12-13',
  rows: [
    {pass:'silver', label:'ResortPass Silver', total_checks:2876, available_checks:0},
    {pass:'gold', label:'ResortPass Gold', total_checks:2876, available_checks:0},
  ],
} as const;

type Copy = [question:string, finding:string, limit:string, checks:string];
const localized: Record<LocaleCode, Copy> = {
  de: [
    'War der ResortPass im November 2026 erhältlich?',
    'Im November 2026 (UTC) verzeichnete der Tracker für Silver und Gold jeweils {n} auswertbare Shop-Prüfungen. Keine davon zeigte einen kaufbaren ResortPass.',
    'Wir zählen nur eindeutige Ergebnisse je Pass. Kurze Verkaufsfenster zwischen zwei Prüfungen können unbemerkt bleiben. Ein künftiger Verkaufstermin lässt sich daraus nicht ableiten.',
    'Prüfungen',
  ],
  en: [
    'Was the ResortPass on sale in November 2026?',
    'In November 2026 (UTC), the tracker recorded {n} conclusive shop checks for each pass, Silver and Gold. None showed a ResortPass available to buy.',
    'We count only conclusive results for each pass. Short sales between checks can go unnoticed. These observations cannot predict the next sale.',
    'Checks',
  ],
  fr: [
    'Le ResortPass était-il en vente en novembre 2026 ?',
    'En novembre 2026 (UTC), le suivi a relevé {n} résultats exploitables sur la billetterie pour chacune des formules Silver et Gold. Aucun ne signalait de ResortPass disponible à la vente.',
    'Seuls les résultats sans ambiguïté sont comptés pour chaque formule. Une vente brève entre deux contrôles peut passer inaperçue. Ces données ne permettent pas de prévoir la prochaine vente.',
    'Contrôles',
  ],
  it: [
    'Il ResortPass era in vendita a novembre 2026?',
    'A novembre 2026 (UTC) il sistema ha registrato {n} verifiche con esito chiaro sul sito di vendita per ciascuna versione, Silver e Gold. Nessuna ha rilevato un ResortPass acquistabile.',
    'Si contano solo gli esiti certi per ciascun pass. Una vendita breve fra due controlli può sfuggire. I dati non consentono di prevedere la prossima vendita.',
    'Verifiche',
  ],
  nl: [
    'Was de ResortPass in november 2026 te koop?',
    'In november 2026 (UTC) leverden de winkelcontroles voor Silver en Gold elk {n} duidelijke resultaten op. Bij geen van die controles was een ResortPass te koop.',
    'We tellen per pas alleen eenduidige resultaten. Een korte verkoop tussen twee controles kan onopgemerkt blijven. De volgende verkoopdatum valt hieruit niet af te leiden.',
    'Controles',
  ],
  es: [
    '¿Se vendió el ResortPass en noviembre de 2026?',
    'En noviembre de 2026 (UTC), el sistema registró {n} comprobaciones concluyentes en la tienda para cada pase, Silver y Gold. Ninguna mostró un ResortPass disponible para comprar.',
    'Solo contamos resultados claros por pase. Una venta breve entre dos comprobaciones puede pasar inadvertida. Los datos no permiten predecir la próxima venta.',
    'Comprobaciones',
  ],
  sv: [
    'Gick det att köpa ResortPass i november 2026?',
    'I november 2026 (UTC) gav kontrollerna i biljettbutiken {n} tydliga resultat vardera för Silver och Gold. Ingen kontroll visade att det gick att köpa ResortPass.',
    'Vi räknar bara entydiga resultat för varje pass. En kort försäljning mellan kontroller kan gå obemärkt förbi. Uppgifterna säger inget om nästa säljstart.',
    'Kontroller',
  ],
  ro: [
    'A fost ResortPass în vânzare în noiembrie 2026?',
    'În noiembrie 2026 (UTC), sistemul a înregistrat câte {n} verificări cu rezultat clar în magazin pentru Silver și Gold. Niciuna nu a indicat că se putea cumpăra un ResortPass.',
    'Numărăm doar rezultatele clare pentru fiecare abonament. O vânzare scurtă între verificări poate trece neobservată. Datele nu permit estimarea următoarei vânzări.',
    'Verificări',
  ],
  cs: [
    'Byl ResortPass v listopadu 2026 v prodeji?',
    'V listopadu 2026 (UTC) systém zaznamenal u každé varianty, Silver i Gold, {n} kontrol obchodu s jasným výsledkem. Žádná neukázala, že by šlo ResortPass koupit.',
    'Počítáme jen jednoznačné výsledky pro každou variantu. Krátký prodej mezi kontrolami může uniknout pozornosti. Další termín prodeje nelze z údajů předpovědět.',
    'Kontroly',
  ],
  pl: [
    'Czy w listopadzie 2026 można było kupić ResortPass?',
    'W listopadzie 2026 r. (UTC) system odnotował po {n} kontroli sklepu z jednoznacznym wynikiem dla Silver i Gold. Żadna nie wykazała możliwości zakupu ResortPass.',
    'Liczymy tylko jednoznaczne wyniki dla każdego karnetu. Krótka sprzedaż między kontrolami mogła pozostać niezauważona. Dane nie pozwalają przewidzieć kolejnego terminu sprzedaży.',
    'Kontrole',
  ],
  tr: [
    'ResortPass Kasım 2026’da satışta mıydı?',
    'Kasım 2026’da (UTC) bilet mağazasında Silver ve Gold için ayrı ayrı {n} kontrol net sonuç verdi. Hiçbirinde ResortPass satın alma imkânı görülmedi.',
    'Her kart için yalnızca net sonuçları sayıyoruz. İki kontrol arasındaki kısa satışlar gözden kaçabilir. Bu verilerle bir sonraki satış tarihi tahmin edilemez.',
    'Kontroller',
  ],
  da: [
    'Kunne man købe ResortPass i november 2026?',
    'I november 2026 (UTC) gav kontrollen af billetbutikken {n} entydige resultater for hver af de to varianter Silver og Gold. Ingen viste, at man kunne købe ResortPass.',
    'Vi tæller kun entydige resultater for hvert kort. Et kort salg mellem to kontroller kan gå ubemærket hen. Tallene kan ikke forudsige næste salgsdato.',
    'Kontroller',
  ],
  el: [
    'Ήταν διαθέσιμο το ResortPass για αγορά τον Νοέμβριο του 2026;',
    'Τον Νοέμβριο του 2026 (UTC) καταγράφηκαν {n} έλεγχοι με σαφές αποτέλεσμα στο κατάστημα για κάθε τύπο κάρτας, Silver και Gold. Κανένας δεν έδειξε δυνατότητα αγοράς ResortPass.',
    'Μετράμε μόνο τα σαφή αποτελέσματα ανά κάρτα. Μια σύντομη περίοδος πώλησης μεταξύ ελέγχων μπορεί να περάσει απαρατήρητη. Τα στοιχεία δεν προβλέπουν την επόμενη πώληση.',
    'Έλεγχοι',
  ],
  pt: [
    'O ResortPass esteve à venda em novembro de 2026?',
    'Em novembro de 2026 (UTC), o sistema registou {n} verificações conclusivas na bilheteira para cada passe, Silver e Gold. Nenhuma indicou que fosse possível comprar um ResortPass.',
    'Contamos apenas os resultados claros de cada passe. Uma venda breve entre verificações pode passar despercebida. Os dados não permitem prever a próxima venda.',
    'Verificações',
  ],
  nb: [
    'Var ResortPass til salgs i november 2026?',
    'I november 2026 (UTC) ga kontrollene av billettbutikken {n} entydige resultater for hver av variantene Silver og Gold. Ingen viste at det var mulig å kjøpe ResortPass.',
    'Vi teller bare entydige resultater for hvert kort. Et kortvarig salg mellom to kontroller kan gå ubemerket hen. Tallene kan ikke forutsi neste salgsdato.',
    'Kontroller',
  ],
  he: [
    'האם היה אפשר לקנות ResortPass בנובמבר 2026?',
    'בנובמבר 2026 (UTC) נרשמו בחנות הכרטיסים {n} בדיקות עם תוצאה ברורה לכל אחד מסוגי המנויים, Silver ו־Gold. אף בדיקה לא הראתה שאפשר לקנות ResortPass.',
    'נספרות רק תוצאות ברורות לכל מנוי. מכירה קצרה בין בדיקות עלולה לחמוק מהמעקב. אי אפשר לחזות את מועד המכירה הבאה לפי הנתונים האלה.',
    'בדיקות',
  ],
  hu: [
    'Lehetett ResortPasst vásárolni 2026 novemberében?',
    '2026 novemberében (UTC) a jegyáruház ellenőrzése Silver és Gold esetén is {n} egyértelmű eredményt adott. Egyik sem jelezte, hogy ResortPasst lehet vásárolni.',
    'Csak az egyértelmű eredményeket számoljuk bérlettípusonként. Két ellenőrzés között egy rövid értékesítés észrevétlen maradhat. Az adatokból nem jósolható meg a következő értékesítés ideje.',
    'Ellenőrzések',
  ],
};

export function trackerEvidence(lang:LocaleCode) {
  const [question, text, limit, checks] = localized[lang];
  const count = trackerSample.rows[0].total_checks.toLocaleString(getLocaleDefinition(lang).bcp47);
  const finding = text.replace('{n}', count);
  return {question, finding, limit, checks, answer:finding + ' ' + limit};
}
