# Parkmeldungen, Öffnungszeiten und Gold-Alarm

## Quellenprüfung am 13. Dezember 2026

Das Team des Trackers betreut die Meldungen. Die Termine und Bedingungen stammen vom Betreiber. Bildnachweise und Lizenzen stehen an den Archivfotos. Die Aufnahme zum Alarm zeigt eine lokale Bedienprobe des Trackers. Sie enthält keine fremden Bilder.

| Frage | Primärbeleg | Beobachtung und Grenze |
| --- | --- | --- |
| Wann öffnet und schliesst der Park? | [Saisons und Öffnungszeiten](https://www.europapark.de/de/freizeitpark/infos/planen-sie-ihren-besuch/europa-park-oeffnungszeiten-saisons) | Reguläre Wintertage 11–mindestens 19 Uhr, Sommertage 9–mindestens 18 Uhr. Die bis zu sieben kommenden Tage stammen aus der bereits vorhandenen Ansicht von ParkQueueTimes. Eine Lücke im Feed bleibt ungeklärt. |
| Wer darf am Saisonende hinein? | [Winter am Europa-Park](https://www.europapark.de/de/freizeitpark/infos/planen-sie-ihren-besuch/winterzauber-im-europa-park) | Am 24. und 25. Dezember 2026 geschlossen. Letzter regulärer Tag am 9. Januar 2027, am 10. Januar nur auf Einladung oder mit Resortübernachtung, keine ResortPass-Reservierung. |
| Ist eine letzte Fahrt mit Euro-Mir sicher? | [Abschiedsfeier](https://www.europapark.de/de/freizeitpark/goodbye-euro-mir) | Veranstaltung am 9. Januar 2027 nach 30 Saisons angekündigt. Den Fahrbetrieb am Besuchstag prüfen. |
| Kann ich einen abgelaufenen Pass verlängern? | [FAQ zur Reaktivierung](https://www.europapark.de/de/resortpass/faq) | Verlängerung normalerweise in den letzten 14 Gültigkeitstagen. Nach Ablauf Reaktivierung innerhalb von zwei Jahren je nach Verfügbarkeit. Bleibt ein Kind im Sondertarif, ist der Schalter am Haupteingang zuständig. |

Die fünf offiziellen Sprachfassungen jeder Quelle wurden über die Sprachverweise des Betreibers ermittelt und per HTTP geprüft. Alle 20 Ziele antworteten mit 200. Der alte deutsche Link zu Öffnungszeiten lieferte 404. Die übrigen zwölf Sprachen führen bei externen Belegen zur gekennzeichneten englischen Fassung. Die Meldungen, Kalender, Antworten und internen Links selbst sind in allen 17 Sprachen lokalisiert.

Die Wintermeldung wechselt am 26. Dezember in der Zeitzone Europe/Berlin zum Saisonende. Das Euro-Mir-Ereignis entfällt am 10. Januar, die Wintermeldung am 11. Januar. Die Redaktion prüft bei Terminänderungen die entsprechenden Antworten in `src/content/opening-hours.ts` und `src/data/park-news-copy.ts` gemeinsam. Öffnungszeiten wöchentlich und nach dem Saisonende prüfen. Die Kontrolltermine der einzelnen Meldungen liegen in `src/data/park-news.ts`. Ein erneuter Build allein ändert das Prüfdatum nicht.

## Videobeitrag für die Website

[Wie erhalte ich nur den Alarm für ResortPass Gold?](https://www.resortpass-europapark.ch/#alert-video) · [Gold vorauswählen](https://www.resortpass-europapark.ch/?pass=gold#benachrichtigung) · [Prüfmethode und Grenzen](https://www.resortpass-europapark.ch/methodik/)

Nur Gold auswählen. Ist auch Silver angehakt, das Häkchen bei Silver entfernen. Zum Aktivieren E-Mail-Adresse eintragen, Formular absenden und per E-Mail bestätigen. Der Alarm reserviert keinen Pass.

| Kapitel | Beleg |
| --- | --- |
| 00:00 · Pass auswählen | Im Ausgangszustand sind beide Pässe markiert. |
| 00:03 · Silver abwählen | In der mobilen Ansicht wurde Silver mit einem echten Klick abgewählt. Nur Gold blieb angehakt. |
| 00:07 · Bestätigung | Die Einblendung erklärt den nächsten Schritt. Die Aufnahme endet vor Versand und Bestätigung. |

Der zwölfsekündige Clip zeigt den relevanten Ausschnitt des Formulars ohne E-Mail-Feld und ohne Ton. Playwright zeichnete im lokalen Build die beiden Ausrichtungen der Ansicht bei 430 × 740 CSS-Pixeln auf. Eine Markierung zeigt den Klick. Externe Aufrufe und Schreibzugriffe waren gesperrt. Die sichtbaren Produktnamen sind für alle Sprachen identisch. FFmpeg erzeugte je eine H.264-Datei mit 120 Bildern und ein Standbild für die beiden Leserichtungen. `ffprobe` bestätigte je 800 × 450 Pixel und 12 Sekunden. Über die Sprache der jeweiligen Seite wählt Astro Untertitel, Kapitel, Transkript, Vorschau und Video aus. Die Beschriftungen stammen zentral aus `src/content/alert-video.ts`.

Bei einer Formularänderung prüft die Entwicklung beide Ansichten erneut und aktualisiert die Aufnahmen unter `public/video/`. Bei geänderter Bestätigung oder geänderten Bedingungen zusätzlich Texte und Untertitel abstimmen. Für YouTube oder einen Newsletter steht der kurze Beitrag samt Beschreibung, Kapiteln und Links bereit. Keine externe Veröffentlichung oder Ansprache. Der Websitezähler `video_started` erfasst einen gestarteten Clip höchstens einmal je dargestelltem Dokument. Er belegt weder eine vollständige Wiedergabe noch ein bestätigtes Abonnement.

## Reproduzierbare Kontrollen

- `bun test src/data/park-news.test.ts src/content/opening-hours.test.ts src/content/alert-video.test.ts` prüft Sprachabdeckung, Termine, Ausnahmen, Grenzzeiten, Fotos, Untertitel, Kapitel und lokale Medien.
- `bun run build` erzeugt 17 Dateien unter `dist/video/*.vtt`. Die Prüffassung entstand in einem separaten lokalen Verzeichnis mit `BUILD_STATUS_OFFLINE=1`, ohne SMTP oder Lizenzdaten.
- Je Sprache die Startseite öffnen. Die drei Meldungen müssen im Dezember in der Seitensprache erscheinen. Die erste führt zum örtlichen Öffnungszeiten-Kalender. Im Abschnitt `#alert-video` die Wiedergabe starten und die drei Untertitel mit dem Transkript vergleichen. Der Link darunter muss den Abschnitt `#benachrichtigung` mit nur einem Haken bei Gold öffnen. Vor dem Absenden stoppen.

Am 13. Dezember bestanden alle sechs Tests mit 960 Einzelprüfungen sowie die Typprüfung. Der isolierte Build erzeugte 358 HTML-Seiten. Im lokalen Chrome-Browsertest bestanden alle 19 Fälle, 17 Sprachen mit 360 Pixel Breite sowie Deutsch und Hebräisch mit 1280 Pixel Breite. Je Fall wurden die drei lokalisierten Meldungen, die Richtung, die internen Sprachpfade, die Videowiedergabe, drei zum Text passende Untertitel und der echte Klick zur Gold-Auswahl geprüft. Kein POST wurde ausgelöst. Der Test belegt die lokale Übergabe. Kampagnenwirkung, externer Videoabruf und Zustellung einer E-Mail lassen sich daraus nicht ableiten.
