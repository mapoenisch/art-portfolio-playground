# Art-Portfolio-Playground – Ideenquelle

**Projektweite Regel:** `AGENTS.md` und `CLAUDE.md` müssen immer denselben Inhalt haben. Übernimm jede Änderung im selben Arbeitsschritt in beide Dateien und prüfe vor Abschluss mit `diff -u AGENTS.md CLAUDE.md`, dass sie identisch sind.

## Aufgabe dieser Repo

Diese Repo ist eine Kopie von `art-portfolio`, der Portfolio-Website „Malerei und Grafik“ von Christiane Pönisch. Sie dient als **Ideenquelle**: Hier entstehen Entwürfe für Gestaltung, Animation und Aufbau. Gute Ideen werden später in `art-portfolio` umgesetzt.

| | Playground (diese Repo) | Haupt-Repo |
| --- | --- | --- |
| Ordner | `Art-Portfolio-playground` | `../Art-Portfolio` |
| GitHub | `mapoenisch/art-portfolio-playground` | `mapoenisch/art-portfolio` |
| Git-Remote in diesem Ordner | `origin` | `live` |
| Zweck | ausprobieren, vergleichen, verwerfen | die echte Website |

**Von hier wird nichts zu Cloudflare deployed.** Entwürfe werden nur lokal angesehen. Veröffentlichung, SEO, Domain, Rechtstexte und Go-live gehören in `art-portfolio`. `go-live-checkliste.md`, `robots.txt`, `sitemap.xml` und die Domain-Angaben hier sind Reste der Kopie und werden nicht gepflegt.

## Git

- Nur nach `origin` pushen. `live` ist die Haupt-Repo und dient hier nur zum Lesen (`git fetch live`). Achtung: Der lokale Branch `main` ist mit `live/main` verknüpft, deshalb beim Push das Ziel immer ausschreiben: `git push origin <branch>`.
- Pull Requests mit `--repo mapoenisch/art-portfolio-playground` anlegen.
- Je Idee ein eigener Branch.

## Mit Ideen arbeiten

- Freies Ausprobieren ist erwünscht: Layout, Schrift, Farben, Übergänge und Bibliotheken dürfen vom Stand der Haupt-Repo abweichen.
- Es gibt genau einen Entwurf: `entwurf-homepage/` (Homepage mit 3D-Rundgang). Ideen direkt dort umsetzen. Einen weiteren Ordner `entwurf-<name>/` nur anlegen, wenn Marc es möchte.
- In `art-portfolio` nur auf ausdrücklichen Auftrag von Marc etwas ändern. Eine Idee dort neu einbauen und an den aktuellen Stand anpassen, keine ganzen Branches oder Dateien übernehmen: Beide Repos entwickeln sich getrennt.
- Bei der Übergabe einer Idee nennen: was sie bewirkt, welche Dateien betroffen sind, welche Bibliotheken sie braucht und was noch offen ist.

## Ansehen

Statisches HTML, CSS und JavaScript, kein Build-Schritt:

```bash
python3 -m http.server --bind 127.0.0.1 -d entwurf-homepage 8010
```

Aufbau, Bildoptimierung und Gestaltungsdetails stehen in `README.md`.

## Regeln, die auch für Entwürfe gelten

- **Nichts erfinden:** Titel, Jahre, Technik, Maße, Biografie und Kontaktdaten kommen von Marc bzw. der Künstlerin. Für die Inhalte ist `art-portfolio` maßgeblich, der Stand hier kann veraltet sein. Fehlt etwas, `[[PLATZHALTER: …]]` setzen.
- `<meta name="robots" content="noindex">` bleibt dauerhaft auf jeder Seite, auch in neuen Entwürfen.
- Die E-Mail-Adresse bleibt verschleiert (Nutzername und Domain getrennt, siehe `entwurf-homepage/kontakt.js`).
- Sichtbarer Text: **Pönisch**. URLs und Dateinamen: **poenisch**.
- Werke immer unbeschnitten in der Großansicht zeigen. Beschriftung: „Nummer · Titel, Jahr“ und „Breite x Höhe · Technik“.
- Bilddateien und Werknummern unverändert lassen (`Nummer-Titel-Jahr`, z. B. `1-Paar-1999.webp`), damit sich Ideen leicht übertragen lassen.
- Tastaturbedienung und `prefers-reduced-motion` bei jeder Animation mitdenken.

## Technische Stolperstellen

- Der Rundgang (`rundgang.html`) lädt three.js als Modul und braucht den lokalen Server; per Doppelklick geöffnet bleibt er leer.
- Alle Skripte mit `defer` laden, `werke.js` und `seite.js` vor `lupe.js` und dem Seitenskript.
- Die Werkliste in `entwurf-homepage/arbeiten.html` wird erzeugt: nach Änderungen an `werke.js` `python3 scripts/homepage_karten.py` ausführen. `alle-werke.html` (Seite ohne JavaScript) von Hand anpassen.
- `rohfotos/` liegt nur lokal (in `.gitignore`) und bleibt außerhalb von `entwurf-homepage/`.
