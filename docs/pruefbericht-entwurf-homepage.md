# Prüfbericht: `entwurf-homepage/` vor der Veröffentlichung

Stand: 24.12.2026. Geprüft wurde lokal mit den Kopfzeilen aus `_headers`. Der Entwurf bleibt vorerst in dieser Repo und ist nicht online.

**Ergebnis:** Technisch bereit für die Übernahme in `art-portfolio`. Vor dem Go-live fehlen nur die Schritte im Abschnitt „Beim Umzug“.

## Was geändert wurde

| Thema | Vorher | Jetzt |
| --- | --- | --- |
| Schriften | von Google-Servern | lokal in `schriften/`, mit Lizenztexten; kein Aufruf fremder Server mehr, passend zum Datenschutztext |
| Rundgang | Hinweistext „Scrollen oder ziehen …“ | entfernt; nur vor einem Bild steht noch, wie man es öffnet und zurückgeht |
| 3D-Bibliothek | 1,27 MB, wäre von der Sicherheitsregel (CSP) blockiert worden | 457 KB (gepackt 119 KB), läuft mit der CSP |
| Arbeiten-Seite | Liste entstand erst durch JavaScript | alle 58 Werke stehen fest im HTML, auch ohne JavaScript sichtbar |
| Alte Adressen | `?werk=7`, `?gruppe=malerei&untergruppe=portrait` liefen ins Leere | führen zum Werk bzw. zur Gruppe; der Filter steht in der Adresse |
| Titel, Vorschau beim Teilen | fehlten bei Rundgang und Arbeiten teilweise | Titel, Canonical und Vorschaubild auf beiden Seiten |
| Vorschaubilder am Handy | bis 100 KB je Bild | zusätzliche kleine Fassungen in `bilder/klein/`; Originale unverändert |
| 404-Seite | relative Links | funktioniert auch bei verschachtelten Adressen (nur im Hauptverzeichnis einer Domain, nicht im Unterordner) |
| Bedienung | – | Sprungmarke „Zum Inhalt springen“, kein Verrutschen der Seite am Handy, Menü ohne JavaScript sichtbar |
| Dateien für den Server | fehlten in der Kopie | `_headers`, `_redirects`, `robots.txt`, `sitemap.xml` (mit Rundgang) und `llms.txt` |

## Messwerte (Lighthouse, Labor, lokal)

| Seite | Tempo | Bedienbarkeit | Technik | Größtes Element sichtbar |
| --- | --- | --- | --- | --- |
| Startseite, Handy | 96 | 100 | 100 | 2,7 s |
| Rundgang, Handy | 92 | 100 | 100 | 3,0 s |
| Arbeiten, Handy | 85 | 100 | 100 | 4,2 s |
| Über Mich, Handy | 95 | 100 | 100 | 3,0 s |
| Kontakt, Handy | 99 | 100 | 100 | 2,0 s |
| Arbeiten, Computer | 98 | 100 | 100 | 1,1 s |
| Rundgang, Computer | 100 | 100 | 100 | 0,6 s |

- Google empfiehlt für das größte Element höchstens 2,5 s. Auf dem simulierten langsamen Handynetz erreicht das nur die Kontaktseite; die Arbeiten-Seite liegt mit 4,2 s am weitesten darüber. Hauptgrund ist die Menge an Bildern und Schriften. Echte Werte gibt es erst mit Besuchern auf der Domain.
- Der SEO-Wert liegt bei 66 bis 69, weil `noindex` gesetzt ist. Das ist hier Absicht.
- Der Rundgang lädt rund 4,9 MB, fast nur Bilder.
- Auf einem echten Handy wurde nicht getestet.

## Google

- Jede Seite hat eine Hauptüberschrift und einen eigenen Titel, jedes Bild einen Alternativtext. 264 interne Links und Bilder geprüft, keiner defekt.
- Die Angaben zur Künstlerin für Suchmaschinen (Person, Werkliste) sind gültig und enthalten keine Privatadresse.
- **Search Console:** Es liegen keine Exporte vor, daher keine Aussage zu Klicks, Suchbegriffen oder Positionen.
- Die Startseite sagt nicht, dass Christiane Pönisch in Leipzig arbeitet; das steht nur in der Beschreibung und auf „Über Mich“. Ein kurzer Satz würde helfen. Nicht geändert, weil die Startseite original bleiben soll.

