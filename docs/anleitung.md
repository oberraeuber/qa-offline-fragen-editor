# Anleitung: QA-Offline-Fragen-Editor

Stand: 2026-12-20 18:25 (Editor-Version 7); ergänzt 2026-12-20 19:49 (Editor-Version 8: Import aus CSV/Excel, Wahr/Falsch-Fragen); ergänzt 2026-12-23 15:53 (Editor-Version 9: Buchstaben entfernen, Rückgängig, Anhängen, Vergleichen, Drucken, Export); ergänzt 2026-12-23 16:08 (Editor-Version 10: Musterlösung drucken)

Der Fragen-Editor zeigt Quizacademy-Exporte im JSON-Format an, ohne dass du dich bei Quizacademy anmelden musst. Du kannst die Inhalte bearbeiten, umsortieren, damit üben und wieder als JSON speichern.

Er verarbeitet vier Exportarten:

- **Quiz** (`qa-quiz-….json`, enthält `questions` und `"meta:importType": "quiz"`)
- **Karteikartenstapel** (`qa-flash-card-stack-….json`, enthält `cards`)
- **Prüfung** (`qa-exam-….json`, enthält `questions` und Prüfungs-Einstellungen wie `pin_code`). Der Editor zeigt dann „Prüfung“ an, weist darauf hin, dass Quizacademy die Datei nur als neue Prüfung importiert, und schlägt beim Speichern `qa-exam-…` vor.
- **Live-Event** (`qa-live-event-….json`, enthält nur `name` und `questions`). Der Editor schlägt beim Speichern `qa-live-event-…` vor und weist darauf hin, dass der Import in Quizacademy noch nicht getestet ist.

## 1. Starten

Es gibt zwei Wege:

- **Im Browser:** <https://oberraeuber.github.io/qa-offline-fragen-editor/> öffnen. Das ist immer die aktuelle Fassung.
- **Als Datei:** [`QA-Fragen-Editor.html`](../QA-Fragen-Editor.html) herunterladen und per Doppelklick im Browser öffnen (Chrome, Edge, Firefox oder Safari). Du brauchst keine Installation, kein Konto und auch kein Internet; ohne Netz fehlen nur Bilder.

Beim Start sind drei Dummy-Fragen geladen. An ihnen kannst du alles gefahrlos ausprobieren.

**Datenschutz:** Die Fragen werden nur im eigenen Browser verarbeitet und nicht hochgeladen. Nachgeladen werden nur Bilder und Videos, die in einer Frage hinterlegt sind (siehe README).

## 2. Datei laden

Du hast drei Möglichkeiten:

- **„Datei öffnen“** in der Kopfleiste anklicken und die Datei auswählen: JSON, CSV oder Excel (`.xlsx`).
- Die Datei per **Drag & Drop** ins Fenster ziehen.
- **„Einfügen“** anklicken und den JSON-Text oder eine kopierte Tabelle in das Feld einfügen. Alternativ mit Strg/⌘+V irgendwo auf der Seite einfügen.

Ist schon eine eigene Datei desselben Typs geöffnet, fragt der Editor, was mit der neuen passieren soll:

| Auswahl | Wirkung |
|---|---|
| **Öffnen** | Ersetzt die geöffnete Datei. Gibt es ungespeicherte Änderungen, steht das dabei. |
| **An „…“ anhängen** | Hängt die Fragen hinten an. Fragen mit gleicher ID oder gleichem Inhalt erkennt der Editor und lässt sie auf Wunsch weg. Angehängte Fragen verlieren ihre Quizacademy-ID und gelten als neu, Tags übernehmen die ID des gleichnamigen Tags. |
| **Mit „…“ vergleichen** | Zeigt die Unterschiede, ohne etwas zu ändern (siehe Abschnitt 13). |

Anhängen und Vergleichen gibt es auch direkt unter **„Mehr ▾“** in der Kopfleiste.

### Import aus CSV oder Excel

Der Editor liest das Tabellenformat, das Quizacademy unter „Fragen hinzufügen → Fragen aus Excel/CSV“ erwartet. Die erste Zeile enthält die Spaltennamen.

