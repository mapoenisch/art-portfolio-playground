const lupe = $('#lupe');
let dialogAuswahl = [], index = 0, rueckkehr;
// Jede Seite kann eigene Angaben (z. B. die Werkgruppe) in der Adresse ergänzen.
let adresseErgaenzen = () => {};

const werkname = w => w.titel || `Werk Nr. ${w.id} · ${w.untergruppe || w.gruppe}`;
const beschreibung = w => [
  w.titel || `Werk Nr. ${w.id}`,
  w.motiv,
  'Christiane Pönisch',
  w.technik || w.untergruppe || w.gruppe,
  w.jahr
].filter(Boolean).join(', ');

function bild(w, detail = false, neu = false) {
  const datei = w.dateiname || w.id;
  const pfad = detail ? `bilder/${datei}` : `bilder/vorschau/${datei}`;
  const breite = detail ? w.breite : w.vorschau_breite;
  const hoehe = detail ? w.hoehe : w.vorschau_hoehe;
  const webp = detail ? w.detail_webp : w.vorschau_webp;
  const zusatz = neu ? `?erneut=${Date.now()}` : '';
  const picture = document.createElement('picture');
  if(webp) {
    const source = document.createElement('source');
    source.type = 'image/webp';
    source.srcset = `${pfad}.webp${zusatz}`;
    picture.append(source);
  }
  const img = document.createElement('img');
  img.width = breite;
  img.height = hoehe;
  img.alt = beschreibung(w);
  img.loading = detail ? 'eager' : 'lazy';
  img.decoding = 'async';
  img.src = `${pfad}.jpg${zusatz}`;
  picture.append(img);
  return picture;
}

// Die Werkgruppe steht bereits in der Auswahl; Hinweise zum Abzug von Hand entfallen in der Beschriftung.
function technikKurz(technik) {
  return technik.replace(/^(Hochdruck|Tiefdruck), /, '').replace(/, Handabzug$/, '');
}

function daten(w, ziel) {
  const titelzeile = document.createElement('span');
  titelzeile.className = 'werktitel';
  const titel = w.titel || w.jahr
    ? `${w.titel || 'ohne Titel'}, ${w.jahr || 'ohne Jahr'}` : 'ohne Titel u. Jahr';
  titelzeile.textContent = `${w.id} · ${titel}`;
  const details = document.createElement('small');
  details.textContent = `${w.masse || '[[Platzhalter Breite x Höhe]]'} · ${technikKurz(w.technik)}`;
  ziel.replaceChildren(titelzeile, details);
}

function lupeSymbol() {
  const symbol = document.createElement('span');
  symbol.className = 'lupe-symbol';
  symbol.setAttribute('aria-hidden', 'true');
  return symbol;
}

function urlAktualisieren(w = null, neuerEintrag = false) {
  const url = new URL(location.href);
  adresseErgaenzen(url);
  if(w) url.searchParams.set('werk', w.id);
  else url.searchParams.delete('werk');
  if(neuerEintrag) history.pushState({portfolioWerk: true}, '', url);
  else history.replaceState(w ? history.state : null, '', url);
}

const gross = $('#gross'), bildstatus = $('#bildstatus'), bildmeldung = $('#bildmeldung');
const retryButton = $('#bild-neu');
const closeButton = lupe.querySelector('[aria-label="Schließen"]');
const prev = lupe.querySelector('[aria-label="Vorheriges Werk"]');
const next = lupe.querySelector('[aria-label="Nächstes Werk"]');
let ladeTimer;
let schliessAnfrage = false;

function bildstatusSetzen(text = '', fehler = false) {
  bildmeldung.textContent = text;
  bildstatus.hidden = !text;
  retryButton.hidden = !fehler;
  gross.setAttribute('aria-busy', String(text !== '' && !fehler));
}

