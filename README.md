# Art-Portfolio – Christiane Pönisch

Portfolio-Website „Malerei und Grafik“. Statisches HTML, CSS und JavaScript ohne Build-Schritt.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `entwurf-homepage/` | der Entwurf: Kopie der Original-Homepage (Stand `live/main` 909643c) mit 3D-Rundgang (`rundgang.html`), Arbeiten- und Werkseiten und Suche. Bilder, Schriften und three.js liegen lokal bei. Prüfstand und Schritte für den Umzug: `docs/pruefbericht-entwurf-homepage.md`. |
| `portfolio.config.json` | alle Antworten, Werkgruppen, offene Punkte und die Zuordnung Bildnummer → Originalfoto |
| `scripts/` | Bildoptimierung und Erzeugen der festen Werkliste in `arbeiten.html` |
| `rohfotos/` | Originalfotos, nur lokal (nicht in Git, **separat sichern**) |

## Website ansehen

```bash
python3 -m http.server --bind 127.0.0.1 -d entwurf-homepage 8010
```

Dann <http://127.0.0.1:8010> öffnen. Der Rundgang braucht diesen Server, per Doppelklick geöffnet bleibt er leer.

## Neue Werke ergänzen

1. Fotos in einen neuen Ordner unter `rohfotos/` legen, z. B. `rohfotos/neu/`.
2. Einmalig die Umgebung einrichten:
   ```bash
   python3 -m venv .venv
   .venv/bin/pip install -r scripts/requirements.txt
   ```
3. Detailbilder und Vorschauen mit denselben Einstellungen für Zuschnitt und Weißabgleich optimieren. Mit `--padding 0.0` entfällt der Außenrand.
   ```bash
   .venv/bin/python scripts/optimize_artworks.py rohfotos/neu /tmp/portfolio-neu
   .venv/bin/python scripts/optimize_artworks.py rohfotos/neu /tmp/portfolio-vorschau --max-edge 800 --max-kb 100
   ```
4. Die Detailbilder nach `entwurf-homepage/bilder/` und die Vorschauen nach `entwurf-homepage/bilder/vorschau/` kopieren. Pro Werk denselben Basisnamen verwenden. Es gilt `Nummer-Titel-Jahr`, z. B. `1-Paar-1999`, ohne Angaben `5-ohne-Titel-u-Jahr` (Umlaute als ae, oe, ue). Das Rohfoto trägt denselben Namen. Neue Werke brauchen die nächste freie Nummer ihrer Position; dahinter liegende Werke werden neu nummeriert.
5. In `entwurf-homepage/werke.js` die Nummer als `id`, die Spalte der dreispaltigen Ansicht als `spalte` (1–3), den Basisnamen als `dateiname` und die tatsächlichen Abmessungen von Detailbild und Vorschau eintragen. `detail_webp` bzw. `vorschau_webp` setzen, wenn WebP für die jeweilige Größe ausgeliefert werden soll. Die Zuordnung zum Rohfoto in `portfolio.config.json` unter `bilder.nummern` ergänzen.

6. Die feste Werkliste in `arbeiten.html` nach Änderungen an `werke.js` aktualisieren (braucht `cwebp`, falls kleine Vorschaubilder fehlen):
   ```bash
   python3 scripts/homepage_karten.py
   ```
   Die Seite ohne JavaScript, `alle-werke.html`, wird nicht erzeugt und muss von Hand angepasst werden. Für das Ausliefern der Website ist kein Build-Schritt notwendig.

Titel, Jahr, Maße, Technik und motivbezogene Alternativtexte stehen in `entwurf-homepage/werke.js`.

## Gestaltung

- Schriften: lokal eingebunden aus `entwurf-homepage/schriften/`.
- Nummern laufen je Gruppe spaltenweise von oben nach unten, bezogen auf die dreispaltige Ansicht.
- Beschriftung: „Nummer · Titel, Jahr“, darunter „Breite x Höhe · Technik“.
- Werklisten: drei Spalten ab 900 px nutzbarer Breite, zwei ab 540 px, darunter eine. Mobiles Menü bis 760 px.
- Großansicht immer unbeschnitten, bedienbar mit Pfeiltasten und Escape.
- Bei reduzierter Bewegung bleiben kurze Überblendungen und Farbrückmeldungen erhalten.
- Suchmaschinen sind ausgeschlossen (`noindex`), solange Platzhalter enthalten sind.

Offene Inhalte stehen in `portfolio.config.json` unter `offene_punkte`.

Für Arbeiten mit einem KI-Agenten gibt es den global installierten Skill `art-portfolio`.