| Inhalt | Spalten |
|---|---|
| Fragen | `Text`, `Type`, `Answer1`, `answerResult1` … `Answer6`, `answerResult6`, `Explanation`, `Weblink`, `Source`, `media_id`, `media_url`, `fileExtension`, `uuid`, `Tags` |
| Karteikarten | `Text`, `Answer`, `Explanation`, `Weblink`, `Source`, `media_id`, `media_url`, `fileExtension`, `uuid`, `Tags` |

- **Type:** `Single Choice`, `Multiple Choice` oder `True/False`. Ein unbekannter Typ wird als Single Choice übernommen, mit Hinweis.
- **answerResult:** `correct` oder `incorrect`. Bei `True/False` entscheidet `answerResult1`, ob die Aussage richtig ist; die Antwortfelder dürfen leer bleiben.
- **Tags:** mehrere mit Doppelpunkt trennen, z. B. `C-Lizenz 2027:Kick`.
- **Bilder:** Sind `media_id`, `media_url`, `fileExtension` und `uuid` alle gefüllt, übernimmt der Editor das Bild. Die vier Spalten dürfen auch ganz fehlen (ältere Vorlage).
- **Trennzeichen:** Tabulator, Semikolon (deutsches Excel) oder Komma erkennt der Editor selbst. Zeilenumbrüche in Zellen sind erlaubt, wenn die Zelle in Anführungszeichen steht.
- **Umlaute:** CSV-Dateien dürfen als UTF-8 oder in der Windows-Kodierung gespeichert sein, der Editor erkennt beides.
- **Excel:** Gelesen wird das erste Tabellenblatt.

Anhängen ist praktisch, wenn mehrere Leute Fragen in einer Tabelle sammeln und du sie in ein bestehendes Quiz übernehmen willst. Importierte Fragen haben noch keine Quizacademy-IDs, Quizacademy legt sie beim Import neu an. Gespeichert wird als JSON, z. B. `qa-quiz-<Tabellenname>.json`.

## 3. Aufbau der Oberfläche

| Bereich | Inhalt |
|---|---|
| Kopfleiste | Name des Quiz bzw. Stapels (direkt änderbar), Typ, Hinweis „ungespeichert“, Datei-Aktionen |
| Seitenleiste links | Suche, Tag-Filter, Fragenliste mit Nummer, Kurztext, Tags und Warnhinweisen. Die Breite lässt sich an der Trennlinie zum Hauptbereich mit der Maus ziehen, ein Doppelklick stellt die Standardbreite her. |
| Hauptbereich rechts | Die gewählte Frage in einem der Modi *Vorschau*, *Bearbeiten*, *Übersicht* oder *Reihenfolge* |

**Warnhinweise in der Liste** (rot) machen auf fehlerhafte Fragen aufmerksam:

- „kein Fragetext“
- „<2 Antworten“
- „keine richtige“ (nicht bei Umfragefragen)
- „mehrere richtige bei Single Choice“
- „leere Antwort“
- „Buchstaben unvollständig“ oder „Buchstaben nicht fortlaufend“: Vor den Antworten steht z. B. „b)“ vor „a)“
- „Buchstaben trotz Mischen“: Die Antworten haben „a) b) c)“, werden von Quizacademy aber gemischt
- „Kombination trotz Mischen“: Eine Antwort wie „a und b sind richtig“ wird gemischt
- „Verweis auf fehlende Buchstaben“: Eine Antwort nennt „a und b“, die Buchstaben fehlen aber
- bei Karten zusätzlich „Vorderseite leer“ und „Rückseite leer“

## 4. Vorschau

So sieht die Frage später aus: Der Fragetext wird formatiert dargestellt, die Antworten erscheinen untereinander. Darunter folgen Erläuterung, Quelle, Tags sowie Erstell- und Änderungsdatum.

Über die Schalter in der Werkzeugleiste wählst du, wie die Lösung erscheint:

| Schalter | Wirkung |
|---|---|
| **Mit Lösung** | Die richtige Antwort ist gelb markiert, die Erläuterung ist sichtbar. |
| **Ohne** | Lösung und Erläuterung sind ausgeblendet. |
| **Üben** | Antworten sind anklickbar (siehe Abschnitt 5). |

