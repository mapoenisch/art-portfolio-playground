# Design-Prüfbericht, zweiter Lauf: `entwurf-homepage/`

Stand: 25.12.2026, `main` nach Pull Request 5. Der erste Lauf steht in `pruefbericht-design-2026-12-25.md`. Die Nummern laufen von dort weiter. Der Prüflauf selbst änderte nichts an der Seite; danach wurden 24 bis 38 behoben (siehe „Stand der Behebung“). Punktzahlen und Zeilennummern gelten für die Zeit davor.

**Schweregrade:** P1 = vor der Übernahme beheben · P2 = im nächsten Durchgang · P3 = Feinschliff.

## Ergebnis auf einen Blick

| Lauf | Erster Lauf | Jetzt |
| --- | --- | --- |
| Impeccable Audit (Technik) | 14 von 20 | **16 von 20**, „gut“ |
| Impeccable Critique (Gestaltung) | 25 von 40 | **30 von 40**, „gut“ |
| Walkthrough | 2 von 6 Schritten | **3 von 6 Schritten** |
| axe, 11 Ansichten in 2 Größen | nicht gelaufen | 1 kleiner Hinweis (siehe Web-Design-Guidelines) |
| Lighthouse Barrierefreiheit / Best Practices | 100 / 100 | 100 / 100 |
| Offene Befunde | 4 × P1, 11 × P2, 8 × P3 | **0 × P1, 6 × P2, 10 × P3** |

Keiner der behobenen Befunde fiel in diesem Lauf wieder auf. Die neuen Befunde betreffen vor allem Tastatur, schnelle Eingaben und Sonderfälle.

## Befunde

### P2: im nächsten Durchgang

| Nr. | Befund | Stelle | Lösung |
| --- | --- | --- | --- |
| 13 | **Kontakt** (bekannt, zurückgestellt): nur „Werk Nr. 7“ statt Titel, kein Weg ohne Mailprogramm. Neu gesehen: Auch erfundene Nummern werden übernommen („Werk Nr. 999“). | `kontakt.js:3` | Titel zeigen, „Adresse kopieren“, nur vorhandene Nummern annehmen |
| 24 | **Der Rundgang verschluckt Eingaben, solange die Kamera fährt.** Drei Tastendrücke direkt nach dem Start und drei Klicks direkt nach Esc blieben ohne jede Wirkung. Stand im ersten Bericht nur in der Emil-Tabelle, ohne Nummer, und blieb deshalb liegen. | `rundgang.js:237` | Eingabe annehmen und die laufende Fahrt zum neuen Ziel umlenken |
| 25 | **„Enter öffnet das Werk“ stimmt nicht immer.** Liegt der Tastaturfokus auf dem Pfeilknopf, geht Enter zum nächsten Bild, statt das Werk zu öffnen. | `rundgang.js:247`, `:464` | „Werk öffnen“ vor einem Bild per Tab erreichbar machen (hat jetzt `tabindex="-1"`) |
| 26 | **Tastatur verliert in „Arbeiten“ den Platz.** Nach dem Schließen eines Werks stimmt die Scrollposition, aber der Fokus liegt auf der Überschrift. Der nächste Tab springt ganz nach oben (gemessen: von 3028 px auf 0). | `arbeiten.js:84` | Fokus auf die Karte des zuletzt gezeigten Werks setzen |
| 27 | **Falsche Meldung bei Suche plus Filter.** Suche „weststrand“, dann Filter „Tiefdruck“: „Kein Werk zu „weststrand“ gefunden.“ Das Werk gibt es, nur im Hochdruck. | `arbeiten.js:55` | „In Tiefdruck kein Werk zu „weststrand““ und Knopf „In allen Werken suchen“ |
| 28 | **„Werk öffnen“ verdeckt am Handy den unteren Bildrand.** Bei Drucken liegt dort oft die Signatur. Im Querformat rückt der Knopf bis an das Schild. | `rundgang.js:382` | Knopf unter das Schild oder neben die Pfeile setzen |

### P3: Feinschliff

