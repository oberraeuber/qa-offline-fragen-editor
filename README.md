# QA-Offline-Fragen-Editor

Ein Editor für Quizacademy-Exporte im JSON-Format, der komplett im Browser läuft. Du kannst Fragen und Karteikarten ansehen, bearbeiten, umsortieren, taggen, damit üben und wieder als JSON speichern. Eine Anmeldung bei Quizacademy brauchst du dafür nicht.

**Editor im Browser öffnen:** <https://oberraeuber.github.io/qa-offline-fragen-editor/>

**Offline nutzen:** [`QA-Fragen-Editor.html`](QA-Fragen-Editor.html) herunterladen („Download raw file“) und per Doppelklick im Browser öffnen. Du brauchst keine Installation und kein Konto.

**Anleitung:** [`docs/anleitung.md`](docs/anleitung.md)

## Funktionen

- Unterstützt Quiz (`qa-quiz-….json`), Karteikarten (`qa-flash-card-stack-….json`), Prüfung (`qa-exam-….json`) und Live-Event (`qa-live-event-….json`). Den Typ erkennt der Editor selbst, und beim Speichern schlägt er den passenden Dateinamen vor.
- Import aus CSV und Excel (`.xlsx`) im Tabellenformat von Quizacademy, als neue Datei oder angehängt an eine geöffnete.
- Fragetypen Single Choice, Multiple Choice und Wahr/Falsch.
- Vorschau mit Markdown-Darstellung und Bildern aus Quizacademy, dazu ein Üben-Modus mit Zähler.
- Bearbeiten mit Live-Vorschau: Fragetext, Antworten, Erläuterung, Quelle und Tags.
- Übersicht mit Tag-Filter und Sammel-Tagging für mehrere oder alle Fragen.
- Reihenfolge per Drag & Drop. Eine Test-Reihenfolge lässt sich mit Rückgängig und Wiederholen ausprobieren, bevor du sie übernimmst.
- Speichern, Speichern unter und Kopieren in die Zwischenablage.
- Ungespeicherte Änderungen sichert der Browser als Entwurf.

## Ausprobieren

Beim Start sind drei Dummy-Fragen geladen. Weitere Beispieldateien liegen in [`beispiele/`](beispiele/).

## Datenschutz

Der Editor verarbeitet die Fragen nur im eigenen Browser. Er lädt keine Fragen hoch und speichert nichts auf einem Server. Den Entwurf hält der Browser lokal vor (localStorage).

Mit Internetverbindung lädt der Editor zwei Dinge von fremden Servern nach:
- Schriftarten von Google Fonts (`fonts.googleapis.com`). Ohne Netz nutzt er die Systemschriften.
- Bilder, die in einer Frage hinterlegt sind, von deren Adresse bei Quizacademy.

Dabei sehen die jeweiligen Server die IP-Adresse des Rechners.

## Hinweise

- Dies ist ein privates Hilfswerkzeug, kein Produkt von Quizacademy.
- Exportiere die Datei vor dem Bearbeiten aus Quizacademy und teste den Import zuerst in einem Testkurs.
- Der Import eines Prüfungs-Exports gelingt nur als **neue** Prüfung. Details stehen in der Anleitung unter „Grenzen und offene Punkte“.

## Versionen

Die Datei hat absichtlich keine Versionsnummer im Namen. Ältere Fassungen findest du in der Git-Historie.

| Version | Datum | Neu |
|---|---|---|
| 8 | 20.12.2026 | Import aus CSV/Excel, Wahr/Falsch-Fragen anzeigen, üben und bearbeiten |
| 7 | 20.12.2026 | Listenbreite ziehbar, Reihenfolge testen mit Rückgängig/Wiederholen, Speichern unter |
| 6 | 18.12.2026 | Typerkennung Quiz, Prüfung, Live-Event, Karteikarten |
| 5 | 18.12.2026 | Prüfungs-Export erkannt |
| 4 | 17.12.2026 | Bilder anzeigen |
| 3 | 17.12.2026 | Sammel-Tagging |

## Lizenz

[MIT](LICENSE). Der Editor enthält [marked](https://github.com/markedjs/marked) (MIT) und [DOMPurify](https://github.com/cure53/DOMPurify) (Apache-2.0/MPL-2.0); die jeweiligen Lizenzhinweise stehen in der HTML-Datei.