Mit **‹ ›** oder den Pfeiltasten blätterst du zur vorherigen bzw. nächsten Frage. Ist ein Tag-Filter oder eine Suche aktiv, blätterst du nur durch die Treffer.

## 5. Üben-Modus

**Quizfragen**

1. Eine Antwort anklicken oder die Taste 1–9 drücken.
2. Sofort erscheint die Rückmeldung: **Richtig** oder **Falsch**. Die richtige Antwort wird gelb mit Häkchen markiert, eine falsche Wahl rot mit Kreuz.
3. Danach wird die Erläuterung eingeblendet.
4. Mit **„Nochmal“** wiederholst du die Frage, mit **„Nächste Frage →“** geht es weiter, ebenso mit Enter.

Hat eine Frage **mehrere richtige Antworten**, zeigt der Editor das an. Du wählst dann alle passenden Antworten aus und klickst auf **„Prüfen“** (oder drückst Enter). Als richtig zählt die Frage nur, wenn genau die richtigen Antworten gewählt sind.

**Karteikarten**

1. Die Vorderseite lesen.
2. **„Umdrehen“** anklicken oder die Leertaste drücken.
3. Sich selbst einschätzen: **„Gewusst“** oder **„Nicht gewusst“**.

**Zähler:** Die Anzeige „x / y richtig“ wertet nur den **ersten Versuch** je Frage, ein „Nochmal“ verbessert sie also nicht. Mit „zurücksetzen“ beginnt die Zählung neu. Lädst du eine neue Datei, wird der Zähler ebenfalls zurückgesetzt.

**Fragen mischen:** Mit dem Häkchen kommen die Fragen in zufälliger Reihenfolge. An der Datei ändert das nichts. Antworten mischt der Editor beim Üben, wenn „feste Reihenfolge“ aus ist und keine Buchstaben oder Kombinationsantworten dagegensprechen.

**Nur ein Thema üben:** Erst nach Tag filtern, dann „Üben“.

**Ergebnis:** Nach der letzten Frage (oder jederzeit über „Ergebnis“) siehst du, wie viele beim ersten Versuch richtig waren. Mit **„Nur … falsche wiederholen“** übst du gezielt die übrigen.

## 6. Bearbeiten

Wechsle mit **„Bearbeiten“** (Taste e) in den Bearbeiten-Modus. Links stehen die Eingabefelder, rechts zeigt eine **Live-Vorschau** jede Änderung sofort.

**Quizfragen**

| Feld | Hinweis |
|---|---|
| Fragetext | Markdown, z. B. fette Situationszeile `**Try @ B-3**` |
| Fragetyp | Single Choice, Multiple Choice oder Wahr/Falsch. Bei Wahr/Falsch gibt es keine Antwortfelder, sondern nur die Wahl „Die Aussage ist richtig / falsch“. Wechselst du zurück, kommen die vorherigen Antworten wieder. |
| Antworten | Häkchen „richtig“ setzen (bei Single Choice immer nur eines); ↑ verschiebt die Antwort, × löscht sie, „+ Antwort“ fügt eine hinzu. Fortlaufende Buchstaben „a) b) c)“ passt der Editor beim Verschieben und Löschen an, außer eine Antwort oder die Erläuterung verweist darauf. |
| Feste Reihenfolge | Ist das Häkchen gesetzt, mischt Quizacademy die Antworten nicht |
| Erläuterung | Markdown, z. B. Regelzitat |
| Quelle | z. B. „Regel 2.25.9“ |
| Weblink | Adresse mit `https://`, in der Vorschau anklickbar |
| Tags | Namen eintippen und mit Enter oder Komma bestätigen; bekannte Tags werden vorgeschlagen; × entfernt einen Tag; mehrere Fragen auf einmal taggen: siehe Abschnitt 12 |

**Karteikarten:** Vorderseite, Rückseite, Erläuterung, Quelle, Weblink und Tags.

**Tags ohne Quizacademy-ID** sind gestrichelt umrandet. Das sind Tags, die im Editor neu angelegt wurden. Wählst du stattdessen einen Tag, der in der Datei schon vorkommt, übernimmt der Editor dessen ID.