| Nr. | Befund | Stelle | Lösung |
| --- | --- | --- | --- |
| 29 | Vergrößertes Bild lässt sich mit der Maus nicht ziehen, nur scrollen | `werkseite.js:168` | Ziehen mit der Maus ergänzen |
| 30 | Zähler springt beim Blättern: 15, 56, 57, 58, 16 von 58. Er zeigt die Werknummer, nicht die Position. | `werkseite.js:85` | „Nr. 15“ ohne „/ 58“ oder echte Position |
| 31 | Nach dem Neuladen beginnt „Arbeiten“ wieder oben. Die Zurück-Taste funktioniert normalerweise (geprüft). | `arbeiten.js:24` | Position in `sessionStorage` merken |
| 32 | „Vergrößern“ ohne Wirkung, wenn das Bild schon in voller Größe passt (Werk 1 bei 2560 px, Werk 7 bei 3840 px Breite) | `werkseite.js:157` | Knopf dann ausblenden |
| 33 | Der Rundgang lädt am Handy alle 58 Bilder (4,6 MB), auch wenn man stehen bleibt | `rundgang.js:153` | Nur Bilder in der Nähe laden, Rest beim Gehen |
| 34 | Pfeiltaste vor einem Bild: 950 ms Fahrt. Schließen der Werkseite dauert mit 300 ms so lang wie das Öffnen. | `rundgang.js:202`, `:497` | etwa 450 ms und 200 ms |
| 35 | Reste im CSS: leere Regel, ungenutzte Animation `hinweis`, ungenutzte Klasse `.uebersicht-link`, Kommentar zur alten Galerie | `stil.css:230–236` | Entfernen |
| 36 | Kontakt: „E-Mail“ bricht als „E-/Mail“ um. Bei Tablet hochkant und Handy quer stehen Überschrift und Text versetzt. | `kontakt.html:40`, `stil.css:42` | Geschützter Bindestrich, oben ausrichten |
| 37 | Alte Adresse `?gruppe=malerei` zeigt alle 58 Werke statt nur Malerei | `arbeiten.js:17` | Stillleben und Portrait zusammen zeigen |
| 38 | Direktlink auf ein Werk im Rundgang wartet auf den 3D-Raum: 5,2 Sekunden bei gebremster Leitung | `rundgang.js:550` | Werkseite sofort zeigen, Raum danach laden |

## Stand der Behebung

Behoben am 25.12.2026 auf dem Branch `fix/pruefbefunde-lauf-2`, geprüft in Chromium. Offen bleibt nur 13 (Kontakt, zurückgestellt).

| Nr. | Umsetzung | Nachgemessen |
| --- | --- | --- |
| 24 | Pfeile, Mausrad und Ziehen lenken die laufende Fahrt um; ein zweiter Klick aufs Bild öffnet es schon während der Fahrt | 3 Tastendrücke direkt nach dem Start: Werk 6 statt Werk 1 |
| 25 | „Werk öffnen“ ist bei Tastaturbedienung immer sichtbar und folgt per Tab auf die Pfeile. Liegt der Fokus auf einem anderen Knopf, heißt der Hinweis „Mit Tab zu „Werk öffnen““ | Tab vom Pfeil führt zum Knopf |
| 26 | Fokus auf der Karte des zuletzt gezeigten Werks, auch nach dem Blättern | Tab danach: Scrollposition bleibt bei 1902 px |
| 27 | „In Tiefdruck kein Werk zu „weststrand“ gefunden.“ mit Knopf „In allen Werken suchen“ | Knopf zeigt 1 Werk |
| 28 | Knopf steht unter dem Schild | 3 Werke in 4 Bildschirmgrößen, kein Bild verdeckt |
| 29 | Ziehen mit der Maus im vergrößerten Bild; Klick verkleinert weiterhin | Ausschnitt folgt der Maus |
| 30 | „Bild 16 von 58“ (Stelle in der Reihe); die Werknummer steht in den Angaben | 15, 16, 17, 18, 19 |
| 31 | Position wird für Neuladen und Zurück-Taste gemerkt, ein Link beginnt oben | 1500 px vor und nach dem Neuladen |
| 32 | Knopf entfällt, wenn das Bild schon in voller Größe passt | Werk 1 bei 2560 px, Werk 7 bei 3840 px |
| 33 | Nur Bilder in Sichtweite laden, der Rest beim Gehen | Handy beim Start: 22 statt 58 Bilder, 1,8 statt 4,6 MB |
| 34 | 450 ms zum nächsten Bild, 650 ms, wenn es gegenüber hängt (halbe Drehung); Schließen 200 ms | 465 und 667 ms |
| 35 | CSS-Reste entfernt | |
| 36 | „Gerne per E-Mail.“ bleibt zusammen, Überschrift und Text auf einer Grundlinie | 5 Größen angesehen |
| 37 | `?gruppe=malerei` zeigt Stillleben und Portrait, beide Knöpfe markiert | 23 Werke |
| 38 | Werkseite erscheint sofort, three.js und Raum laden danach | 1,6 statt 5,2 s bei 1,6 Mbit/s |

