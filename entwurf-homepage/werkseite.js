/* Gemeinsam für „Arbeiten“, „Rundgang“ und „Über Mich“: Werkdaten, Karten, Detailseite und Großansicht. */
export const $ = s => document.querySelector(s);
export const alleWerke = werke; // aus werke.js
export const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
export const dauer = ms => ruhig.matches ? 0 : ms;

export const gruppeVon = w => w.gruppe === 'Malerei' ? w.untergruppe : w.gruppe;
export const gruppen = [...new Set(alleWerke.map(gruppeVon))];
const hatTitel = w => Boolean(w.titel && w.titel !== 'o.T.');
export const titelVon = w => hatTitel(w) ? w.titel : 'ohne Titel';
export const zeile1 = w => `${w.id} · ${hatTitel(w) || w.jahr ? `${titelVon(w)}, ${w.jahr || 'ohne Jahr'}` : 'ohne Titel u. Jahr'}`;
export const technikKurz = t => t.replace(/^(Hochdruck|Tiefdruck), /, '').replace(/, Handabzug$/, '');
export const zeile2 = w => `${w.masse} · ${technikKurz(w.technik)}`;
export const seitentitel = w => `${titelVon(w)}${hatTitel(w) ? '' : ` (Nr. ${w.id})`} – Christiane Pönisch`;