**Rückgängig**

Mit **↶** und **↷** in der Kopfleiste (oder Strg/⌘+Z und Strg/⌘+Y) nimmst du jede Änderung zurück oder stellst sie wieder her, auch Löschen, Sammel-Tagging und Anhängen. Der Editor merkt sich die letzten 100 Schritte bis zum Laden einer anderen Datei. Solange der Cursor in einem Textfeld steht, gilt für die Tasten das Rückgängig des Browsers.

**Werkzeugleiste**

| Schaltfläche | Funktion |
|---|---|
| ↑ ↓ | Frage um eine Position verschieben |
| Duplizieren | Kopie direkt hinter der aktuellen Frage anlegen. IDs und Zeitstempel werden dabei entfernt, die Kopie gilt also als neue Frage. |
| Löschen | Frage entfernen; der Editor fragt einmal nach. Mit ↶ holst du sie zurück. |
| + Neue Frage / Karte (Seitenleiste) | Leere Frage hinter der aktuellen einfügen; sie hat drei Antwortfelder, die erste ist als richtig vorbelegt |

## 7. Formatierung mit Markdown

Das **?** neben jedem Textfeld blendet eine Kurzhilfe ein.

| Eingabe | Ergebnis |
|---|---|
| `**fett**` | **fett** |
| `*kursiv*` | *kursiv* |
| Enter | neue Zeile |
| Leerzeile | neuer Absatz |
| `- Punkt` | Aufzählung |
| `1. Punkt` | nummerierte Liste |
| `[Text](https://…)` | Link |
| `\| A \| B \|` / `\|:--\|:--\|` / `\| 1 \| 2 \|` | Tabelle (die zweite Zeile trennt Kopf und Inhalt) |

Die Live-Vorschau zeigt, wie der Text dargestellt wird. In Quizacademy kann die Darstellung leicht abweichen, vor allem bei Listen und Links.

## 8. Reihenfolge festlegen

**Per Drag & Drop**

- Fasse eine Frage am Griff **⋮⋮** links in der Zeile an und ziehe sie an die neue Stelle. Eine grüne Linie zeigt die Einfügeposition.
- Das funktioniert in der Seitenleiste und in der Übersicht, auch auf dem Handy per Touch.
- Ziehst du an den oberen oder unteren Rand, scrollt die Liste mit.

**Reihenfolge testen** (Schaltfläche „Reihenfolge“ oder Taste r)

Hier probierst du eine neue Reihenfolge aus, ohne die Fragen sofort umzustellen. Links steht die aktuelle, noch ungespeicherte Reihenfolge, rechts die Spalte „Test“.

- In der Test-Spalte ziehst du Fragen am Griff ⋮⋮ an eine neue Stelle oder nutzt die Knöpfe ⤒ ↑ ↓ ⤓ (an den Anfang, nach oben, nach unten, ans Ende). Verschobene Fragen zeigen ihre alte Nummer, zum Beispiel „vorher 5“.
- Strg+Z (Mac: ⌘+Z) macht den letzten Schritt rückgängig, Strg+Y bzw. ⇧+⌘+Z stellt ihn wieder her. Dasselbe geht mit den Knöpfen „Rückgängig“ und „Wiederholen“. „Test zurücksetzen“ holt die aktuelle Reihenfolge zurück.
- Ein Klick auf eine Zeile markiert dieselbe Frage in beiden Spalten, ein Doppelklick öffnet sie in der Vorschau.
- „Reihenfolge übernehmen“ überträgt die Test-Reihenfolge auf die Fragen. Alternativ den Haken „beim Speichern automatisch übernehmen“ setzen, dann wird erst beim Speichern übernommen.
- Ohne Übernahme bleibt die Test-Reihenfolge nur im Editor. Beim Speichern weist ein Hinweis darauf hin.

**Übersicht** (Schaltfläche „Übersicht“ oder Taste o)

Die Übersicht zeigt alle Fragen als Tabelle mit Nummer, Text, Tags, Antwortanzahl, Buchstaben der richtigen Antwort und Warnhinweisen.

So stellst du eine Reihenfolge nach Themen her:

1. In der **Tag-Wolke** einen oder mehrere Tags anklicken. Die Zahl hinter jedem Tag nennt, wie oft er vorkommt. Ein Klick auf einen Tag in einer Tabellenzeile wirkt genauso.
2. Bei mehreren Tags die Verknüpfung wählen: **oder** zeigt Fragen mit mindestens einem der Tags, **und** nur Fragen mit allen.
3. **„Treffer an den Anfang“** oder **„Treffer ans Ende“** verschiebt alle gefilterten Fragen als Block. Ihre Reihenfolge untereinander bleibt dabei erhalten.
4. Mit dem nächsten Tag wiederholen, bis die Gesamtreihenfolge steht.

Beispiel: Zuerst Try an den Anfang holen, dann FG ans Ende, danach die Feinsortierung per Drag & Drop.

Auch bei aktivem Filter kannst du ziehen. Die Frage landet dann vor der Zielfrage in der Gesamtliste.

**Suche:** Das Suchfeld in der Seitenleiste durchsucht Fragetext, Antworten, Erläuterung, Quelle und Tags. Mehrere Wörter müssen alle vorkommen.

## 9. Speichern

| Schaltfläche | Funktion |
|---|---|
| **JSON speichern** | Lädt die Datei herunter. Geöffnete Dateien behalten ihren Namen, eingefügte bekommen einen Namen passend zum Typ, z. B. `qa-quiz-<Name>.json`. Nach „Speichern unter …“ speichert es in dieselbe Datei (Chrome, Edge) bzw. unter dem neuen Namen. |
| **Speichern unter …** | Fragt nach einem neuen Dateinamen. In Chrome und Edge öffnet sich der Speichern-Dialog mit Ort und Name; in Safari und Firefox gibst du den Namen im Editor ein, die Datei landet im Download-Ordner. |
| **JSON kopieren** | Kopiert den JSON-Text in die Zwischenablage. Ist Kopieren blockiert, erscheint ein Textfeld mit markiertem Inhalt. |

Beim Speichern berechnet der Editor einige Felder neu: `position` (aus der aktuellen Reihenfolge), `num_answers`, `has_explanation` und bei Karten `num_cards`. Leere Erläuterungen und Quellen werden entfernt. Alle anderen Felder, auch IDs und Zeitstempel, bleiben unverändert. Eine Test-Reihenfolge aus dem Modus „Reihenfolge“ (Abschnitt 8) wird nur mitgespeichert, wenn sie übernommen ist oder der Haken „beim Speichern automatisch übernehmen“ gesetzt ist.

**Als Tabelle exportieren** (unter „Mehr ▾“): Excel (`.xlsx`) oder CSV im selben Aufbau wie beim Import. Nimm im Zweifel Excel: Dort sind alle Zellen als Text formatiert, bei CSV macht Excel aus „6.1“ gern ein Datum. IDs, Zeitstempel und die Einstellung „feste Reihenfolge“ passen nicht in die Tabelle, das JSON bleibt deshalb das Original. Ob Quizacademy die exportierten Dateien direkt annimmt, ist noch nicht getestet; im Editor lassen sie sich wieder einlesen.

**Entwurfssicherung:** Ungespeicherte Änderungen hält der Browser automatisch fest, für jede Datei getrennt. Beim nächsten Öffnen bietet der Editor sie zur Wiederherstellung an, bis du sie verwirfst. Das gilt nur für denselben Browser auf demselben Gerät und ersetzt das Speichern nicht. Schließt du den Tab mit ungespeicherten Änderungen, warnt der Browser.

## 10. Tastenkürzel

Die Kürzel wirken, solange kein Eingabefeld aktiv ist.

| Taste | Funktion |
|---|---|
| ← / → (oder k / j) | vorherige / nächste Frage |
| v | Vorschau |
| e | Bearbeiten |
| o | Übersicht |
| r | Reihenfolge testen |
| l | Lösung ein/aus |
| q | Üben |
| 1–9 | Antwort wählen (Üben) |
| Enter | Mehrfachauswahl prüfen, danach nächste Frage (Üben) |
| Leertaste | Karte umdrehen (Üben) |
| Strg/⌘+Z | Rückgängig (im Modus Reihenfolge zuerst die Testschritte) |
| Strg/⌘+Y oder ⇧+Strg/⌘+Z | Wiederholen |

