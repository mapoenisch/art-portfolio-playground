/* Gemeinsam für „Arbeiten“ und „Rundgang“: Werkdaten, Karten, Detailseite und Großansicht. */
export const $ = s => document.querySelector(s);
export const alleWerke = werke; // aus werke.js
export const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
export const dauer = ms => ruhig.matches ? 0 : ms;

export const gruppeVon = w => w.gruppe === 'Malerei' ? w.untergruppe : w.gruppe;
export const gruppen = [...new Set(alleWerke.map(gruppeVon))];
const titelVon = w => w.titel || 'ohne Titel';
export const zeile1 = w => `${w.id} · ${w.titel || w.jahr ? `${titelVon(w)}, ${w.jahr || 'ohne Jahr'}` : 'ohne Titel u. Jahr'}`;
const technikKurz = t => t.replace(/^(Hochdruck|Tiefdruck), /, '').replace(/, Handabzug$/, '');
export const zeile2 = w => `${w.masse} · ${technikKurz(w.technik)}`;
export const seitentitel = w => `${titelVon(w)}${w.titel ? '' : ` (Nr. ${w.id})`} – Christiane Pönisch`;

export function bild(w, detail = false) {
  const img = new Image(detail ? w.breite : w.vorschau_breite, detail ? w.hoehe : w.vorschau_hoehe);
  img.alt = [w.titel || `Werk Nr. ${w.id}`, w.motiv, 'Christiane Pönisch', w.technik, w.jahr].filter(Boolean).join(', ');
  img.decoding = 'async';
  if(!detail) img.loading = 'lazy';
  img.src = `bilder/${detail ? '' : 'vorschau/'}${w.dateiname}.${(detail ? w.detail_webp : w.vorschau_webp) ? 'webp' : 'jpg'}`;
  return img;
}

const neu = (tag, eigenschaften) => Object.assign(document.createElement(tag), eigenschaften);

export function karte(w, breite) {
  const a = neu('a', { className: 'karte', href: `#werk-${w.id}` });
  a.style.setProperty('--ar', w.breite / w.hoehe);
  const rahmen = neu('span', { className: 'rahmen' });
  const img = bild(w);
  // Kleinere Fassung fürs Handy; dieselben Angaben schreibt scripts/homepage_karten.py
  img.sizes = breite || `(max-width: 819px) 45vw, (orientation: portrait) and (max-width: 1100px) 45vw, (orientation: landscape) and (max-height: 500px) 45vw, ${(250 * w.breite / w.hoehe / 14.4).toFixed(1)}vw`;
  if(w.vorschau_breite > 400) img.srcset = `bilder/klein/${w.dateiname}.webp 400w, ${img.getAttribute('src')} ${w.vorschau_breite}w`;
  rahmen.append(img);
  a.append(rahmen, neu('span', { className: 'zeile1', textContent: zeile1(w) }), neu('span', { className: 'zeile2', textContent: zeile2(w) }));
  return a;
}

// In der Reihe „Mehr aus …“ bestimmt die Höhe (höchstens 205 px) die Breite.
const reihenkarte = w => karte(w, `${Math.ceil(205 * w.breite / w.hoehe)}px`);