function detailLaden(w, neu = false) {
  clearTimeout(ladeTimer);
  bildstatusSetzen();
  const picture = bild(w, true, neu);
  const img = picture.querySelector('img');
  gross.replaceChildren(picture);
  gross.setAttribute('aria-busy', 'true');
  const fertig = () => {
    if(!picture.isConnected) return;
    clearTimeout(ladeTimer);
    const hatGewartet = !bildstatus.hidden;
    img.classList.remove('detail-unfertig');
    bildstatusSetzen();
    if(hatGewartet) $('#lupe-status').textContent = `${werkname(w)}. Bild geladen.`;
  };
  const fehler = () => {
    if(!picture.isConnected) return;
    clearTimeout(ladeTimer);
    img.classList.add('detail-unfertig');
    bildstatusSetzen('Das Bild konnte nicht geladen werden.', true);
    $('#lupe-status').textContent = `${werkname(w)}. Das Bild konnte nicht geladen werden.`;
  };
  img.classList.add('detail-unfertig');
  img.addEventListener('load', fertig, {once: true});
  img.addEventListener('error', fehler, {once: true});
  ladeTimer = setTimeout(() => {
    if(picture.isConnected) {
      bildstatusSetzen('Bild wird geladen …');
      $('#lupe-status').textContent = `${werkname(w)}. Bild wird geladen.`;
    }
  }, 150);
  if(img.complete) {
    if(img.naturalWidth) fertig();
    else fehler();
  }
}

function zeigen(i, speichern = true) {
  index = Math.max(0, Math.min(i, dialogAuswahl.length - 1));
  const fokus = document.activeElement;
  prev.disabled = index === 0;
  next.disabled = index === dialogAuswahl.length - 1;
  if(fokus === prev && prev.disabled) (next.disabled ? closeButton : next).focus();
  if(fokus === next && next.disabled) (prev.disabled ? closeButton : prev).focus();
  const w = dialogAuswahl[index];
  const stand = [w.gruppe, w.untergruppe, `${index + 1} / ${dialogAuswahl.length}`].filter(Boolean).join(' · ');
  $('#stand').textContent = stand;
  daten(w, $('#daten'));
  const anfrage = document.createElement('a');
  anfrage.className = 'anfrage';
  anfrage.href = `kontakt.html?werk=${w.id}`;
  anfrage.textContent = 'Zu diesem Werk schreiben';
  $('#daten').append(anfrage);
  $('#lupe-status').textContent = `${stand}. ${beschreibung(w)}`;
  detailLaden(w);
  if(speichern) urlAktualisieren(w);
}

function oeffnen(liste, i, ausloeser, e, speichern = true) {
  dialogAuswahl = liste;
  rueckkehr = ausloeser;
  lupe.classList.toggle('ohne-motion', !e || e.detail === 0);
  if(!lupe.open) lupe.showModal();
  zeigen(i, false);
  if(speichern) urlAktualisieren(dialogAuswahl[index], true);
}

closeButton.onclick = () => schliessen();
prev.onclick = () => zeigen(index - 1);
next.onclick = () => zeigen(index + 1);
retryButton.onclick = () => {
  closeButton.focus();
  detailLaden(dialogAuswahl[index], true);
};
function schliessen(speichern = true) {
  if(!lupe.open) return;
  if(speichern && history.state?.portfolioWerk) {
    if(!schliessAnfrage) {
      schliessAnfrage = true;
      history.back();
    }
    return;
  }
  const fokusZurueck = speichern || schliessAnfrage;
  schliessAnfrage = false;
  lupe.close();
  clearTimeout(ladeTimer);
  gross.replaceChildren();
  bildstatusSetzen();
  if(speichern) urlAktualisieren();
  if(fokusZurueck && rueckkehr?.isConnected) {
    const ausloeser = rueckkehr;
    if(speichern) ausloeser.focus({preventScroll: true});
    else requestAnimationFrame(() => {
      if(!lupe.open && ausloeser.isConnected) ausloeser.focus({preventScroll: true});
    });
  }
}
lupe.addEventListener('cancel', e => {
  e.preventDefault();
  schliessen();
});
// Wischen auf Touchgeräten; bei vergrößerter Ansicht bleibt die Geste dem Verschieben vorbehalten.
const grossbereich = lupe.querySelector('.grossbereich');
let wischStart = null;
grossbereich.addEventListener('touchstart', e => {
  const gezoomt = (window.visualViewport?.scale || 1) > 1.01;
  wischStart = e.touches.length === 1 && !gezoomt ? {x: e.touches[0].clientX, y: e.touches[0].clientY} : null;
}, {passive: true});
grossbereich.addEventListener('touchcancel', () => { wischStart = null; });
grossbereich.addEventListener('touchend', e => {
  if(!wischStart) return;
  const dx = e.changedTouches[0].clientX - wischStart.x, dy = e.changedTouches[0].clientY - wischStart.y;
  wischStart = null;
  if(Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  const ziel = index + (dx < 0 ? 1 : -1);
  if(ziel >= 0 && ziel < dialogAuswahl.length) zeigen(ziel);
});
lupe.onkeydown = e => {
  if(e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    zeigen(index + (e.key === 'ArrowRight' ? 1 : -1));
  }
};