Auch der kleine axe-Hinweis (`page-has-heading-one` in `arbeiten.html#werk-7`) ist behoben: Der Werktitel ist dort jetzt die Hauptüberschrift, axe meldet auf allen 11 Ansichten in 2 Größen nichts mehr. Im Rundgang ist der Werktitel bei geöffnetem Werk ebenfalls die Hauptüberschrift, und am Handy bleibt die Hauptüberschrift vor einem Bild für Vorleseprogramme erhalten (im Barrierefreiheitsbaum in Chromium geprüft). Nicht geprüft: echte Handys, Safari, Firefox, Vorleseprogramme.

## 1. Impeccable

⚠️ DEGRADED: single-context (die Critique lief in einem Durchgang statt mit zwei getrennten Prüf-Agenten)

| Audit | Punkte | Wichtigster Befund |
| --- | --- | --- |
| Barrierefreiheit | 3 / 4 | 25, 26 |
| Leistung | 3 / 4 | 33, 38 |
| Farb- und Stilsystem | 3 / 4 | einzelne feste Farben neben den zentralen, z. B. der Fokuston `#bc7137` dreimal |
| Bildschirmgrößen | 3 / 4 | 28, 36; kein seitliches Scrollen bei 320, 390, 640, 820, 844 und 1440 px |
| Saubere Umsetzung | 4 / 4 | nur kleine Reste (35) |

| Critique (Nielsen) | Vorher | Jetzt | Befunde |
| --- | --- | --- | --- |
| H1 Systemstatus | 2 | 3 | 24, 30 |
| H2 Sprache der Nutzer | 3 | 3 | 13 |
| H3 Kontrolle und Freiheit | 2 | 3 | 26, 31 |
| H4 Einheitlichkeit | 2 | 3 | 25 |
| H5 Fehler vermeiden | 3 | 3 | 13 |
| H6 Erkennen statt erinnern | 3 | 3 | 27 |
| H7 Effizienz | 3 | 3 | 24, 34 |
| H8 Reduziert und klar | 3 | 3 | 28 |
| H9 Hilfe bei Fehlern | 2 | 3 | 27 |
| H10 Hilfe | 2 | 3 | 25 |
| **Summe** | **25** | **30** | |

**Stärken:** eigenständiger Galerieraum, ruhige Werkseite, Zurück-Taste und Ladezustand funktionieren jetzt.

**Größte Chance:** Am Computer bleibt „Malerei und Grafik“ auch vor einem Bild das stärkste Element. Am Handy tritt die Überschrift bereits zurück, das würde auch am großen Bildschirm der Kunst helfen.

**Mit den Augen dreier Besucher:** Neulinge stolpern über 24, Tastaturnutzer über 25 und 26, Handynutzer über 28 und 33.

**Detektor:** nur der Cremeton auf sechs Seiten. Er ist bewusst gewählt, also kein Mangel.

## 2. Emil-Design-Eng

| Vorher | Nachher | Warum |
| --- | --- | --- |
| `if(modus === 'gleiten') return;` | Fahrt zum neuen Ziel umlenken | Bewegung muss sich unterbrechen lassen (24) |
| Pfeiltaste: 950 ms | etwa 450 ms | Häufige Tastaturaktionen sollen sofort wirken (34) |
| Werkseite öffnen und schließen je 300 ms | Schließen 200 ms | Das System antwortet schneller, als der Mensch entscheidet (34) |
| Mausziehen im vergrößerten Bild ohne Wirkung | Bild folgt dem Zeiger | Erwartete Geste bekommt eine Antwort (29) |

Gut gelöst: Druckgefühl der Knöpfe, sanftes Vortreten der Bilder, kurze Überblendung bei reduzierter Bewegung, kein `transition: all`.

## 3. UI-UX-Behaves

**audit:** null Treffer. Die mitgelieferten Muster sind überwiegend für React-Bausteine geschrieben und sagen hier wenig aus.

**review:** H1 bis H10 stehen oben. Zustände der Bereiche:

| Bereich | Laden | Leer | Fehler |
| --- | --- | --- | --- |
| Rundgang | vorhanden | entfällt | fehlende Bilder bleiben als leere Rahmen mit Schild stehen, brauchbar |
| Arbeiten | vorhanden | vorhanden, Text teils falsch (27) | entfällt |
| Werkseite | vorhanden | entfällt | Vorschau bleibt stehen, gut |
| Großansicht | vorhanden | entfällt | vorhanden |

**walkthrough:** „Ein Bild im Rundgang finden, ansehen und dazu schreiben“. Annahme: Besucher ohne Vorwissen, am Computer.