## 11. Grenzen und offene Punkte

- **Re-Import in Quizacademy:** Erprobt ist der Import als Quiz („Quiz importieren“). Neue Tags ohne ID legt Quizacademy dabei an, die Reihenfolge folgt `position` (getestet 18.12.2026). Nicht systematisch getestet ist, wie Quizacademy mit bestehenden Frage- und Antwort-IDs umgeht. Vor dem produktiven Einsatz deshalb einen Testimport in einem Testkurs machen.
- **Prüfungen** lassen sich nur als neue Prüfung importieren. Ein Import in eine bestehende Prüfung scheitert mit der irreführenden Meldung „text – Required / type – Required“ (getestet 17.12.2026). Alternativ als Quiz importieren und daraus in Quizacademy die Prüfung erstellen.
- **Live-Event:** Der Import ist noch nicht getestet.
- **Bilder und Videos** in Fragen: Quizacademy hängt ein Bild als `media`-Block an die Frage (`id`, `uuid`, `file_ext`, `url`). Der Editor zeigt das Bild unter dem Fragetext an, in der Vorschau, in der Live-Vorschau beim Bearbeiten und beim Üben; in der Übersicht markiert „Bild“ solche Fragen. Dafür ist eine Internetverbindung nötig, offline erscheint stattdessen der Link. Der Block wird unverändert mitgespeichert. Beim Import erscheint das Bild, wenn es schon in Quizacademy liegt und der `media`-Block vollständig ist. Neue Bilder musst du einmal in Quizacademy hochladen; per JSON allein geht das nicht. Bilder als Markdown-Link mit öffentlicher Adresse im Text zeigt der Editor in der Vorschau an.
- **Kombinationsantworten** erkennt der Editor an typischen Formulierungen. Ungewöhnliche Umschreibungen können durchrutschen, ein kurzer Blick über die Liste lohnt sich vor einer Prüfung.

## 12. Tagging

Tags setzt du im Bearbeiten-Modus einzeln für jede Frage (siehe Abschnitt 6). In der Übersicht kannst du einen Tag auch bei mehreren oder allen Fragen gleichzeitig setzen oder entfernen.

**Sammel-Tagging (in der Übersicht)**

1. **Fragen auswählen:** Setze das Häkchen in der Checkbox links neben der Nummer. Die Checkbox im Tabellenkopf wählt alle angezeigten Fragen aus oder hebt die Auswahl wieder auf.
2. Im Feld **Sammel-Tagging** einen Tag eintippen oder aus den Vorschlägen wählen.
3. **„+ Tag setzen“** (oder Enter) bzw. **„− Tag entfernen“** anklicken.

Für welche Fragen die Aktion gilt, steht direkt in der Leiste („gilt für …“):

| Situation | Wirkung |
|---|---|
| Fragen ausgewählt | nur die ausgewählten Fragen |
| keine Auswahl, Tag-Filter oder Suche aktiv | alle Treffer |
| keine Auswahl, kein Filter | alle Fragen der Datei |

**Bekannte Tags:** Wählst du einen Tag, der in der Datei schon vorkommt, übernimmt der Editor dessen Quizacademy-ID. Neue Tags haben noch keine ID und erscheinen gestrichelt.

**Keine Doppelungen:** Fragen, die den Tag schon haben, bleiben unverändert; Groß- und Kleinschreibung spielt dabei keine Rolle. Eine Meldung nennt, bei wie vielen Fragen sich etwas geändert hat.

**Rückgängig:** Einen versehentlich gesetzten Tag nimmst du mit ↶ zurück.

**Auswahl leeren:** mit „Auswahl aufheben“. Beim Laden einer anderen Datei wird die Auswahl ebenfalls geleert.

**Tipp:** Erst nach Tag filtern oder suchen, dann ohne Auswahl „+ Tag setzen“ anklicken. So taggst du alle Treffer in einem Schritt.

## 13. Zwei Stände vergleichen

