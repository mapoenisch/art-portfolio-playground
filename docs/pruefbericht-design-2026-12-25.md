# Design-Prüfbericht: Rundgang-Version (`entwurf-homepage/`)

Stand der Prüfung: 25.12.2026, `main` nach Pull Request 3. Punktzahlen, Befunde und Zeilenangaben beschreiben den Entwurf **vor** den Korrekturen.

## Nachtrag: Stand der Korrekturen

Alle Befunde sind behoben, außer Nr. 13 (Kontakt, zurückgestellt) und Nr. 23 (Startfoto, bleibt auf Marcs Wunsch wie es war). P1 und P2 kamen mit Pull Request 4 in `main`, die P3-Befunde 16 bis 22 liegen auf dem Branch `fix/pruefbefunde-p3`.

| Nr. | Umsetzung | Nachtest |
| --- | --- | --- |
| 1 | Nur die Gruppenknöpfe fangen Klicks ab, nicht die ganze Leiste | Pfeile und Umschalter in 13 Fenstergrößen vollständig klickbar |
| 2 | Ein geöffnetes Werk belegt einen Verlaufsschritt, Schließen geht ihn zurück | „Zurück“ führt nach dem Schließen nicht mehr ins Werk |
| 3 | Vor einem Bild weicht auf kleinen Bildschirmen die Überschrift, Schilder blenden vor Text und Knöpfen aus, Kopfzeile im Querformat mit Hintergrund | Fotos bei 390 × 844, 360 × 640, 844 × 390, 820 × 1180 |
| 4 | Überschrift sofort, dazu „Rundgang wird geladen …“ mit Link zu den Arbeiten | Überschrift nach 0,2 s, Raum bei gebremster Leitung nach 6,7 s |
| 5 | Raum zeichnet sich nach einem Grafikausfall selbst neu | Ausfall simuliert, Raum wieder vollständig |
| 6 | Hinweis auf „Arbeiten“ nach der Umleitung | 3D abgeschaltet, Hinweis erscheint einmal |
| 7 | Vor einem Bild eigener Text für die Tastatur, Bedienung zusätzlich für Vorleseprogramme | Text geprüft |
| 8 | Bild unter Zeiger oder Finger tritt vor, Rahmen wird dunkler, kein Hinweistext | mit der Maus geprüft |
| 9 | Knopf „Vergrößern / Verkleinern“, Tasten Enter, + und −, Lade- und Fehlermeldung mit „Erneut versuchen“ | alle Wege geprüft |
| 10 | Zwei-Finger-Zoom frei, zweiter Finger beendet das Ziehen | Touch simuliert |
| 11 | Statusbereich meldet Nummer, Titel und Jahr beim Blättern | Text geprüft, nicht mit Vorleseprogramm |
| 12 | Durchgehend „Arbeiten“, „Alle Werke ansehen“ im Rundgang entfernt | geprüft |
| 14 | Fokusrahmen im Rundgang in `#79523a` | Farbe geprüft |
| 15 | Bei reduzierter Bewegung 140 ms Überblendung statt hartem Wechsel | geprüft |
| 16 | „Kein Werk zu … gefunden“ mit Knopf „Suche zurücksetzen“ | danach wieder alle 58 Werke |
| 17 | Überall „Zu diesem Werk schreiben“ | geprüft |
| 18 | Klickflächen von Umschalter, Gruppen und Filtern mindestens 44 px hoch, Aussehen am Desktop gleich | gemessen |
| 19 | Filterleiste bleibt am Handy oben, nach einem Wechsel beginnt die Auswahl beim ersten Werk | bei 390 × 844 geprüft |
| 20 | Umschalter und Hauptknopf geben beim Drücken nach | am Umschalter gemessen |
| 21 | Regeln der alten Galerie aus `stil.css` entfernt | 7 weitere Seiten in 2 Größen ohne abweichenden Bildpunkt |
| 22 | Schutzabstand für Aussparungen auf allen Seiten | im Rundgang hoch und quer simuliert |
| 23 | Nicht umgesetzt: Marc behält die langsame Einfärbung über 10 Sekunden bei | entfällt |

**Schweregrade:** P1 = vor der Übernahme beheben · P2 = im nächsten Durchgang · P3 = Feinschliff. P0 (Seite unbenutzbar) kam nicht vor.

## Ergebnis auf einen Blick

