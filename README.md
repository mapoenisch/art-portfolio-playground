# Art-Portfolio – Christiane Pönisch

Portfolio-Website „Malerei und Grafik“. Statisches HTML, CSS und JavaScript ohne Build-Schritt.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `site/` | die Website (Seiten `index.html`, `arbeiten.html`, `ueber-mich.html`, `kontakt.html`; Skripte `seite.js` für das Menü, `lupe.js` für die Großansicht, `arbeiten.js`, `ueber-mich.js`, `uebergang.js` für den Übergang von der Startseite zu den Arbeiten mit GSAP aus `gsap/`; Werkdaten in `werke.js`; `stil.css`, `galerie-ohne-js.html`, `bilder/`) |
| `entwurf-rundgang/` | zweiter Entwurf neben `site/`: 3D-Rundgang nach dem MotionSites-Design „Zestwell“. Nutzt Bilder und `werke.js` aus `site/`, deshalb vom Projektordner aus starten: `python3 -m http.server 8790`, dann `http://127.0.0.1:8790/entwurf-rundgang/`. three.js und Schriften kommen derzeit von externen Servern. |
| `entwurf-homepage/` | dritter Entwurf: Kopie der Original-Homepage (Stand `live/main` 909643c) mit Rundgang, Arbeiten- und Werkseiten, Suche und Schriften aus `entwurf-rundgang/`. Eigenständiger Ordner mit eigenen Bildern: `python3 -m http.server 8790`, dann `http://127.0.0.1:8790/entwurf-homepage/`. three.js und Schriften liegen lokal bei. Nach Änderungen an `werke.js`: `python3 scripts/homepage_karten.py`. Prüfstand und Schritte für den Umzug: `docs/pruefbericht-entwurf-homepage.md`. |
| `portfolio.config.json` | alle Antworten, Werkgruppen, offene Punkte und die Zuordnung Bildnummer → Originalfoto |
| `scripts/` | Bildoptimierung und Erzeugen der statischen Ersatzgalerie |
| `rohfotos/` | Originalfotos, nur lokal (nicht in Git, **separat sichern**) |

## Website ansehen

```bash
python3 -m http.server -d site 8000
```

Dann <http://localhost:8000> öffnen.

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
4. Die Detailbilder nach `site/bilder/` und die Vorschauen nach `site/bilder/vorschau/` kopieren. Pro Werk denselben Basisnamen verwenden. Es gilt `Nummer-Titel-Jahr`, z. B. `1-Paar-1999`, ohne Angaben `5-ohne-Titel-u-Jahr` (Umlaute als ae, oe, ue). Das Rohfoto trägt denselben Namen. Neue Werke brauchen die nächste freie Nummer ihrer Position; dahinter liegende Werke werden neu nummeriert.
5. In `site/werke.js` die Nummer als `id`, die Spalte der dreispaltigen Ansicht als `spalte` (1–3), den Basisnamen als `dateiname` und die tatsächlichen Abmessungen von Detailbild und Vorschau eintragen. `detail_webp` bzw. `vorschau_webp` setzen, wenn WebP für die jeweilige Größe ausgeliefert werden soll. Die Zuordnung zum Rohfoto in `portfolio.config.json` unter `bilder.nummern` ergänzen.

6. Die JavaScript-unabhängige Ersatzgalerie nach Änderungen an `werke.js` aktualisieren:
   ```bash
   python3 scripts/galerie_fallback.py
   ```
   `python3 scripts/galerie_fallback.py --check` prüft, ob die Ersatzgalerie aktuell ist. Für das Ausliefern der Website ist kein Build-Schritt notwendig.

Titel, Jahr, Maße, Technik und motivbezogene Alternativtexte stehen in `site/werke.js`.

## Gestaltung

- Schrift: lokal eingebundene Source Serif 4 für Überschriften, serifenlose Systemschrift für die übrigen Texte.
- Die Startseite füllt genau eine Bildschirmhöhe und liegt als Blatt über den Arbeiten. Ein Scrollen löst den Übergang aus; er dauert immer 1,1 Sekunden (`DAUER` in `site/uebergang.js`); das Tempo bestimmt `KURVE`. Passt der Text nicht auf den Bildschirm, stehen beide Teile normal untereinander.
- Nummern laufen je Gruppe spaltenweise von oben nach unten, bezogen auf die dreispaltige Ansicht.
- Beschriftung: „Nummer · Titel, Jahr“, darunter „Breite x Höhe · Technik“.
- Werklisten: drei Spalten ab 900 px nutzbarer Breite, zwei ab 540 px, darunter eine. Mobiles Menü bis 760 px.
- Großansicht immer unbeschnitten, bedienbar mit Pfeiltasten und Escape.
- Bei reduzierter Bewegung bleiben kurze Überblendungen und Farbrückmeldungen erhalten.
- Suchmaschinen sind ausgeschlossen (`noindex`), solange Platzhalter enthalten sind.

Offene Inhalte stehen in `portfolio.config.json` unter `offene_punkte`.

Für Arbeiten mit einem KI-Agenten gibt es den global installierten Skill `art-portfolio`.