Praktisch für die jährliche Regelprüfung oder wenn jemand eine überarbeitete Fassung zurückschickt.

1. Die eine Datei öffnen, dann **„Mehr ▾ → Mit Datei vergleichen …“** und die andere auswählen.
2. Oben steht, welche Datei als alt und welche als neu gilt. Mit **„Richtung tauschen“** drehst du das um.
3. Die Liste zeigt **geänderte**, **neue** und **entfallene** Fragen. Bei geänderten sind Streichungen rot und Ergänzungen grün markiert, je Feld (Text, Antworten, Erläuterung, Quelle, Tags usw.).
4. **„Unterschiede in der Übersicht auswählen“** wählt die betroffenen Fragen der geöffneten Datei aus, zum Beispiel um sie gesammelt mit „geändert“ zu taggen.

Zugeordnet wird nach Quizacademy-ID, dann nach gleichem Text, zuletzt nach Ähnlichkeit. Der letzte Fall ist gekennzeichnet. Eine andere Position allein zählt nicht als Änderung.

## 14. Antwort-Buchstaben entfernen (für gemischte Prüfungen)

Stehen „a) b) c) d)“ fest im Antworttext, passen sie nicht mehr, sobald Quizacademy die Antworten mischt. **„Mehr ▾ → Antwort-Buchstaben a) b) c) entfernen …“** nimmt sie bei allen Fragen der Datei auf einmal heraus.

1. Die Liste zeigt jede betroffene Frage mit den durchgestrichenen Buchstaben. Über das Häkchen nimmst du einzelne Fragen aus.
2. Fragen **mit Warnung** stehen oben und sind **nicht vorausgewählt**. Gewarnt wird, wenn
   - eine Antwort andere Antworten kombiniert („a und b sind richtig“, „alle genannten“, „keine der genannten“); steht dabei „und ist die Lösung“, ist genau diese Antwort die richtige,
   - Fragetext oder Erläuterung einen Buchstaben nennen („Antwort b ist falsch, weil …“).
3. **„feste Reihenfolge ausschalten“** ist angehakt, damit Quizacademy die Antworten danach wirklich mischt. Fragen mit Kombinationsantwort behalten ihre feste Reihenfolge, auch wenn du sie ankreuzt.
4. Auf Wunsch werden auch Fragen ohne Buchstaben auf „mischen“ gestellt.
5. **„Bei … Fragen entfernen“** anklicken. Mit ↶ machst du alles in einem Schritt rückgängig.

„Team A und Team B“ gilt nicht als Kombination. Fragen mit mehreren richtigen Antworten (Multiple Choice) lassen sich problemlos mischen und lösen keine Warnung aus.

**Tipp:** Kombinationsfragen am besten in Multiple Choice umwandeln: die Antwort „a und b sind richtig“ löschen und a und b als richtig markieren.

## 15. Drucken

**„Mehr ▾ → Drucken / PDF …“** zeigt genau das, was gedruckt wird. Es gibt drei getrennte Ausdrucke:

| Ausdruck | Inhalt |
|---|---|
| **Fragebogen** | Fragen, Antworten und Bilder, auf Wunsch mit Zeile für Name und Datum. Lösungen, Quellen und Erläuterungen sind nie dabei. |
| **Musterlösung** | Derselbe Bogen für Referenten: Richtige Antworten sind angekreuzt, fett und umrahmt, auch in Schwarzweiß erkennbar. Ebenfalls ohne Quellen und Erläuterungen. |
| **Lösungstabelle** | Kurzform mit Nummer und Buchstabe. Nur hier lassen sich Erläuterungen und Quellen dazuschalten. |

Antworten ohne Buchstaben bekommen im Druck automatisch a) b) c). Mit **„Antworten mischen“** gilt dieselbe Mischung für alle drei Ausdrucke. Drucke sie direkt nacheinander: Nach dem Neuladen der Seite oder erneutem Setzen des Häkchens wird neu gemischt.

Gedruckt werden die in der Übersicht ausgewählten Fragen, sonst die Treffer von Filter und Suche, sonst alle. Karteikarten erscheinen als Tabelle mit Vorder- und Rückseite.