| Lauf | Ergebnis |
| --- | --- |
| Impeccable Audit (Technik) | 14 von 20, „gut“ |
| Impeccable Critique (Gestaltung) | 25 von 40, „brauchbar, mit klaren Schwächen“ |
| Lighthouse (Rundgang, Werkseite) | Barrierefreiheit 100, Best Practices 100; einziger Abzug ist das gewollte `noindex` |
| UI-UX-Behaves Walkthrough | 2 von 6 Schritten ohne Einwand |
| Summe Befunde | 4 × P1, 11 × P2, 8 × P3 |

Der Entwurf hat eine eigene Idee: Der gebogene Galeriegang mit gerahmten Werken und Schildern passt zu genau dieser Künstlerin. Die Schwächen liegen in der Bedienung des Rundgangs, nicht in der Gestaltung.

## Befunde

### P1: vor der Übernahme beheben

| Nr. | Befund | Stelle | Lösung |
| --- | --- | --- | --- |
| 1 | **Die Pfeile reagieren nur auf der unteren Hälfte.** Die unsichtbare Fläche der Gruppenleiste liegt über den Pfeilen und teils über „Rundgang / Liste“. Bei 1440 × 900 gehen Klicks auf die obere Hälfte samt Mitte ins Leere. Betrifft alle gemessenen Desktop-Größen von 1024 bis 2560 px, Handy und Tablet hochkant nicht. | `werke.css:41`, `:42` | Leiste selbst auf `pointer-events: none`, nur ihre Knöpfe auf `auto` |
| 2 | **Zurück-Taste führt im Kreis.** Wer ein Werk schließt und dann im Browser „Zurück“ drückt, landet wieder im Werk. Jedes Weiterblättern erzeugt außerdem einen eigenen Verlaufseintrag. | `rundgang.js:409`, `arbeiten.js:75` | Beim Blättern den Eintrag ersetzen (`replaceState`), beim Schließen im Verlauf zurückgehen |
| 3 | **Texte überlagern sich im Rundgang.** Handy hochkant: Maße des Werks liegen hinter „Tiefdruck“. Handy quer: Bild hinter dem Namen „Christiane Pönisch“, Schild hinter der Überschrift. Tablet hochkant: Schild hinter „Hochdruck“. | `werke.css:128–175`, Kamera `rundgang.js:163–171` | Vor einem Werk Überschrift und Gruppen ausblenden, Kopfzeile im Querformat mit Hintergrund |
| 4 | **Leerer Bildschirm beim Laden.** Bei gebremster Verbindung (etwa 1,6 Mbit/s) blieb der Rundgang rund 8,5 Sekunden leer, nur ein einzelner Strich war zu sehen. | `rundgang.js:460–489`, `werke.css:60` | Überschrift sofort zeigen, dazu „Rundgang wird geladen …“ mit Link zu „Arbeiten“ |

### P2: im nächsten Durchgang

