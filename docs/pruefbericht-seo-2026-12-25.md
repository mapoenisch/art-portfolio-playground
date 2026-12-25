# Prüfbericht: SEO, Search Console und KI-Sichtbarkeit

Datum: 25. Dezember 2026. Maßstab: `docs/leitfaden-seo-google-ki-sichtbarkeit.md`, Fall A (Live-Seite) und Fall C (Entwurf ersetzt sie später).

| Geprüft | Stand |
| --- | --- |
| Live-Seite | `https://christiane-poenisch.de`, HTML, CSS, JavaScript, `robots.txt` und Sitemap identisch mit `origin/main` (`eb218a4`) in `art-portfolio` |
| Entwurf | `entwurf-homepage/` in dieser Repo, Commit `f565018`, lokal |

Am Code, bei Cloudflare und in der Search Console wurde nichts geändert.

## Ergebnis

- **Live-Seite:** Die Pflichtpunkte für Google sind erfüllt. Es gibt keinen Fehler, der die Indexierung verhindert. Ein Punkt aus dem Leitfaden ist verletzt: „Arbeiten“ zeigt ohne JavaScript keine Werke.
- **Entwurf:** Er löst dieses Problem. Vor einer Übernahme müssen aber `noindex` entfernt und die Rolle von „Alle Werke“ geklärt werden.

## Live-Seite: was zu tun ist

### 1. „Arbeiten“ meldet Crawlern ohne JavaScript einen Ausfall (Kapitel 5)

Im ausgelieferten HTML von `arbeiten.html` stehen 41 Wörter, kein Werk und der Satz „Die interaktive Galerie ist momentan nicht verfügbar.“ (`site/arbeiten.html:48`). Google führt JavaScript aus und sieht im Test Bilder und Werke. Systeme, die nur das HTML lesen, sehen die Meldung. Sie kommen über den Link auf `alle-werke.html` trotzdem an alle 58 Werke.

**Maßnahme:** Werkliste fest ins HTML schreiben, wie es der Entwurf schon macht. Kleine Zwischenlösung: Meldung neutral formulieren und erst bei einem echten Fehler einblenden.

### 2. Startseite sagt nicht, wer Christiane Pönisch ist (Kapitel 8)

Sichtbar sind Name, „Malerei und Grafik“ und das Warhol-Zitat. „Leipzig“ und „Malerin und Grafikerin“ stehen nur in Beschreibung und strukturierten Daten. Das gilt auch für den Entwurf.

**Maßnahme:** Einen kurzen sichtbaren Satz ergänzen, nur mit bereits bestätigten Angaben.

### 3. Prüfung vor der Veröffentlichung erweitern (Kapitel 14)

`.github/workflows/pruefung.yml` prüft Platzhalter und Werkliste, aber nicht `noindex`, Canonicals, interne Links und Sitemap. Weil `main` mit der Veröffentlichung verbunden ist, könnte ein aus dem Entwurf übernommenes `noindex` unbemerkt online gehen.

**Maßnahme:** Diese vier Prüfungen vor der Übernahme des Entwurfs ergänzen.

### 4. Bing nicht nachweisbar eingerichtet (Kapitel 7)

Es gibt weder Bestätigungsdatei, Meta-Tag noch einen Eintrag in der Checkliste. Ein Import aus der Search Console würde keine Spur hinterlassen, daher bitte im Konto nachsehen. Bing ist für Copilot wichtig.

### 5. Kleinere Punkte

| Punkt | Befund | Empfehlung |
| --- | --- | --- |
| HTTPS-Härtung | HSTS ist aus, die niedrigste erlaubte TLS-Version ist 1.0 | TLS 1.2 als Minimum, HSTS mit kurzer Laufzeit beginnen. Kein Rankinghebel. |
| Link-Vorschau | `og:image:width` und `og:image:height` fehlen | Ergänzen: 2000 × 1508, bei „Über Mich“ 1490 × 1800 |
| `sameAs` | Keine Profile hinterlegt | Erst mit bestätigten Profilen ergänzen |
| Maße in strukturierten Daten | Fehlen bei allen 58 Werken | Offen lassen, bis die geschätzten Maße bestätigt sind |
| Ausstellungen | Orte genannt, keine Jahre | Bei der Künstlerin erfragen |
| `llms.txt` | Live 404, im Entwurf vorhanden | Optional. Google braucht sie nicht. |
| KI-Messbogen | Noch leer | Ausgangswert innerhalb des ersten Monats erfassen |

## Entwurf: vor der Übernahme klären

1. **`noindex` steht auf allen 9 Seiten.** In dieser Repo ist das gewollt. Bei der Übernahme muss es auf Startseite, Arbeiten, Alle Werke, Rundgang, Über Mich und Kontakt weg. Impressum, Datenschutz und 404 behalten es.
2. **„Alle Werke“ ist nicht mehr normal verlinkt.** Die einzigen Links stehen in `noscript` (`arbeiten.html:150`, `rundgang.html:90`). Zugleich zeigt „Arbeiten“ jetzt dieselben 58 Werke im HTML, die Seiten sind inhaltlich fast gleich. Empfehlung: „Arbeiten“ als einzige Werkseite führen, die strukturierten Daten dorthin übernehmen und `alle-werke.html` per 301 weiterleiten. Alternative: behalten und sichtbar verlinken.
3. **Etwas langsamer als die Live-Seite.** Gleiche lokale Umgebung (`wrangler dev`), mobil, je 3 Läufe:

| Seite | Live-Stand | Entwurf |
| --- | --- | --- |
| Startseite | 100 Punkte, LCP 1,7 s | 96 Punkte, LCP 2,7 s |
| Arbeiten | 97 Punkte, LCP 2,6 s | 93 bis 96 Punkte, LCP 2,8 bis 3,2 s |
| Rundgang | gibt es nicht | 87 bis 98 Punkte, LCP 2,3 bis 3,5 s, 2,2 MB |

   Auffälligster Unterschied auf der Startseite sind die Schriften: rund 212 KB statt 15 KB. `newsreader.woff2` allein hat 129 KB. Empfehlung: Zeichensatz auf die benötigten lateinischen Zeichen verkleinern.

Alle bisherigen Adressen gibt es im Entwurf weiterhin mit Status 200. Eine erfundene Adresse liefert 404. Weiterleitungen wegen geänderter Adressen sind nicht nötig.

## Abgleich mit dem Leitfaden (Live-Seite)

| Kapitel | Ergebnis | Beleg |
| --- | --- | --- |
| 2 Domain und Status | bestanden | HTTP und `www` führen in einem 301-Schritt zur Hauptadresse, Parameter bleiben erhalten. Erfundene Adressen liefern 404. |
| 3 Crawling und Sitemap | bestanden | 5 Seiten, alle 200, indexierbar und intern verlinkt. Impressum und Datenschutz mit `noindex` und nicht in der Sitemap. |
| 4 Inhalte und Metadaten | bestanden, kleine Lücken | Titel und Beschreibungen eindeutig, Canonicals stimmen, alle Bilder mit Alt-Text, JSON-LD ist gültiges JSON. Lücken siehe oben. |
| 5 Inhalt im HTML | **Fehler auf „Arbeiten“** | Übrige Seiten bestanden |
| 6 Performance | Labor bestanden | Mobil 99 bis 100 Punkte, LCP 1,0 bis 1,9 s. Desktop 94 bis 100. Zwei einzelne Desktop-Ausreißer (64 und 87) traten bei drei Wiederholungen nicht wieder auf. |
| 6 Felddaten | nicht geprüft | Tageskontingent von PageSpeed Insights war erschöpft |
| 7 Search Console | teilweise geprüft | Siehe unten |
| 8 Bot-Zugriff | bestanden | `robots.txt` erlaubt alles, Cloudflare blockiert keine KI-Bots. Abrufe mit 10 Bot-Kennungen lieferten 200 und denselben Umfang. Echte Bot-Zugriffe wurden nicht in Protokollen geprüft. |
| 9 bis 11 Agenten-Extras | nicht nötig | Suchendpunkt, Markdown-Ausgabe, API Catalog und WebMCP bringen bei 5 Seiten kaum Nutzen. |
| 12 Sicherheits-Header | bestanden bis auf HSTS | CSP, `nosniff` und `Referrer-Policy` vorhanden |

KI-Training ist derzeit ebenfalls erlaubt, weil `robots.txt` und Cloudflare nichts einschränken. Bei Kunstwerken ist das eine bewusste Entscheidung der Künstlerin. Training lässt sich sperren (`GPTBot`, `ClaudeBot`, `Google-Extended`), ohne die Suche zu sperren.

## Search Console

- Domain-Property vorhanden, Inhaberschaft bestätigt.
- 23. bis 25.12.2026: 11 Impressionen, 10 Klicks, Position 1. Die Bildersuche zeigt 1 Impression für „Über Mich“ auf Position 24. Damit ist mindestens ein Teil der Seite im Index.
- Zwei Tage nach dem Livegang sind das noch keine aussagekräftigen Daten. Die hohe Klickrate kann von eigenen Aufrufen stammen. Die Zahlen für 24. und 25.12. sind vorläufig.
- Impressionen in KI-Funktionen: bisher 0.
- Laut Livegang-Checkliste ist die Sitemap mit 5 erkannten Seiten eingereicht und die Indexierung für alle 5 Seiten beantragt.

**Von Hand prüfen**, der Zugang hier liefert nur Leistungsdaten: Seitenindexierung, URL-Prüfung der 5 Seiten, Sitemap-Status, manuelle Maßnahmen und Sicherheitsprobleme. Sinnvoll ab etwa 30.12.2026.

## Nebenbefund

Für die Domain ist kein SPF-Eintrag vorhanden, DMARC steht auf `reject`. DKIM-Schlüssel von Strato sind eingetragen, daher kann der Versand funktionieren. Bitte mit einer Testmail von `kontakt@` an ein externes Postfach prüfen.
