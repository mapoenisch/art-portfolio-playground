#!/usr/bin/env python3
"""Schreibt die Werkliste aus entwurf-homepage/werke.js fest in arbeiten.html.

So steht die Liste schon im ausgelieferten HTML (Suchmaschinen, Aufruf ohne JavaScript).
Nach jeder Änderung an werke.js ausführen: python3 scripts/homepage_karten.py
Fehlende kleine Vorschaubilder fürs Handy (bilder/klein/, 400 px breit) legt es dabei an.
Dafür braucht es cwebp (brew install webp); die vorhandenen Bilder bleiben unverändert.
"""
import json
import re
import subprocess
from html import escape
from pathlib import Path

ORDNER = Path(__file__).resolve().parent.parent / "entwurf-homepage"


def gruppe_von(w):
    return w["untergruppe"] if w["gruppe"] == "Malerei" else w["gruppe"]


def karte(w, i):
    # Beschriftung wie zeile1/zeile2/bild in werkseite.js
    roh_titel = w.get("titel") or ""
    hat_titel = bool(roh_titel and roh_titel != "o.T.")
    titel = roh_titel if hat_titel else "ohne Titel"
    jahr = w.get("jahr")
    name = f"{titel}, {jahr or 'ohne Jahr'}" if hat_titel or jahr else "ohne Titel u. Jahr"
    technik = re.sub(r", Handabzug$", "", re.sub(r"^(Hochdruck|Tiefdruck), ", "", w["technik"]))
    alt = ", ".join(filter(None, [roh_titel if hat_titel else f"Werk Nr. {w['id']}", w.get("motiv"), "Christiane Pönisch", w["technik"], jahr]))
    gross = f"bilder/{w['dateiname']}.{'webp' if w.get('detail_webp') else 'jpg'}"
    klein = f"bilder/vorschau/{w['dateiname']}.{'webp' if w.get('vorschau_webp') else 'jpg'}"
    satz = f"{klein} {w['vorschau_breite']}w"
    if w["vorschau_breite"] > 400:
        satz = f"bilder/klein/{w['dateiname']}.webp 400w, {satz}"
    groesse = "(max-width: 819px) 45vw, (orientation: portrait) and (max-width: 1100px) 45vw, (orientation: landscape) and (max-height: 500px) 45vw, " + f"{250 * w['breite'] / w['hoehe'] / 14.4:.1f}vw"
    laden = ' fetchpriority="high"' if i < 2 else "" if i < 4 else ' loading="lazy"'
    return (
        f'<a class="karte" href="{escape(gross)}" data-id="{w["id"]}" style="--ar:{w["breite"] / w["hoehe"]:.4f}">'
        f'<span class="rahmen"><img src="{escape(klein)}" srcset="{escape(satz)}" sizes="{groesse}" width="{w["vorschau_breite"]}" height="{w["vorschau_hoehe"]}" alt="{escape(alt)}" decoding="async"{laden}></span>'
        f'<span class="zeile1">{w["id"]} · {escape(name)}</span><span class="zeile2">{escape(w["masse"])} · {escape(technik)}</span></a>'
    )


def kleine_vorschau(w):
    ziel = ORDNER / "bilder/klein" / f"{w['dateiname']}.webp"
    if w["vorschau_breite"] > 400 and not ziel.exists():
        ziel.parent.mkdir(exist_ok=True)
        quelle = ORDNER / "bilder/vorschau" / f"{w['dateiname']}.{'webp' if w.get('vorschau_webp') else 'jpg'}"
        subprocess.run(["cwebp", "-quiet", "-q", "78", "-resize", "400", "0", quelle, "-o", ziel], check=True)


def main():
    quelle = (ORDNER / "werke.js").read_text(encoding="utf-8")
    werke = json.loads(quelle[quelle.index("[") : quelle.rindex("]") + 1])
    for w in werke:
        kleine_vorschau(w)
    seite = ORDNER / "arbeiten.html"
    html = seite.read_text(encoding="utf-8")
    zeilen = []
    letzte_gruppe = None
    for i, w in enumerate(werke):
        g = gruppe_von(w)
        if g != letzte_gruppe:
            zeilen.append(f'<h2 class="gruppen-kopf">{escape(g)}</h2>')
            letzte_gruppe = g
        zeilen.append(karte(w, i))
    liste = "\n".join(zeilen)
    html, a = re.subn(r'(<div id="karten" class="karten">).*?(</div>)', lambda m: f"{m[1]}\n{liste}\n{m[2]}", html, count=1, flags=re.S)
    html, b = re.subn(r'(<p id="treffer"[^>]*>).*?(</p>)', lambda m: f"{m[1]}{len(werke)} Werke{m[2]}", html, count=1, flags=re.S)
    assert a == b == 1, "Marken in arbeiten.html nicht gefunden"
    seite.write_text(html, encoding="utf-8")
    print(f"{len(werke)} Werke in arbeiten.html geschrieben")


if __name__ == "__main__":
    main()