| Nr. | Befund | Stelle | Lösung |
| --- | --- | --- | --- |
| 5 | Verliert der Browser kurz die 3D-Grafik (z. B. Ruhezustand), bleibt der Raum leer, bis man etwas drückt. | `rundgang.js`, keine Behandlung vorhanden | Bei `webglcontextrestored` neu zeichnen |
| 6 | Ohne 3D-Unterstützung wird man kommentarlos zu „Arbeiten“ umgeleitet. | `rundgang.js:467–471` | Dort einen kurzen Hinweis zeigen |
| 7 | Mit der Tastatur ist der Rundgang bedienbar (Pfeile, Enter, Esc), aber nichts verrät es. Nach Enter steht dort „Nochmal klicken“. | `rundgang.js:232–236`, `:394` | Bei Tastaturbedienung passenden Text zeigen: „Enter öffnet das Werk“ |
| 8 | Dass man Bilder im Raum anklicken kann, zeigt nur der Mauszeiger, am Handy gar nichts. | `rundgang.js:353–358` | Ohne Text lösen, weil der Hinweistext bewusst entfernt wurde: Rahmen beim Überfahren leicht aufhellen |
| 9 | In der Großansicht lässt sich nur per Klick vergrößern, nicht per Tastatur. Es fehlen Lade- und Fehlermeldung. | `werkseite.js:104–115` | Knopf „Vergrößern / Verkleinern“, Meldungen wie in `lupe.js` |
| 10 | Im Rundgang ist das Vergrößern mit zwei Fingern abgeschaltet. Ein zweiter Finger lässt das Ziehen springen. | `werke.css:22`, `rundgang.js:334–338` | `touch-action: pinch-zoom`, zweiten Finger ignorieren |
| 11 | Beim Blättern erfährt ein Vorleseprogramm nicht, welches Werk jetzt gezeigt wird. | `werkseite.js:50–75` | Titel und Nummer in einem Statusbereich melden |
| 12 | Vier Namen für dieselbe Seite: „Arbeiten“, „Liste“, „Alle Werke ansehen“, „Alle Arbeiten“. Im Rundgang stehen drei Wege dorthin gleichzeitig. | `rundgang.html:37`, `:49`, `:55` | Durchgehend „Arbeiten“; „Alle Werke ansehen“ im Rundgang weglassen |
| 13 | Kontakt nennt nur „Betreff: Werk Nr. 7“, nicht den Titel. Ohne eingerichtetes Mailprogramm endet der Weg dort. | `kontakt.js:3–8` | „Weststrand (Nr. 7)“ zeigen, Knopf „Adresse kopieren“, Link zurück zum Werk |
| 14 | Der orange Fokusrahmen hat auf dem Boden des Rundgangs nur 2,67 : 1 Kontrast, nötig sind 3 : 1. Auf Creme passt er mit 3,6 : 1. | `stil.css:15` | Im Rundgang dunkler, z. B. `#79523a` |
| 15 | Bei „Bewegung reduzieren“ schaltet der Entwurf alle Übergänge ab, auch sanftes Einblenden. | `werke.css:176–178` | Kurze Überblendung (etwa 140 ms) behalten |

### P3: Feinschliff

| Nr. | Befund | Stelle | Lösung |
| --- | --- | --- | --- |
| 16 | Leere Suche ohne Ausweg-Knopf | `arbeiten.js:42–43` | „Suche zurücksetzen“ |
| 17 | „Zu diesem Werk schreiben“ und „Zu diesem Werk anfragen“ für dasselbe | `rundgang.html:77`, `lupe.js:138` | Einheitlich „schreiben“ |
| 18 | Kleine Klickflächen: „Rundgang / Liste“ 28 px, Gruppen 32 px, Filter am Desktop 36 px hoch. Das Mindestmaß von 24 px ist erfüllt. | `werke.css:38`, `:43`, `:75` | Auf 44 px vergrößern, notfalls unsichtbar |
| 19 | Liste am Handy ist knapp 9.900 px lang, der Filter scrollt weg | `werke.css:156` | Filter oben anheften |
| 20 | Kein Druckgefühl bei Links, die wie Knöpfe aussehen | `werke.css:101`, `:38` | `:active` mit `scale(.97)` |
| 21 | Rund 39 Zeilen in `stil.css` enthalten Regeln der früheren Galerie, die keine Seite mehr nutzt | `stil.css:40–62` u. a. | Entfernen |
| 22 | Kein Schutzabstand für Handys mit Aussparung | alle Seiten | `env(safe-area-inset-*)` in Kopfzeile und Rundgang |
| 23 | Das Foto der Startseite wird erst nach rund 9 Sekunden farbig, viele sehen es nur grau | `stil.css:181–188` | Auf 3 bis 4 Sekunden kürzen |

## 1. Impeccable

### Audit

| Bereich | Punkte | Wichtigster Befund |
| --- | --- | --- |
| Barrierefreiheit | 3 / 4 | Großansicht ohne Tastatur-Zoom (9), Fokuskontrast (14) |
| Leistung | 3 / 4 | flüssig (61 Bilder pro Sekunde auf diesem Mac), aber leerer Start (4); 5,3 MB für den ganzen Rundgang |
| Farb- und Stilsystem | 3 / 4 | Farben überwiegend zentral, Reste alter Regeln (21) |
| Bildschirmgrößen | 2 / 4 | Überlagerungen (3), verdeckte Pfeile (1) |
| Saubere Umsetzung | 3 / 4 | eigenständig und stimmig |

Der automatische Detektor meldet auf jeder Seite nur den Cremeton als typisches KI-Merkmal. Das ist hier **kein Mangel**, weil du Creme bewusst gewählt hast. Dazu kommen zwei einzelne Wörter in letzten Zeilen auf „Über Mich“ (unwichtig).