export function bild(w, detail = false) {
  const img = new Image(detail ? w.breite : w.vorschau_breite, detail ? w.hoehe : w.vorschau_hoehe);
  img.alt = [hatTitel(w) ? w.titel : `Werk Nr. ${w.id}`, w.motiv, 'Christiane Pönisch', w.technik, w.jahr].filter(Boolean).join(', ');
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

/* Ein geöffnetes Werk belegt genau einen Schritt im Browserverlauf: Blättern ersetzt ihn,
   Schließen geht ihn zurück. So führt „Zurück“ nie wieder in ein geschlossenes Werk. */
let schliesst = false;
addEventListener('popstate', () => { schliesst = false; });

/** Stellt die Adresse um. Ergebnis true: Die Seite zeichnet sofort neu; sonst folgt popstate. */
export function wechsleAdresse(hash, sofort = false) {
  if(schliesst) return false;
  const seite = location.pathname + location.search, offen = !!werkAusAdresse();
  if(hash !== '#') {
    if(offen) history.replaceState(history.state, '', seite + hash);
    else history.pushState({ vonUebersicht: true }, '', seite + hash);
    return true;
  }
  if(offen && history.state?.vonUebersicht && !sofort) {
    schliesst = true;
    history.back();
    return false;
  }
  if(offen) history.replaceState(null, '', seite);
  return true;
}

let aktuelles = null, detailUhr;

export function fuelleWerk(w) {
  // Gezählt wird die Stelle in der Reihe, nicht die Werknummer: Die springt zwischen den Gruppen.
  const platz = `Bild ${alleWerke.indexOf(w) + 1} von ${alleWerke.length}`;
  // Beim Öffnen liest der Fokus den Titel vor, beim Blättern übernimmt das die Ansage.
  $('#werk-ansage').textContent = aktuelles && aktuelles !== w && !$('#werk').hidden ? `${platz}: ${titelVon(w)}, ${w.jahr || 'ohne Jahr'}` : '';
  aktuelles = w;
  const rahmen = $('#werk-bild');
  rahmen.style.setProperty('--ar', w.breite / w.hoehe);
  const klar = bild(w);
  klar.loading = 'eager';
  rahmen.replaceChildren(klar);
  // Erst die Vorschau zeigen, dann unmerklich gegen das große Bild tauschen.
  const gross = bild(w, true);
  gross.decode().then(() => { if(aktuelles === w && klar.isConnected) klar.replaceWith(gross); }).catch(() => {});
  $('#werk-stand').textContent = platz;
  $('#werk-raum').href = `rundgang.html#bild-${w.id}`;
  $('#werk-anfrage').href = `kontakt.html?werk=${w.id}`;
  $('#werk-titel').textContent = titelVon(w);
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
  const anim = f.animate([
    { transform: `translate(${von.left - nach.left}px, ${von.top - nach.top}px) scale(${von.width / nach.width}, ${von.height / nach.height})` },
    { transform: 'none' }
  ], { duration: 360, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'both' });
  anim.onfinish = () => {
    rahmen.classList.remove('wartet');
    seite.classList.remove('oeffnet');
    f.remove();
  };
  detailUhr = setTimeout(() => seite.classList.remove('oeffnet'), 380);
}

/* Einheitliche Großansicht für „Arbeiten“, „Rundgang“ und „Über Mich“ (1:1-Zoom, Ziehen, Blättern). */
const gross = $('#grossansicht'), flaeche = $('#gross-flaeche'), zoomKnopf = $('#gross-zoom');
const grossMeldung = $('#gross-meldung'), grossNeu = $('#gross-neu');
const grossVor = $('#gross-vor'), grossNach = $('#gross-nach'), grossDaten = $('#gross-daten');
const grossStand = $('#gross-stand-text'), grossLive = $('#gross-live'), grossZu = gross?.querySelector('.zu');
let grossUhr, grossListe = [], grossIndex = 0, grossRueckkehr = null, grossOpt = {};

function setzeNah(an, x = .5, y = .5) {
  const img = flaeche.firstChild;
  if(!img || zoomKnopf.hidden) return;
  flaeche.classList.toggle('nah', an);
  zoomKnopf.textContent = an ? 'Verkleinern' : 'Vergrößern';
  flaeche.setAttribute('aria-label', an ? 'Werkbild, vergrößert. Pfeiltasten verschieben den Ausschnitt.' : 'Werkbild');
  if(!an) pruefeZoom();
  if(an) flaeche.scrollTo(img.offsetWidth * x - innerWidth / 2, img.offsetHeight * y - innerHeight / 2);
}
// Passt das Bild schon in voller Größe auf den Schirm, gibt es nichts zu vergrößern.
function pruefeZoom() {
  const img = flaeche?.firstChild;
  if(!img?.naturalWidth || flaeche.classList.contains('nah')) return;
  zoomKnopf.hidden = img.naturalWidth <= img.offsetWidth * 1.05;
  flaeche.classList.toggle('voll', zoomKnopf.hidden);
}
addEventListener('resize', () => { messeFuss(); pruefeZoom(); });

// Die Leiste unten ist je nach Text und Breite verschieden hoch; das Bild endet immer darüber.
const fuss = gross?.querySelector('.gross-fuss');
function messeFuss() {
  if(!gross?.open) return;
  flaeche.style.setProperty('--fuss', `${Math.ceil(Math.max(72, innerHeight - fuss.getBoundingClientRect().top)) + 12}px`);
}
if(fuss) new ResizeObserver(messeFuss).observe(fuss);

function ladeGross(w, erneut = false) {
  clearTimeout(grossUhr);
  const img = bild(w, true);
  img.draggable = false;
  if(erneut) img.src += `?erneut=${Date.now()}`;
  img.classList.add('laedt');
  flaeche.classList.remove('nah', 'voll');
  flaeche.replaceChildren(img);
  zoomKnopf.textContent = 'Vergrößern';
  flaeche.setAttribute('aria-label', 'Werkbild');
  zoomKnopf.hidden = grossNeu.hidden = true;
  grossMeldung.textContent = '';
  grossUhr = setTimeout(() => { grossMeldung.textContent = 'Bild wird geladen …'; }, 150);
  const fertig = text => {
    if(!img.isConnected) return false;
    clearTimeout(grossUhr);
    grossMeldung.textContent = text;
    return true;
  };
  img.onload = () => { if(fertig('')) { img.classList.remove('laedt'); messeFuss(); pruefeZoom(); messeFuss(); } };
  img.onerror = () => { if(fertig('Das Bild konnte nicht geladen werden.')) grossNeu.hidden = false; };
}

function zeigeGross(i, neuGeoeffnet = false) {
  const ziel = Math.max(0, Math.min(i, grossListe.length - 1));
  if(!neuGeoeffnet && ziel === grossIndex) return;
  grossIndex = ziel;
  const w = grossListe[grossIndex];
  const mehr = grossListe.length > 1;
  if(grossVor && grossNach) {
    const fokus = document.activeElement;
    grossVor.hidden = grossNach.hidden = !mehr;
    grossVor.disabled = grossIndex === 0;
    grossNach.disabled = grossIndex === grossListe.length - 1;
    if(fokus === grossVor && grossVor.disabled) (grossNach.disabled ? grossZu : grossNach).focus();
    if(fokus === grossNach && grossNach.disabled) (grossVor.disabled ? grossZu : grossVor).focus();
  }
  if(grossStand) grossStand.textContent = mehr ? `${gruppeVon(w)} · ${grossIndex + 1} / ${grossListe.length}` : '';
  if(grossDaten) {
    grossDaten.hidden = !grossOpt.mitDaten;
    if(grossOpt.mitDaten) {
      const titel = neu('span', { className: 'werktitel', textContent: zeile1(w) });
      const details = neu('small', { textContent: zeile2(w) });
      const anfrage = neu('a', { className: 'anfrage', href: `kontakt.html?werk=${w.id}`, textContent: 'Zu diesem Werk schreiben' });
      grossDaten.replaceChildren(titel, details, anfrage);
    }
  }
  if(grossLive) grossLive.textContent = `${titelVon(w)}${mehr ? `, ${grossIndex + 1} von ${grossListe.length}` : ''}`;
  ladeGross(w);
  grossOpt.onWechsel?.(w, grossIndex, neuGeoeffnet);
}

export function grossOeffnen(liste, startIndex = 0, ausloeser = null, opt = {}) {
  if(!gross || !liste.length) return;
  grossListe = liste;
  grossRueckkehr = ausloeser;
  grossOpt = opt;
  gross.classList.toggle('ohne-motion', !!opt.ohneMotion);
  const warOffen = gross.open;
  if(!warOffen) gross.showModal();
  zeigeGross(startIndex, !warOffen || opt.neu);
}

export function grossSchliessen(mitCallback = true) {
  if(!gross?.open) return;
  if(mitCallback && grossOpt.onSchliessen?.() === false) return;
  gross.close();
}

export function grossOffen() {
  return !!gross?.open;
}

if(gross) {
  grossZu.onclick = () => grossSchliessen();
  if(grossVor) grossVor.onclick = () => zeigeGross(grossIndex - 1);
  if(grossNach) grossNach.onclick = () => zeigeGross(grossIndex + 1);
  gross.addEventListener('cancel', e => {
    if(grossOpt.onSchliessen) {
      e.preventDefault();
      grossSchliessen();
    }
  });
  gross.addEventListener('close', () => {
    clearTimeout(grossUhr);
    flaeche.replaceChildren();
    grossMeldung.textContent = '';
    grossNeu.hidden = true;
    const rueck = grossRueckkehr;
    grossRueckkehr = null;
    if(rueck?.isConnected) requestAnimationFrame(() => rueck.focus({ preventScroll: true }));
  });
  zoomKnopf.onclick = () => setzeNah(!flaeche.classList.contains('nah'));
  grossNeu.onclick = () => { grossZu.focus(); ladeGross(grossListe[grossIndex], true); };

  // Mit der Maus lässt sich der vergrößerte Ausschnitt ziehen; im Listenmodus blättert Wischen.
  let griff = null, wisch = null;
  flaeche.addEventListener('pointerdown', e => {
    griff = null;
    if(e.pointerType === 'mouse' && !e.button && e.target === flaeche.firstChild && flaeche.classList.contains('nah')) {
      griff = { x: e.clientX, y: e.clientY, links: flaeche.scrollLeft, oben: flaeche.scrollTop, gezogen: false };
    }
  });
  flaeche.addEventListener('pointermove', e => {
    if(!griff || !e.buttons) return;
    const dx = e.clientX - griff.x, dy = e.clientY - griff.y;
    if(!griff.gezogen) {
      if(Math.hypot(dx, dy) < 5) return;
      griff.gezogen = true;
      flaeche.setPointerCapture(e.pointerId);
      flaeche.classList.add('zieht');
    }
    flaeche.scrollTo(griff.links - dx, griff.oben - dy);
  });
  for(const art of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    flaeche.addEventListener(art, () => {
      flaeche.classList.remove('zieht');
      if(art !== 'pointerup' || !griff?.gezogen) griff = null;
    });
  }
  flaeche.addEventListener('touchstart', e => {
    const gezoomt = flaeche.classList.contains('nah') || (window.visualViewport?.scale || 1) > 1.01;
    wisch = grossListe.length > 1 && e.touches.length === 1 && !gezoomt ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  flaeche.addEventListener('touchcancel', () => { wisch = null; });
  flaeche.addEventListener('touchend', e => {
    if(!wisch) return;
    const dx = e.changedTouches[0].clientX - wisch.x, dy = e.changedTouches[0].clientY - wisch.y;
    wisch = null;
    if(Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    zeigeGross(grossIndex + (dx < 0 ? 1 : -1));
  });
  flaeche.onclick = e => {
    if(griff?.gezogen) { griff = null; return; }
    const img = flaeche.firstChild, r = img?.getBoundingClientRect();
    if(!img || e.target !== img || !r.width) return grossSchliessen();
    setzeNah(!flaeche.classList.contains('nah'), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  };
  gross.addEventListener('keydown', e => {
    if(e.metaKey || e.ctrlKey || e.altKey) return;
    if(e.key === '+') setzeNah(true);
    if(e.key === '-') setzeNah(false);
    if(e.key === 'Enter' && e.target === flaeche) setzeNah(!flaeche.classList.contains('nah'));
    if((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && grossListe.length > 1 && !flaeche.classList.contains('nah')) {
      e.preventDefault();
      zeigeGross(grossIndex + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
}

/** Verbindet Links, Blättern und Tasten der Detailseite mit der jeweiligen Seite. */
export function verbinde(gehe) {
  const blaettere = d => {
    const i = alleWerke.indexOf(aktuelles);
    gehe(`#werk-${alleWerke[(i + d + alleWerke.length) % alleWerke.length].id}`);
  };
  $('#werk-bild').onclick = $('#werk-lupe').onclick = e => grossOeffnen([aktuelles], 0, e.currentTarget, {
    ohneMotion: !e.detail
  });
  $('#werk-vor').onclick = () => blaettere(-1);
  $('#werk-nach').onclick = () => blaettere(1);
  addEventListener('popstate', () => grossSchliessen(false));
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]:not(.sprung)');
    if(!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    gehe(a.getAttribute('href'), { von: a.querySelector('.rahmen img')?.getBoundingClientRect() });
  });
  document.addEventListener('keydown', e => {
    if($('#werk').hidden || grossOffen() || e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input')) return;
    if($('#menu').getAttribute('aria-expanded') === 'true') return;
    if(e.key === 'ArrowRight') blaettere(1);
    if(e.key === 'ArrowLeft') blaettere(-1);
    if(e.key === 'Escape') gehe('#');
  });
}