| Schritt | Ergebnis | Grund |
| --- | --- | --- |
| 1. Rundgang öffnen | nicht bestanden | Der große Knopf führt zu „Arbeiten“, der Rundgang steht nur im Menü |
| 2. Durch den Raum gehen | nicht bestanden | Wer sofort klickt, sieht keine Wirkung (24) |
| 3. An ein Bild herantreten | bestanden | Bild tritt unter dem Zeiger vor |
| 4. Werk öffnen | bestanden | Hinweis und Übergang sind klar |
| 5. „Zu diesem Werk schreiben“ | bestanden | eindeutiger Knopf |
| 6. E-Mail senden | nicht bestanden | 13 |

**copy-check:** keine störenden Wiederholungen in Überschriften und Knöpfen. „Holzschnitt“ steht unter vielen Karten, das ist eine Sachangabe.

| Jetzt | Vorschlag |
| --- | --- |
| Kein Werk zu „weststrand“ gefunden. (mit Filter) | In Tiefdruck kein Werk zu „weststrand“. |
| Betreff: Werk Nr. 7 | Betreff: Weststrand (Nr. 7) |

**Teil-Skills:** `dialog`, `passive`, `active`, `form` (Suche), `table` (Werkliste) und `tabs` (Werkgruppen) sind eingeflossen. `chart` und `date` passen nicht. `ui-ux-active` und `ui-ux-passive` brachten keine eigenen neuen Befunde.

## 4. Web-Design-Guidelines

```text
rundgang.js
  :237 Animation nicht unterbrechbar
arbeiten.js
  :84  Fokus kehrt nicht zum Auslöser zurück
arbeiten.html
  Werkansicht ohne sichtbare h1 (einziger axe-Hinweis, Stufe „moderate“)
  58 Karten ohne content-visibility (Bilder laden bereits verzögert, daher unkritisch)
werkseite.js
  :168 vergrößertes Bild nicht mit der Maus ziehbar
kontakt.html
  :40  „E-Mail“ ohne geschützten Bindestrich
stil.css, werke.css
  -webkit-tap-highlight-color nicht bewusst gesetzt
index.html, ueber-mich.html, impressum.html, datenschutz.html, 404.html, alle-werke.html
  ohne Befund
```

## 5. Frontend-Design-Agency und Frontend-Design

- **Gestaltungsidee:** „Ausstellung statt Webseite“ trägt weiterhin. Am stärksten im Rundgang, am schwächsten auf „Kontakt“, das am großen Bildschirm fast leer ist.
- **Verwechselbar?** Der Rundgang nicht. Creme und die Beschriftung mit Punkt sind deine Vorgaben und bleiben. Frei wäre nur die Schreibmaschinenschrift für kleine Angaben.
- **Startseite:** zeigt kein Werk und führt nur zu „Arbeiten“. Anregung: ein zweiter Link „Rundgang“ neben „Arbeiten ansehen“.
- **Qualitätstor:** Identität, Zustände und Code bestanden. Kleine Bildschirme fast, offen ist 28.

## Empfohlene Reihenfolge

1. 24 bis 28: Bedienung im Rundgang und in „Arbeiten“
2. 13: Kontaktweg, sobald du ihn angehen willst
3. 29 bis 38: Feinschliff

## Woran man erkennt, dass es behoben ist

1. Drei schnelle Klicks auf den Pfeil direkt nach dem Start führen drei Bilder weiter.
2. Vor einem Bild lässt sich das Werk allein mit Tab und Enter öffnen, auch wenn der Fokus vorher auf einem Pfeil lag.
3. Nach Esc in der Werkansicht liegt der Fokus auf der Karte dieses Werks.
4. Suche „weststrand“ mit Filter „Tiefdruck“ nennt den Filter und bietet alle Werke an.
5. Bei 390 × 844 und 844 × 390 verdeckt kein Knopf ein Bild oder Schild.

## Grenzen der Prüfung

- Nur Chromium mit nachgestellten Größen, keine echten Handys, kein Safari oder Firefox, kein Vorleseprogramm.
- Lighthouse nennt niedrige Leistungswerte (Start 68, Rundgang 51, Arbeiten 88). Start und Rundgang sind verzerrt, weil der Testbrowser vermutlich ohne Grafikkarte zeichnete. Gegenprobe mit Grafikkarte: Die Einfärbung des Startfotos kostet kaum Rechenzeit.
- Bei gebremster Leitung (1,6 Mbit/s) erschien im Rundgang nach 0,9 Sekunden Text, der Raum nach 6,5 Sekunden.
- Die Agency-Recherche nach Vergleichsseiten entfiel, weil geprüft und nicht neu entworfen wurde.
- Punktzahlen und Walkthrough sind Einschätzungen und ersetzen keinen Test mit echten Besuchern. Einen Teil der Verbesserung kann auch die Schwankung zwischen zwei Läufen ausmachen.
