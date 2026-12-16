# Quellenprüfung vom 16.12.2026

## Umfang und Ergebnis

Im sauberen Ausgangsstand `a68beb17b36c3e68e6751eef1aa6501cb7e0bdc4` waren 25 von 37 Facts fällig und keine der acht Medienprüfungen. Sieben registrierte offizielle Primärquellen sowie die englische Hotelvorteilsseite wurden am Ausführungstag erfolgreich gelesen. Es gab keine Abruffehler. 23 bestehende Facts wurden erneut verifiziert; zwei abgeschlossene Saisonfenster bleiben ohne neue vollständige Bestätigung unverändert.

Belegte Änderungen:

- Der Betreiber kündigt den Parkpreis von 12 EUR nun ab **07.03.2027** an, zuvor ab 20.03.2027. Der vorhandene 10-EUR-Fact endet deshalb am 06.03.2027. Sein unbekannter Beginn bleibt `null`; der heutige Preis wird nicht durch den angekündigten Folgepreis überschrieben.
- Die Rulantica-Öffnungszeitenquelle nennt neue Ausnahmen für 2027. Die beiden Zeit-Caveats enthalten nun die Schließung am 24./25.12.2026 und 2027, Silvesterschluss um 19 Uhr in beiden Jahren sowie die veränderliche Revision vom 15.–26.11.2027. Das nicht mehr veröffentlichte Revisionsfenster vom November 2026 wird nicht als frisch bestätigt übernommen. Die Standardwerte 09:30 und 22:00 bleiben unverändert.
- Ein eigener Winter-Fact erfasst den datierten Hotel-Früheintritt: **10:00 Uhr, 28.11.2026–10.01.2027**. Der Hotelvergleich referenziert diesen statt des abgeschlossenen HALLOWinter-Facts. Öffnungstage, gültiges Ticket, ausgewählte Attraktionen und mögliche Betriebsänderungen bleiben Bedingungen. Dieses Hotelvorteilsfenster verlängert keine Ticket-Tarife.

## Quelle → Fact