### Critique

| Heuristik (Nielsen) | Punkte | Befunde |
| --- | --- | --- |
| H1 Systemstatus sichtbar | 2 | 4, 5, 11 |
| H2 Sprache der Nutzer | 3 | 12 |
| H3 Kontrolle und Freiheit | 2 | 2, 10 |
| H4 Einheitlichkeit | 2 | 1, 12, 17 |
| H5 Fehler vermeiden | 3 | 13 |
| H6 Erkennen statt erinnern | 3 | 8 |
| H7 Effizienz | 3 | 7, 19 |
| H8 Reduziert und klar | 3 | 3, 12 |
| H9 Hilfe bei Fehlern | 2 | 6, 9, 16 |
| H10 Hilfe | 2 | 7 |
| **Summe** | **25 / 40** | |

**Stärken:** Übergang vom Bild im Raum zur Werkseite, ruhige Werkseite mit klarer Reihenfolge, vollständige Liste als Alternative zum 3D-Raum.

**Größte Chance:** Im Rundgang ist „Malerei und Grafik“ das stärkste Element, nicht die Kunst. Die Überschrift darf zurücktreten, sobald jemand losgeht.

## 2. Emil-Design-Eng

| Vorher | Nachher | Warum |
| --- | --- | --- |
| Pfeiltaste vor einem Werk: 950 ms Fahrt | etwa 450 ms, mit weichem Auslauf | Tastaturaktionen sollen sofort wirken |
| Pfeile werden während einer Kamerafahrt beim Gehen ignoriert (`rundgang.js:225`) | Eingabe merken und danach ausführen | Verschluckte Klicks fühlen sich kaputt an |
| Werkseite: Ein- und Ausblenden je 300 ms | Ausblenden 200 ms | Schließen darf schneller sein als Öffnen |
| `animation: none !important` bei reduzierter Bewegung | nur Bewegung streichen, Einblenden behalten | Weniger Bewegung heißt nicht keine Rückmeldung |
| `.knopf` und Umschalter ohne Druckzustand | `:active { transform: scale(.97) }` | Knöpfe sollen den Druck spüren lassen |
| Zweiter Finger setzt das Ziehen neu an | weitere Finger ignorieren | Sonst springt der Raum |

Gut gelöst: Das Werk fliegt in 420 ms von seinem Platz auf die Werkseite, eigene Kurven statt Standardwerte, schnelle Pfeildrücke vor einem Werk werden alle mitgezählt.

## 3. UI-UX-Behaves

**audit:** Alle acht mitgelieferten Muster ergaben null Treffer. Das sagt hier wenig, denn sie sind überwiegend für React-Bausteine geschrieben, die es in diesem Projekt nicht gibt.

**review:** H1 bis H10 stehen oben. Zustände der Bereiche:

| Bereich | Laden | Leer | Fehler |
| --- | --- | --- | --- |
| Rundgang | fehlt (4) | entfällt | teilweise (5, 6) |
| Arbeiten | vorhanden | Text da, Ausweg fehlt (16) | entfällt |
| Werkseite | Vorschau zuerst, gut | entfällt | Vorschau bleibt stehen, gut |
| Großansicht | fehlt (9) | entfällt | fehlt (9) |

**walkthrough:** Aufgabe „Ein Bild im Rundgang finden, ansehen und dazu schreiben“. Annahme: Besucher ohne Vorwissen, am Computer.

| Schritt | Ergebnis | Grund |
| --- | --- | --- |
| 1. Rundgang öffnen | nicht bestanden | Der große Knopf der Startseite führt zu „Arbeiten“, der Rundgang steht nur im Menü |
| 2. Durch den Raum gehen | nicht bestanden | Pfeile reagieren nur halb (1) |
| 3. An ein Bild herantreten | nicht bestanden | Nichts zeigt, dass Bilder anklickbar sind (8) |
| 4. Werk öffnen | bestanden | Hinweis erscheint, Übergang ist klar |
| 5. „Zu diesem Werk schreiben“ | bestanden | Eindeutiger Knopf |
| 6. E-Mail senden | nicht bestanden | Nur die Werknummer, kein Weg ohne Mailprogramm (13) |

**copy-check:**