/** Liest „#werk-7“ aus der Adresse. */
export function werkAusAdresse(praefix = 'werk') {
  const m = location.hash.match(/^#([a-z]+)-(\d+)$/);
  return m && m[1] === praefix ? alleWerke.find(w => w.id === +m[2]) : undefined;
}

let aktuelles = null, detailUhr;

export function fuelleWerk(w) {
  aktuelles = w;
  const rahmen = $('#werk-bild');
  rahmen.style.setProperty('--ar', w.breite / w.hoehe);
  const klar = bild(w);
  klar.loading = 'eager';
  rahmen.replaceChildren(klar);
  // Erst die Vorschau zeigen, dann unmerklich gegen das große Bild tauschen.
  const gross = bild(w, true);
  gross.decode().then(() => { if(aktuelles === w && klar.isConnected) klar.replaceWith(gross); }).catch(() => {});
  $('#werk-stand').textContent = `${w.id} / ${alleWerke.length}`;
  $('#werk-raum').href = `rundgang.html#bild-${w.id}`;
  $('#werk-anfrage').href = `kontakt.html?werk=${w.id}`;
  $('#werk-titel').textContent = w.titel === 'o.T.' ? 'o. T.' : titelVon(w);
  const g = gruppeVon(w);
  const zeilen = [['Nummer', w.id], ['Jahr', w.jahr || 'ohne Jahr'], ['Breite x Höhe', w.masse], ['Technik', technikKurz(w.technik)],
    ['Werkgruppe', w.gruppe === 'Malerei' ? `Malerei, ${g}` : g]];
  $('#werk-daten').replaceChildren(...zeilen.map(([k, v]) => {
    const div = document.createElement('div');
    div.append(neu('dt', { textContent: k }), neu('dd', { textContent: v }));
    return div;
  }));
  const gleiche = alleWerke.filter(x => gruppeVon(x) === g), i = gleiche.indexOf(w);
  $('#band-titel').textContent = `Mehr aus ${g}`;
  $('#band-reihe').replaceChildren(...Array.from({ length: Math.min(4, gleiche.length - 1) }, (_, n) => reihenkarte(gleiche[(i + 1 + n) % gleiche.length])));
}

/** Das Bild fliegt von seinem Platz (Rechteck „von“) auf die Detailseite. */
export function fliege(von) {
  const seite = $('#werk'), rahmen = $('#werk-bild');
  clearTimeout(detailUhr);
  document.querySelectorAll('.flieger').forEach(f => f.remove());
  rahmen.classList.remove('wartet');
  seite.classList.remove('oeffnet');
  if(!von || ruhig.matches) return;
  const nach = rahmen.getBoundingClientRect();
  if(!nach.width) return;
  const f = bild(aktuelles);
  f.loading = 'eager';
  f.alt = '';
  f.className = 'flieger';
  Object.assign(f.style, { left: `${nach.left}px`, top: `${nach.top}px`, width: `${nach.width}px`, height: `${nach.height}px` });
  document.body.append(f);
  rahmen.classList.add('wartet');
  seite.classList.add('oeffnet');
  f.animate([
    { transform: `translate(${von.left - nach.left}px, ${von.top - nach.top}px) scale(${von.width / nach.width}, ${von.height / nach.height})` },
    { transform: 'none' }
  ], { duration: 420, easing: 'cubic-bezier(.25,.75,.25,1)', fill: 'both' }).onfinish = () => { rahmen.classList.remove('wartet'); f.remove(); };
  detailUhr = setTimeout(() => seite.classList.remove('oeffnet'), 520);
}

/* Großansicht: Klick vergrößert auf Originalgröße, Klick daneben schließt. */
const gross = $('#grossansicht'), flaeche = $('#gross-flaeche');
function oeffneGross() {
  flaeche.classList.remove('nah');
  flaeche.replaceChildren(bild(aktuelles, true));
  gross.showModal();
}
gross.querySelector('.zu').onclick = () => gross.close();
flaeche.onclick = e => {
  const img = flaeche.firstChild, r = img.getBoundingClientRect();
  if(e.target !== img) return gross.close();
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  if(flaeche.classList.toggle('nah')) flaeche.scrollTo(img.offsetWidth * x - innerWidth / 2, img.offsetHeight * y - innerHeight / 2);
};
$('#werk-bild').onclick = $('#werk-lupe').onclick = oeffneGross;
addEventListener('popstate', () => gross.close());

/** Verbindet Links, Blättern und Tasten der Detailseite mit der jeweiligen Seite. */
export function verbinde(gehe) {
  const blaettere = d => {
    const i = alleWerke.indexOf(aktuelles);
    gehe(`#werk-${alleWerke[(i + d + alleWerke.length) % alleWerke.length].id}`);
  };
  $('#werk-vor').onclick = () => blaettere(-1);
  $('#werk-nach').onclick = () => blaettere(1);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]:not(.sprung)');
    if(!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    gehe(a.getAttribute('href'), { von: a.querySelector('.rahmen img')?.getBoundingClientRect() });
  });
  document.addEventListener('keydown', e => {
    if($('#werk').hidden || gross.open || e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input')) return;
    if($('#menu').getAttribute('aria-expanded') === 'true') return;
    if(e.key === 'ArrowRight') blaettere(1);
    if(e.key === 'ArrowLeft') blaettere(-1);
    if(e.key === 'Escape') gehe('#');
  });
}