| Am 16.12. gelesene Primärquelle | Erneut verifizierte oder neue Datensätze |
| --- | --- |
| [Hotelvorteile (DE)](https://www.europapark.de/de/uebernachten/uebernachtungsmoeglichkeiten/erlebnishotels/vorteile-fuer-hotelgaeste) | `hotel-guests-rulantica-early-entry` (09:00), `hotel-resort-shuttle` (kostenfrei); neuer `hotel-guests-europa-park-early-entry-winter-2026-2027` mit ausdrücklich datiertem Winterfenster. |
| [Hotelvorteile (EN)](https://www.europapark.de/en/overnight/accommodation-options/themed-hotels/advantages-hotel-guests) | Bestätigt Winterfenster und 10 Uhr. Die deutsche Schreibweise „10: Uhr“ wird damit eindeutig zu `10:00` normalisiert. |
| [Europa-Park Tickets](https://www.europapark.de/de/freizeitpark/europa-park-tickets-angebote) | `europa-park-one-day-adult-price-range-2026`, `europa-park-one-day-child-price-range-2026`, `europa-park-two-day-adult-price-range-2026`, `europa-park-two-day-child-price-range-2026`: unveränderte Onlinepreise und Altersgruppen, Tarifzeitraum weiterhin 28.03.2026–09.01.2027. Außerdem `resortpass-silver-adult-price-2026`, `resortpass-silver-reduced-price-2026`, `resortpass-gold-adult-price-2026`, `resortpass-gold-reduced-price-2026` sowie die Grundregel `resortpass-silver-predefined-opening-days`, jeweils unverändert. |
| [Anreise Europa-Park](https://www.europapark.de/de/freizeitpark/infos/planen-sie-ihren-besuch/anreise-zum-europa-park) | `europa-park-standard-parking-price-2026`: 10 EUR unverändert, Folgepreis 12 EUR jetzt ab 07.03.2027; daher Ende des bisherigen Werts 06.03.2027. |
| [Rulantica Tickets](https://www.europapark.de/de/rulantica/tickets-angebote/tickets-angebote) | `rulantica-day-adult-price-range-2026`, `rulantica-day-child-price-range-2026`, `rulantica-evening-adult-price-range-2026`, `rulantica-evening-child-price-range-2026`, `rulantica-moonlight-price-range-2026`: unverändert im Tarifzeitraum 28.03.2026–19.03.2027. Regulärer Einlass 09:30/17:00/19:00 bestätigt. Hotelpreise und veröffentlichte Folgetarife bleiben getrennt. |
| [Rulantica Öffnungszeiten](https://www.europapark.de/de/rulantica/infos/planen-sie-ihren-besuch/rulantica-oeffnungszeiten) | `rulantica-standard-opening-time` und `rulantica-standard-closing-time`: Standardwerte unverändert, neue Ausnahmeinformationen wie oben. Kein festes Gültigkeitsfenster für die Standardzeiten ableitbar. |
| [ResortPass FAQ](https://www.europapark.de/de/resortpass/faq) | `resortpass-validity-period` (ein Jahr; beim Kauf gewählter Beginn innerhalb 14 Tagen), `resortpass-simultaneous-europa-park-reservations` (fünf). Hotelbuchung mit hinterlegter Pass-ID, zusätzliche Silver-Besuchstage einschließlich An-/Abreise und separat zu reservierende Gold-Rulantica-Besuche bleiben bestätigt. |
| [ResortPass Übersicht](https://www.europapark.de/de/resortpass/europa-park-resortpass) | `resortpass-gold-all-opening-days` und `resortpass-gold-rulantica-day-tickets` (zwei persönliche Besuche innerhalb der Passgültigkeit): unverändert, mit Reservierung und Kontingentvorbehalt. |

## Historische und unveränderte Daten

Die Hotelquelle nennt wieder allgemein Sommer-Früheintritt um 08:15 Uhr, datiert aber das konkrete historische Sommerfenster 28.03.–01.11.2026 nicht. Auch das abgeschlossene HALLOWinter-Fenster 02.–27.11.2026 ist durch den aktuellen Winterabschnitt ersetzt. Das belegt keine falschen historischen Werte, erlaubt aber keine vollständige erneute Bestätigung dieser beiden Datensätze. Beide bleiben mit ihren bisherigen Werten, Grenzen und Prüfdaten erhalten und ausdrücklich fällig.

Nur die 23 tatsächlich erneut verifizierten bestehenden Facts erhalten `checkedAt: 2026-12-16` und `nextReviewAt: 2027-01-01`. Der neue Winter-Fact trägt dieselben Prüfdaten. Die nächste Prüfung liegt damit vor dem Ablauf der aktuellen Europa-Park-Tarife und des Winterfensters. Alle zwölf am Ausführungstag nicht fälligen bestehenden Facts bleiben vollständig unverändert. Insgesamt enthält das Register danach 38 Facts.

## Inhalte, Arbeitskopie und Grenzen

Der automatisch generierte Export `/llms-full.txt` übernimmt die aktuellen Fact-Grenzen und Caveats. Der Hotelvergleich zeigt allgemeine lokalisierte Vorteile, keine konkrete Uhrzeit oder Saison; die korrigierten Park-/Ausnahmedaten erscheinen ebenfalls nicht als fest codierte Übersetzung. Daher sind keine Übersetzungsänderungen nötig. Bilder, Credits und globale Guide-/Unterkunfts-Prüfdaten bleiben unverändert. Keine Medienprüfung ist vor 01.07.2027 fällig; es wurden keine Commons-Seiten abgerufen.

Die Prüfung erfolgt in einer isolierten Arbeitskopie auf `codex/editorial-review-2026-12-16`. Das im ursprünglichen Checkout vorhandene uncommittete WIP einschließlich des unfertigen Winterentwurfs bleibt unangetastet. Grundlage sind der genannte Commit und heute gelesene Quellen; es wurde kein WIP-Diff kopiert. Frühere Prüfberichte werden als historische Nachweise nicht umgeschrieben.

Dies ist ein Pflegevorschlag ohne Deployment und ohne externe Nachrichten. Es wird kein Live-Verkaufsstatus aus redaktionellen Quellen abgeleitet. Browserlayout, Barrierefreiheit und Produktionszustand wurden nicht erneut abgenommen.

## Validierung

- `bun test src/data/data.test.ts`: 12 Tests, 1.039 Assertions, keine Fehler.
- `bun run typecheck`: bestanden.
- `bun run build`: 334 Seiten erfolgreich gebaut.
- `bun run verify:static`: 204 Guide-Seiten in 17 Sprachen / zwölf Guides bestätigt.
- `bun run verify:seo`: 334 HTML-Seiten, davon 282 indexierbar und 52 `noindex`; Metadaten, hreflang, strukturierte Daten und Sitemap bestanden.
- Vergleich gegen den festen Ausgangscommit: genau 23 bestehende Facts neu geprüft, davon nur Parkgrenze/-Caveat und zwei Öffnungszeiten-Caveats inhaltlich geändert; alle 14 übrigen bestehenden Facts unverändert. Genau ein neuer Winter-Fact und ausschließlich die zugehörige Unterkunftsreferenz ergänzt/geändert. Medien, Übersetzungen und Guide-Prüfdaten unverändert.
- Der erzeugte Faktenexport enthält für alle 24 neu geprüften/ergänzten Facts exakt die Registerwerte, Grenzen, Prüfdaten, Quellen und Caveats. Nur die beiden historischen Facts bleiben fällig; keine Medienprüfung ist fällig.
- Unabhängige Diff-/Quellenreview und `git diff --check`: bestanden. Die drei WIP-Dateien im ursprünglichen Checkout haben vor und nach der Arbeit identische SHA-256-Prüfsummen.