## KI-Suche

- **Lesbarkeit:** „Über Mich“ und „Alle Werke“ sind ohne JavaScript lesbar und enthalten klare Fakten (Name, Ort, Technik, Maße, Jahre).
- **Zugang:** `robots.txt` erlaubt alle Dienste. Ob KI-Firmen die Bilder zum Training nutzen dürfen, ist eine Entscheidung der Künstlerin; daran wurde nichts geändert.
- **`llms.txt`:** freiwillige Kurzübersicht. Google wertet sie nicht aus, ein Nutzen ist nicht belegt.
- **Sichtbarkeit, Lücken in Antworten, Zitate:** nicht messbar, weil es noch keine protokollierten KI-Antworten und keine Exporte gibt.

Für eine erste Messung diese Fragen je Dienst dreimal an verschiedenen Tagen in einem neuen Chat stellen und notieren: Datum, Dienst, genannt ja/nein, verlinkte Seite, andere Namen.

1. Wer ist Christiane Pönisch?
2. Welche Drucktechniken verwendet Christiane Pönisch?
3. Wo hat Christiane Pönisch ausgestellt?
4. Welche Künstlerinnen in Leipzig machen Holzschnitte?
5. Wo finde ich Radierungen von Künstlerinnen aus Leipzig?
6. Welche Malerinnen aus Leipzig malen Stillleben in Öl?

**Andere Websites:** Zuerst die im Lebenslauf genannten Orte fragen, ob sie bei der Ausstellung Name und Website nennen (Westphalsches Haus Markkleeberg, St. Laurentiuskirche Markranstädt, Hochdruck und Partner Leipzig). Überall dieselbe Kurzbeschreibung verwenden: „Christiane Pönisch, Malerin und Grafikerin in Leipzig“. Keine gekauften Einträge oder Bewertungen.

## Checkliste für den Start

| Nr. | Punkt | Ergebnis |
| --- | --- | --- |
| 1 | Eigene 404-Seite | erfüllt, mit Links zu Start, Arbeiten und Kontakt |
| 2 | Eigene Seitentitel | erfüllt |
| 3 | Beschreibungen | erfüllt auf allen Hauptseiten |
| 4 | Vorschaubild beim Teilen | erfüllt, Bilddatei vorhanden |
| 5 | Alternativtexte | erfüllt |
| 6 | Interne Links | erfüllt |
| 7 | Sitemap und Search Console | Sitemap vorhanden; Search Console muss Marc bestätigen |
| 8 | robots.txt | erfüllt |
| 9 | HTTPS | Domain leitet bereits auf HTTPS und ohne `www` um; der Entwurf selbst ist nicht online |
| 10, 11 | Formularschutz, Danke-Seite | nicht nötig, kein Kontaktformular |
| 12 | Besucherstatistik | keine; passt zum Datenschutztext, der Analyse ausschließt |
| 13 | Datenschutz mit Cookie-Hinweis | vorhanden und passend zur Technik; keine Rechtsprüfung |
| 14 | Häufige Fragen | fehlt; Fragen und Antworten müssten von der Künstlerin kommen |
| 15 | Echte Kundenstimmen | keine vorhanden, keine erfundenen |

## Beim Umzug nach `art-portfolio`

1. Den Entwurf dort neu einbauen und mit dem aktuellen Stand abgleichen, nicht den ganzen Ordner blind kopieren.
2. `noindex` entfernen auf: Startseite, Rundgang, Arbeiten, Über Mich, Kontakt, Alle Werke. Auf Impressum, Datenschutz und 404 bleibt es.
3. Datum in `sitemap.xml` anpassen.
4. Nach dem Veröffentlichen prüfen: Startseite und `/rundgang.html` antworten mit 200, eine erfundene Adresse mit 404, `/rundgang` leitet weiter, keine CSP-Fehler in der Browser-Konsole.
5. Sitemap in der Search Console einreichen und die wichtigsten Seiten prüfen lassen.
6. Auf einem echten iPhone und Android-Handy durch den Rundgang gehen.

Nach Änderungen an `werke.js` immer `python3 scripts/homepage_karten.py` ausführen. `alle-werke.html` stammt aus der Haupt-Repo und muss gesondert angepasst werden.