| Jetzt | Vorschlag |
| --- | --- |
| Arbeiten / Liste / Alle Werke ansehen / Alle Arbeiten | Arbeiten |
| Zu diesem Werk anfragen | Zu diesem Werk schreiben |
| Betreff: Werk Nr. 7 | Betreff: Weststrand (Nr. 7) |
| Nochmal klicken öffnet das Werk (nach Enter-Taste) | Enter öffnet das Werk |

**Weitere Teil-Skills:** `dialog`, `passive`, `active`, `form` (Suche), `table` (Werkliste) und `tabs` (Werkgruppen) sind in die Befunde eingeflossen. `chart` und `date` passen nicht, es gibt weder Diagramme noch Datumsfelder.

## 4. Web-Design-Guidelines

```text
rundgang.html
  :43  canvas mit aria-label, aber ohne role="img"
  :92  fokussierbare Fläche ohne Rolle und Namen
rundgang.js
  :409 Verlauf wächst bei jedem Blättern
  :460 kein Ladezustand
werke.css
  :22  touch-action: none sperrt Zwei-Finger-Zoom
  :41  Gruppenleiste verdeckt Bedienelemente
  :176 reduzierte Bewegung schaltet alles ab
stil.css
  :15  Fokusrahmen auf Boden unter 3:1
arbeiten.html
  58 Karten ohne content-visibility (Bilder laden bereits verzögert)
alle Seiten
  env(safe-area-inset-*) fehlt
index.html, ueber-mich.html, kontakt.html, 404.html
  sonst ohne Befund
```

Erfüllt: Beschriftungen, Alternativtexte, Bildmaße, Sprungmarke, sichtbarer Fokus, Filter und Suche in der Adresse, kein `transition: all`, kein gesperrter Seitenzoom.

## 5. Frontend-Design-Agency und Frontend-Design

- **Gestaltungsidee:** „Ausstellung statt Webseite“, ein heller Galerieraum, in dem die Werke die einzige kräftige Farbe tragen. Sie ist im Rundgang klar, in „Arbeiten“ und auf der Werkseite spürbar, auf „Kontakt“ kaum.
- **Verwechselbar?** Creme, Serifenschrift, Schreibmaschinenschrift für Details und Pfeile an Links gelten als typische KI-Kombination. Creme und die Beschriftung mit Punkt sind deine Vorgaben und bleiben. Frei wäre nur die Schreibmaschinenschrift. Der Rundgang selbst ist unverwechselbar.
- **Startseite:** Sie zeigt kein einziges Werk. Sie sollte wie im Original bleiben, deshalb nur als Anregung: ein zweiter Link „Rundgang“ neben „Arbeiten ansehen“.
- **Qualitätstor:** Identität und Code bestanden. Zustände und kleine Bildschirme nicht bestanden, wegen 3, 4 und 9.

## Empfohlene Reihenfolge

1. Befunde 1 bis 4
2. Befunde 5 bis 11 sowie 14 und 15 (Rundgang und Großansicht robust machen)
3. Befunde 12, 13, 16 und 17 (Texte und Kontaktweg)
4. Rest

## Woran man erkennt, dass es behoben ist

1. Bei 1024 bis 2560 px Breite löst jeder Punkt der beiden Pfeile einen Schritt aus.
2. Nach dem Schließen eines Werks führt „Zurück“ nicht wieder in dieses Werk.
3. Bei 390 × 844, 844 × 390 und 820 × 1180 überlagert kein Text einen anderen.
4. Bei langsamer Verbindung steht innerhalb einer Sekunde nach dem Laden der Seite sichtbarer Text im Rundgang.
5. Allein mit der Tastatur lässt sich ein Werk finden, öffnen, vergrößern und schließen.

## Grenzen der Prüfung

- Getestet in Chromium mit nachgestellten Bildschirmgrößen und Touch, nicht auf echten Handys und nicht in Safari oder Firefox.
- Vorleseprogramme wurden nicht praktisch getestet, nur Aufbau und Beschriftungen.
- Critique lief in einem Durchgang statt mit zwei getrennten Prüf-Agenten. Die Sichtprüfung kam vor dem Detektor, die Einschätzungen sind trotzdem weniger unabhängig.
- Der Agency-Skill sieht eine Recherche nach Vergleichsseiten vor. Sie entfiel, weil hier geprüft und nicht neu entworfen wurde.
- Punktzahlen und Walkthrough sind Einschätzungen und ersetzen keinen Test mit echten Besuchern.
