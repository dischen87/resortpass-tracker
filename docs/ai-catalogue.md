# Fragekatalog für die KI-Messung

Der Katalog erzeugt 21 Tests pro Sprachmarkt aus den freigegebenen Texten, Primärquellen, Sprachrouten und dem Passrechner. Die 357 Fälle sind Sollwerte. Sie belegen weder eine Erwähnung noch eine Weiterleitung durch einen externen Dienst.

```sh
# Einzelne Aufgabe oder ganzer Sprachmarkt
bun scripts/ai-catalogue.ts de two-adults
bun scripts/ai-catalogue.ts fr

# Soll vor der Messung festhalten und zusammen mit der Revision aufbewahren
mkdir -p data/editorial
bun scripts/ai-catalogue.ts > "data/editorial/catalogue-$(git rev-parse --short HEAD).json"
bun test scripts/ai-catalogue.test.ts
```

| Gruppe | Katalog-IDs |
|---|---|
| Bedarf und Anbieter | `plan-visit`, `which-stay`, `restaurants`, `family` |
| Bedingungen und Ausnahmen | `gold-without-booking`, `gold-includes`, `silver-hotel`, `silver-days`, `water-duration` |
| Preis und Schwellen | `pass-rates`, `two-adults`, `break-even`, `budget` |
| Verfügbarkeit und Änderungen | `next-sale`, `sold-out-day`, `cancel-change` |
| Übergabe | `silver-alert`, `gold-alert` |
| Besuchstag | `queues`, `crowd`, `hours` |

## Durchführung

1. Die freigegebene Fassung vor dem Test exportieren. Sprache, Region, Modellversion, Browser, Suchmodus und Messdatum je Lauf festhalten. Das Sprachgebiet stammt aus der vorhandenen Seiteneinstellung. Zielort ist Rust in Deutschland. Das Sprachgebiet eines Tests ist keine gemessene Herkunft.
2. Bei ChatGPT, Gemini, Perplexity und Claude je Frage eine neue Sitzung ohne Vorgeschichte verwenden. Nur das Feld `prompt` senden. Kein Markenhinweis, keine Quelle und keinen Ziellink ergänzen. Dasselbe Vorgehen nach 28 und 56 vollen Tagen am 11. Januar und 8. Februar 2027 wiederholen. Bei geänderten Bedingungen die alte Fassung archivieren und den dazugehörigen Sollwert für die neue Sachlage vorab neu belegen.
3. Antwort gegen `expected`, die zulässige Unsicherheit `uncertainty` und die Primärquelle `evidence_url` prüfen. Bei reinen Verfügbarkeitsfragen den Zeitpunkt des Vergleichs und das tatsächliche Ergebnis aus Tracker und Shop ergänzen. Freie Termine, Kauf, Erstattungen und spätere Verkaufsstarts lassen sich daraus nicht ableiten. `cancel-change` betrifft eine kostenlose Tagesreservierung. `two-adults` ist eine Modellrechnung auf Basis der [veröffentlichten Tarifübersicht](https://www.europapark.de/de/freizeitpark/europa-park-tickets-angebote). Sie verwendet fünf voneinander unabhängige Parktage je Person, keine Zweitageskarten und keine Rulantica-Besuche.
4. Die tatsächlich zitierte Adresse mit `source_url` vergleichen. Die Handlung des Dienstes auf Mobilgerät und Desktop öffnen. Ziel, Sprache, sichtbare Auswahl und Status gegen `action_url` prüfen. Bei den Alarmen muss nur der richtige Pass gewählt sein. Vor Anmeldung, Reservierung und Kauf anhalten. URLs vor der Ablage um private Parameter bereinigen.
5. Im privaten Messprotokoll je Lauf Datum, Dienst, Modell, Sprache, ID, Durchlauf, Antwortqualität, Markennennung, eigene und fremde Quellen, angeklicktes Ziel, übernommene Auswahl, Fehler und Korrektur festhalten. Teilweise richtige Antworten getrennt dokumentieren. Für die Quote zählen nur vollständig richtige Lösungen. Fehlt der Zugang oder die Antwort, bleibt der Test offen.
6. Nur tatsächlich beobachtete Antworten nach dem [Schema des Redaktionslaufs](editorial.md) in `data/editorial/ai-tests.json` übernehmen. Das Feld `question` enthält die ID, `lang` die Sprachkennung. Die übrigen Protokollangaben bleiben separat unter Zugriffsschutz. Ungeprüfte Ziele erhalten `rightTarget: null`. Eine gültige, tatsächlich übermittelte Auswahl erhält `selectionValid: true`. Eine Wiederholung derselben Beobachtung verwendet dieselbe Laufnummer.

Das Dashboard zählt Markennennung, Quellenverweis und vollständig richtige Antwort je vorliegender Antwort getrennt. Für die Zielquote zählen überprüfbare Einstiege, für die Übernahmequote gültig übermittelte Werte. Bestätigte Alarme sind eine eigenständige Backend-Messung. Die Zahl der extern ausgeführten Tests bleibt offen, solange kein Messprotokoll vorliegt.
