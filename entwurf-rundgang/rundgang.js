/* Rundgang: Alle Werke hängen einmal in einem ringförmigen Gang (three.js).
   Raummaße, Kamerafahrten und Zeiten folgen dem MotionSites-Design „Zestwell“. */
import * as THREE from 'three';

const $ = s => document.querySelector(s);
const alleWerke = window.werke || werke; // werke.js legt eine globale Konstante an
const BILDER = '../site/bilder/';
const klein = matchMedia('(max-width: 819px), (orientation: portrait) and (max-width: 1100px), (orientation: landscape) and (max-height: 500px)');
const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
const dauer = ms => ruhig.matches ? 0 : ms;

/* ---------- Werkdaten ---------- */

const gruppeVon = w => w.gruppe === 'Malerei' ? w.untergruppe : w.gruppe;
const gruppen = [...new Set(alleWerke.map(gruppeVon))];
const nachNummer = id => alleWerke.find(w => w.id === id);
const titelVon = w => w.titel || 'ohne Titel';
const zeile1 = w => `${w.id} · ${w.titel || w.jahr ? `${titelVon(w)}, ${w.jahr || 'ohne Jahr'}` : 'ohne Titel u. Jahr'}`;
const technikKurz = t => t.replace(/^(Hochdruck|Tiefdruck), /, '').replace(/, Handabzug$/, '');
const zeile2 = w => `${w.masse} · ${technikKurz(w.technik)}`;
const alt = w => [w.titel || `Werk Nr. ${w.id}`, w.motiv, 'Christiane Pönisch', w.technik, w.jahr].filter(Boolean).join(', ');

// Die Selbstportraits haben keine eigene Vorschau, dort dient das kleine Hauptbild.
function bild(w, detail = !w.vorschau_breite) {
  const pfad = `${BILDER}${detail ? '' : 'vorschau/'}${w.dateiname}`;
  const img = new Image(detail ? w.breite : w.vorschau_breite, detail ? w.hoehe : w.vorschau_hoehe);
  img.alt = alt(w);
  img.decoding = 'async';
  if(!detail) img.loading = 'lazy';
  img.src = `${pfad}.${(detail ? w.detail_webp : w.vorschau_webp) ? 'webp' : 'jpg'}`;
  return img;
}

function karte(w) {
  const a = document.createElement('a');
  a.className = 'karte';
  a.href = `#werk-${w.id}`;
  a.style.setProperty('--ar', w.breite / w.hoehe);
  const rahmen = Object.assign(document.createElement('span'), { className: 'rahmen' });
  rahmen.append(bild(w));
  a.append(rahmen,
    Object.assign(document.createElement('span'), { className: 'zeile1', textContent: zeile1(w) }),
    Object.assign(document.createElement('span'), { className: 'zeile2', textContent: zeile2(w) }));
  return a;
}

/* ---------- Hängung: 36 Plätze außen, 24 innen, in Gehrichtung sortiert ---------- */

const TAU = Math.PI * 2, R = 18, RIN = 12.2, H = 6.2, PY = 1.95, SCHRITT = TAU / 36;
const plaetze = [
  ...Array.from({ length: 36 }, (_, s) => ({ aussen: true, winkel: -s * TAU / 36 })),
  ...Array.from({ length: 24 }, (_, k) => ({ aussen: false, winkel: -(k + .5) * TAU / 24 }))
].sort((a, b) => b.winkel - a.winkel);
// Das Zitat hängt vor den Selbstportraits, das Foto der Künstlerin schließt den Rundgang.
const haengung = alleWerke.map(werk => ({ werk }));
haengung.splice(alleWerke.findIndex(w => gruppeVon(w) === 'Selbstportraits'), 0, { zitat: true });
haengung.push({ foto: { src: `${BILDER}christiane.webp`, ar: 1328 / 747 } });
plaetze.forEach((p, i) => Object.assign(p, haengung[i]));
const platzVon = w => plaetze.find(p => p.werk === w);

function format(p) {
  // Gleiche Bildfläche für alle Formate; kleine Blätter hängen etwas kleiner als große.
  const ar = p.werk ? p.werk.breite / p.werk.hoehe : p.foto ? p.foto.ar : 1.3;
  let faktor = 1;
  if(p.werk) {
    const [b, h] = (p.werk.masse.match(/[\d,]+/g) || ['40', '40']).map(z => parseFloat(z.replace(',', '.')));
    faktor = .84 + .22 * Math.min(1, Math.sqrt(b * h) / 60);
  }
  const flaeche = 1.36 * 1.83 * faktor * faktor;
  let b = Math.sqrt(flaeche * ar), h = b / ar;
  const passt = Math.min(1, 2 / b, 1.98 / h);
  return [b * passt, h * passt];
}

/* ---------- Raum ---------- */

let renderer, szene, kamera, bereitZumZeigen = false, schmutzig = true;
const raumEl = $('#raum'), canvas = $('#buehne');

function verlauf(breite, hoehe, male) {
  const c = document.createElement('canvas');
  c.width = breite; c.height = hoehe;
  male(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const stufen = (g, liste) => { liste.forEach(([s, f]) => g.addColorStop(s, f)); return g; };
const senkrecht = liste => verlauf(4, 256, x => { x.fillStyle = stufen(x.createLinearGradient(0, 0, 0, 256), liste); x.fillRect(0, 0, 4, 256); });
const strahl = liste => verlauf(256, 256, x => { x.fillStyle = stufen(x.createRadialGradient(128, 128, 0, 128, 128, 128), liste); x.fillRect(0, 0, 256, 256); });
const flaeche = (b, h, opt) => new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial(opt));

function baueRaum() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  szene = new THREE.Scene();
  szene.background = new THREE.Color('#FFF9EC');
  szene.fog = new THREE.Fog('#FFF9EC', 10, 46);
  kamera = new THREE.PerspectiveCamera(56, 1, .05, 100);

  const wand = (radius, teile, seite, farben) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, H, teile, 1, true), new THREE.MeshBasicMaterial({ map: senkrecht(farben), side: seite }));
    m.position.y = H / 2;
    szene.add(m);
  };
  wand(R, 160, THREE.BackSide, [[0, '#F5EBD8'], [.2, '#FBF3E3'], [.6, '#FBF3E3'], [.86, '#F8EDD9'], [1, '#EFDFC4']]);
  wand(RIN, 120, THREE.FrontSide, [[0, '#F7EEDD'], [.3, '#FFFAF0'], [.8, '#FDF5E6'], [1, '#F1E1C6']]);

  const boden = new THREE.Mesh(new THREE.CircleGeometry(R, 160), new THREE.MeshBasicMaterial({
    map: verlauf(1024, 1024, x => {
      x.fillStyle = stufen(x.createRadialGradient(512, 512, 512 * RIN / R, 512, 512, 512), [[0, '#EDD6B0'], [.55, '#F3E1C3'], [1, '#EFDAB8']]);
      x.fillRect(0, 0, 1024, 1024);
    })
  }));
  boden.rotation.x = -Math.PI / 2;
  szene.add(boden);
  const decke = new THREE.Mesh(new THREE.CircleGeometry(R, 160), new THREE.MeshBasicMaterial({ color: '#FAF1E0', side: THREE.BackSide }));
  decke.rotation.x = -Math.PI / 2;
  decke.position.y = H;
  szene.add(decke);

  const schein = strahl([[0, 'rgba(255,255,255,.95)'], [.35, 'rgba(255,255,255,.95)'], [1, 'rgba(255,255,255,0)']]);
  const schatten = strahl([[0, 'rgba(120,90,50,.28)'], [.25, 'rgba(120,90,50,.28)'], [1, 'rgba(120,90,50,0)']]);
  const holz = new THREE.MeshBasicMaterial({ color: '#D3AA72' });

  for(const p of plaetze) {
    const g = new THREE.Group();
    const radius = p.aussen ? R - .1 : RIN + .02;
    g.position.set(radius * Math.cos(p.winkel), 0, radius * Math.sin(p.winkel));
    if(p.aussen) g.lookAt(0, 0, 0); else g.lookAt(g.position.x * 2, 0, g.position.z * 2);
    p.gruppe3d = g;
    szene.add(g);
    if(p.zitat) { g.add(zitatFlaeche()); continue; }

    const [b, h] = [p.b, p.h] = format(p);
    // Druckgrafik bekommt ein Passepartout, Malerei hängt direkt im Rahmen.
    const rand = p.werk && p.werk.gruppe !== 'Malerei' ? .1 : 0;
    const licht = flaeche(2.1 * b, 1.75 * h, { map: schein, transparent: true, depthWrite: false });
    licht.position.set(0, PY + .05, .005);
    const tief = flaeche(1.25 * b + rand * 2, 1.18 * h + rand * 2, { map: schatten, transparent: true, depthWrite: false });
    tief.position.set(.05, PY - .06, .01);
    tief.renderOrder = 1;
    const rahmen = new THREE.Mesh(new THREE.BoxGeometry(b + rand * 2 + .07, h + rand * 2 + .07, .06), holz);
    rahmen.position.set(0, PY, .045);
    const karton = flaeche(b + rand * 2, h + rand * 2, { color: '#FFFDF7' });
    karton.position.set(0, PY, .077);
    const druck = flaeche(b, h, { color: '#F1E6D2' });
    druck.position.set(0, PY, .08);
    druck.userData.platz = karton.userData.platz = rahmen.userData.platz = p;
    p.druck = druck;
    g.add(licht, tief, rahmen, karton, druck);
    if(p.werk) {
      const schild = schildFlaeche(p.werk);
      schild.position.set(-b / 2 - rand + .75, PY - h / 2 - rand - .3, .02);
      schild.renderOrder = 2;
      g.add(schild);
    }
  }
}

function textflaeche(b, h, meterBreite, male) {
  const t = verlauf(b, h, male);
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return flaeche(meterBreite, meterBreite * h / b, { map: t, transparent: true, depthWrite: false });
}
const passend = (x, text, stil, groesse, familie, max) => {
  do { x.font = `${stil} ${groesse}px ${familie}`; groesse -= 2; } while(x.measureText(text).width > max && groesse > 20);
  return text;
};
const schildFlaeche = w => textflaeche(1024, 220, 1.5, x => {
  x.fillStyle = '#3A3550';
  x.fillText(passend(x, zeile1(w), '500', 64, 'Newsreader', 1010), 2, 84);
  x.globalAlpha = .8;
  x.fillText(passend(x, zeile2(w), '400', 38, '"DM Mono"', 1010), 2, 152);
});
function zitatFlaeche() {
  const m = textflaeche(1024, 760, 2.3, x => {
    x.fillStyle = '#3A3550';
    x.font = 'italic 400 104px Newsreader';
    ['„Kreativität ist', 'der Spaß, den man', 'als Arbeit', 'verkaufen kann.“'].forEach((t, i) => x.fillText(t, 10, 120 + i * 124));
    x.font = '400 42px "DM Mono"';
    x.fillText('Andy Warhol', 14, 610);
  });
  m.position.set(0, PY, .02);
  m.renderOrder = 2;
  return m;
}

function ladeTexturen() {
  const lader = new THREE.TextureLoader();
  const lade = p => new Promise(fertig => {
    const src = p.foto ? p.foto.src : bild(p.werk).src;
    lader.load(src, t => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      p.druck.material.map = t;
      p.druck.material.color.set('#fff');
      p.druck.material.needsUpdate = true;
      schmutzig = true;
      fertig();
    }, undefined, fertig);
  });
  // Zuerst die Bilder im Blickfeld, dann den Rest vom Startpunkt aus in beide Richtungen.
  const abstand = p => { const a = Math.abs(Math.atan2(Math.sin(p.winkel - th), Math.cos(p.winkel - th))); return a; };
  const reihe = plaetze.filter(p => p.druck).sort((a, b) => abstand(a) - abstand(b));
  const vorn = Promise.all(reihe.slice(0, 14).map(lade));
  vorn.then(async () => {
    const rest = reihe.slice(14);
    await Promise.all(Array.from({ length: 4 }, async () => { while(rest.length) await lade(rest.shift()); }));
  });
  return vorn;
}

/* ---------- Kamera ---------- */

const hochkant = () => innerWidth < innerHeight;
// Abstand zum ersten Bild einer Gruppe: so weit davor, dass es gleich im Blick ist.
const D = () => hochkant() ? .14 + .9 * SCHRITT : .14 + SCHRITT;
let th = D(), ziel = th;       // Gehwinkel: kleiner = weiter vorn
let modus = 'gehen';           // gehen | gleiten | fokus
let fokusPlatz = null, gleiten = null;
let pose = gehPose(th);

function gehPose(t) {
  return hochkant() ? { th: t, r: 15.4, yaw: -.42, y: 1.9, pitch: -.1 } : { th: t, r: 15.6, yaw: -.3, y: 1.92, pitch: -.12 };
}
function fokusPose(p) {
  const weit = hochkant() ? 5.2 : 4.26;
  return {
    th: naechsterWinkel(p.winkel, pose.th), r: p.aussen ? R - weit : RIN + weit,
    yaw: p.aussen ? Math.PI / 2 : -Math.PI / 2, y: PY - (hochkant() ? .75 : .52), pitch: 0
  };
}
const naechsterWinkel = (w, bezug) => w + TAU * Math.round((bezug - w) / TAU);

function setzeKamera() {
  const { th: t, r, yaw, y, pitch } = pose, c = Math.cos(t), s = Math.sin(t);
  kamera.position.set(r * c, y, r * s);
  kamera.lookAt(r * c + Math.cos(yaw) * s + Math.sin(yaw) * c, y + pitch, r * s - Math.cos(yaw) * c + Math.sin(yaw) * s);
}

const raus = n => t => 1 - (1 - t) ** n;
const sanft = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
const expo = t => t >= 1 ? 1 : 1 - 2 ** (-10 * t);

function gleite(nach, { ms = 950, kurven = {}, danach }) {
  modus = 'gleiten';
  gleiten = { von: { ...pose }, nach, start: performance.now(), ms: dauer(ms), kurven, danach };
  schmutzig = true;
}

function trittHeran(p, ms = 950, kurve = raus(4)) {
  fokusPlatz = p;
  hinweise(true);
  gleite(fokusPose(p), { ms, kurven: { th: kurve, yaw: raus(2) }, danach: () => { modus = 'fokus'; zeigePille(); } });
  standort();
}
function trittZurueck() {
  if(!fokusPlatz) return;
  fokusPlatz = null;
  versteckePille();
  hinweise(false);
  geheZu(pose.th + D(), 950, { th: raus(4), yaw: raus(2) });
}
function geheZu(winkel, ms, kurven = {}) {
  th = ziel = winkel;
  gleite(gehPose(winkel), { ms, kurven, danach: () => { modus = 'gehen'; } });
}
function geheZurGruppe(name) {
  versteckePille();
  const p = plaetze.find(q => q.werk && gruppeVon(q.werk) === name);
  // Am Handy passt nur wenig Wand ins Bild, dort geht es direkt vor das erste Werk.
  if(hochkant()) return trittHeran(p, 950 + Math.abs(naechsterWinkel(p.winkel, pose.th) - pose.th) * 550, sanft);
  fokusPlatz = null;
  hinweise(false);
  const w = naechsterWinkel(p.winkel + D(), pose.th);
  geheZu(w, 900 + Math.abs(w - pose.th) * 550, { th: sanft });
}
function schritt(d) {
  if(modus === 'fokus' || (modus === 'gleiten' && fokusPlatz)) {
    // Vor einem Bild führen die Pfeile direkt zum nächsten Bild.
    let i = plaetze.indexOf(fokusPlatz);
    do { i = (i + d + plaetze.length) % plaetze.length; } while(!plaetze[i].druck);
    versteckePille();
    trittHeran(plaetze[i]);
  } else {
    if(modus === 'gleiten') return;
    ziel = (Math.round((ziel - D()) / SCHRITT) - d) * SCHRITT + D();
    schmutzig = true;
  }
}

function hinweise(nah) {
  const tippen = beruehrung.matches;
  $('#hinweis1').textContent = nah ? (tippen ? 'Antippen öffnet das Werk' : 'Nochmal klicken öffnet das Werk')
    : tippen ? 'Wischen zum Gehen' : 'Scrollen oder ziehen zum Gehen';
  $('#hinweis2').textContent = nah ? (tippen ? 'Daneben tippen: zurück' : 'Esc oder daneben klicken: zurück')
    : tippen ? 'Bild antippen zum Nähertreten' : 'Bild anklicken zum Nähertreten';
}

let letzteGruppe;
function standort() {
  const blick = pose.th - D();
  let nah = null, min = 9;
  for(const p of plaetze) {
    if(!p.werk) continue;
    const a = Math.abs(Math.atan2(Math.sin(p.winkel - blick), Math.cos(p.winkel - blick)));
    if(a < min) { min = a; nah = p; }
  }
  const g = fokusPlatz?.werk ? gruppeVon(fokusPlatz.werk) : gruppeVon(nah.werk);
  const text = fokusPlatz ? (fokusPlatz.werk ? zeile1(fokusPlatz.werk) : 'Christiane Pönisch') : g;
  if($('#standort').textContent !== text) $('#standort').textContent = text;
  if(g === letzteGruppe) return;
  letzteGruppe = g;
  document.querySelectorAll('#raeume button').forEach(b => {
    const an = b.textContent === g;
    b.toggleAttribute('aria-current', an);
    if(an) {
      b.setAttribute('aria-current', 'true');
      if(klein.matches) b.parentElement.scrollTo({ left: b.offsetLeft - 16, behavior: ruhig.matches ? 'auto' : 'smooth' });
    }
  });
}

let letzte = performance.now();
function takt(jetzt) {
  requestAnimationFrame(takt);
  const dt = Math.min(.1, (jetzt - letzte) / 1000);
  letzte = jetzt;
  if(!bereitZumZeigen || (document.body.dataset.ansicht !== 'raum' && !gleiten)) return;
  if(gleiten) {
    const g = gleiten, t = g.ms ? Math.min(1, Math.max(0, (jetzt - g.start) / g.ms)) : 1;
    for(const k in g.nach) pose[k] = g.von[k] + (g.nach[k] - g.von[k]) * (g.kurven[k] || g.kurven.alle || raus(3))(t);
    schmutzig = true;
    if(t === 1) { gleiten = null; g.danach?.(); }
  } else if(modus === 'gehen' && Math.abs(ziel - th) > 1e-5) {
    th = ruhig.matches ? ziel : th + (ziel - th) * (1 - Math.exp(-dt / .36));
    pose = gehPose(th);
    schmutzig = true;
  }
  if(!schmutzig) return;
  schmutzig = false;
  setzeKamera();
  renderer.render(szene, kamera);
  standort();
}

function groesse() {
  if(!renderer) return;
  renderer.setSize(innerWidth, innerHeight, false);
  kamera.aspect = innerWidth / innerHeight;
  kamera.fov = hochkant() ? 64 : 56;
  kamera.updateProjectionMatrix();
  if(modus === 'fokus') { pose = fokusPose(fokusPlatz); setzeKamera(); kamera.updateMatrixWorld(); zeigePille(); }
  else if(modus === 'gehen') pose = gehPose(th);
  schmutzig = true;
}

/* ---------- Bedienung im Raum ---------- */

const strahler = new THREE.Raycaster();
function trefferBei(x, y) {
  strahler.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), kamera);
  // Die Innenwand verdeckt Bilder dahinter; deshalb nur Treffer bis zur Wandfläche werten.
  const t = strahler.intersectObjects(szene.children, true).find(o => !o.object.material.transparent);
  return t?.object.userData.platz || null;
}

function rechteck(p) {
  kamera.updateMatrixWorld();
  const xs = [], ys = [];
  for(const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const v = new THREE.Vector3(sx * p.b / 2, sy * p.h / 2, 0).applyMatrix4(p.druck.matrixWorld).project(kamera);
    xs.push((v.x + 1) / 2 * innerWidth); ys.push((1 - v.y) / 2 * innerHeight);
  }
  const left = Math.min(...xs), top = Math.min(...ys);
  return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
}

const pille = $('#oeffnen');
const beruehrung = matchMedia('(hover: none)');
const setzePille = (x, y) => { pille.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; };
function zeigePille() {
  if(!(klein.matches || beruehrung.matches) || !fokusPlatz || document.body.dataset.ansicht !== 'raum') return;
  const r = rechteck(fokusPlatz);
  setzePille(r.left + r.width / 2, r.top + r.height + 4);
  pille.classList.add('an', 'fest');
}
function versteckePille() { pille.classList.remove('an', 'fest'); }

function oeffnePlatz(p) {
  versteckePille();
  if(p.werk) gehe(`#werk-${p.werk.id}`, { von: rechteck(p) });
  else gehe('#ueber-mich');
}
pille.onclick = () => fokusPlatz && oeffnePlatz(fokusPlatz);

let zug = null;
raumEl.addEventListener('pointerdown', e => {
  if(e.button) return;
  zug = { x: e.clientX, y: e.clientY, ziel, gezogen: false };
  raumEl.setPointerCapture(e.pointerId);
});
raumEl.addEventListener('pointermove', e => {
  if(!renderer) return;
  if(zug) {
    const dx = e.clientX - zug.x, dy = e.clientY - zug.y;
    if(!zug.gezogen && Math.hypot(dx, dy) > 6) {
      zug.gezogen = true;
      raumEl.classList.add('zieht');
      if(fokusPlatz) { trittZurueck(); zug.sperre = true; }
    }
    if(zug.gezogen && !zug.sperre && modus === 'gehen') {
      ziel = zug.ziel + (Math.abs(dx) > Math.abs(dy) ? dx : dy) * (klein.matches ? .0042 : .0022);
    }
    return;
  }
  if(e.pointerType === 'touch') return;
  const p = trefferBei(e.clientX, e.clientY);
  raumEl.classList.toggle('ueber-bild', !!p);
  const an = modus === 'fokus' && p === fokusPlatz;
  if(an) setzePille(e.clientX, e.clientY);
  if(!pille.classList.contains('fest')) pille.classList.toggle('an', an);
});
raumEl.addEventListener('pointerleave', () => { if(!pille.classList.contains('fest')) versteckePille(); });
const loslassen = e => {
  if(!zug) return;
  const klick = !zug.gezogen && e.type === 'pointerup';
  zug = null;
  raumEl.classList.remove('zieht');
  if(!klick || !renderer) return;
  const p = trefferBei(e.clientX, e.clientY);
  if(p && p === fokusPlatz) { if(modus === 'fokus') oeffnePlatz(p); }
  else if(p) { versteckePille(); trittHeran(p); }
  else trittZurueck();
};
raumEl.addEventListener('pointerup', loslassen);
raumEl.addEventListener('pointercancel', loslassen);

let radSperre = 0;
raumEl.addEventListener('wheel', e => {
  e.preventDefault();
  const jetzt = performance.now();
  if(fokusPlatz) { trittZurueck(); radSperre = jetzt + 950; return; }
  if(jetzt < radSperre || modus !== 'gehen') return;
  const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  ziel -= d * (e.deltaMode === 1 ? 33 : 1) * .0016;
}, { passive: false });

$('#weiter').onclick = () => schritt(1);
$('#zurueck').onclick = () => schritt(-1);

addEventListener('keydown', e => {
  if((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#suche').focus(); return; }
  if(document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
  const tippt = e.target.matches('input');
  const ansicht = document.body.dataset.ansicht;
  if(e.key === 'Escape') {
    if(tippt) { e.target.value = ''; e.target.blur(); if(ansicht === 'liste') zeichneListe(); return; }
    if(ansicht === 'raum') trittZurueck(); else gehe('#rundgang');
    return;
  }
  if(tippt) return;
  if(ansicht === 'werk') {
    if(e.key === 'ArrowRight') blaettere(1);
    if(e.key === 'ArrowLeft') blaettere(-1);
  }
  if(ansicht !== 'raum' || !renderer) return;
  if(e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); schritt(1); }
  if(e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); schritt(-1); }
  if(e.key === 'Enter' && !e.target.closest('a, button')) {
    if(modus === 'fokus') oeffnePlatz(fokusPlatz);
    else if(modus === 'gehen') {
      const blick = pose.th - D();
      trittHeran(plaetze.filter(p => p.druck).reduce((a, b) =>
        Math.abs(naechsterWinkel(b.winkel, blick) - blick) < Math.abs(naechsterWinkel(a.winkel, blick) - blick) ? b : a));
    }
  }
});

/* ---------- Ansichten ---------- */

const seiten = { werk: $('#werk'), liste: $('#liste'), ueber: $('#ueber') };
let aktuellesWerk = null, detailUhr;

function lies(hash) {
  const m = hash.match(/^#werk-(\d+)$/);
  if(m && nachNummer(+m[1])) return { ansicht: 'werk', werk: nachNummer(+m[1]) };
  if(hash === '#arbeiten') return { ansicht: 'liste' };
  if(hash === '#ueber-mich') return { ansicht: 'ueber' };
  return { ansicht: renderer ? 'raum' : 'liste' };
}

function gehe(hash, opt = {}) {
  if(hash === '#kontakt') return oeffneKontakt();
  if(hash !== location.hash) history.pushState(null, '', hash);
  zeige(lies(hash), opt);
}

function zeige({ ansicht, werk: w }, { von, sofort } = {}) {
  const vorher = document.body.dataset.ansicht;
  document.querySelectorAll('.flieger').forEach(f => f.remove());
  if(ansicht === 'werk') fuelleWerk(w);
  if(ansicht === 'liste') zeichneListe();
  for(const [name, el] of Object.entries(seiten)) {
    el.getAnimations().forEach(a => a.cancel());
    clearTimeout(el.uhr);
    if(name === ansicht) {
      el.classList.remove('geht');
      if(el.hidden) { el.hidden = false; el.classList.toggle('kommt', !sofort); }
      if(name !== 'liste' || vorher === 'raum') el.scrollTop = 0;
    } else if(!el.hidden) {
      el.classList.add('geht');
      el.uhr = setTimeout(() => { el.hidden = true; el.classList.remove('geht', 'kommt'); }, dauer(300));
    }
  }
  document.body.dataset.ansicht = ansicht;
  raumEl.inert = $('.gui').inert = ansicht !== 'raum';
  document.querySelectorAll('[data-ziel]').forEach(a => {
    if(a.dataset.ziel === ansicht) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  document.title = `${ansicht === 'werk' ? titelVon(w) + (w.titel ? '' : ` (Nr. ${w.id})`) + ' – ' : ansicht === 'liste' ? 'Arbeiten – ' : ansicht === 'ueber' ? 'Über Mich – ' : ''}Christiane Pönisch${ansicht === 'raum' ? ' – Malerei und Grafik' : ''}`;
  versteckePille();

  if(ansicht === 'werk') fliege(von);
  if(ansicht === 'raum') {
    // Zurück im Raum steht man vor dem zuletzt gezeigten Werk.
    if(aktuellesWerk && vorher !== 'raum') {
      const p = platzVon(aktuellesWerk);
      if(fokusPlatz !== p || modus !== 'fokus') {
        pose = gehPose(naechsterWinkel(p.winkel + D(), pose.th));
        trittHeran(p);
      } else zeigePille();
    }
    aktuellesWerk = null;
    schmutzig = true;
  } else if(vorher !== ansicht && document.activeElement !== $('#suche')) {
    seiten[ansicht].querySelector('h2').focus({ preventScroll: true });
  }
}

/* Das Bild fliegt von seinem Platz auf die Werkseite. */
function fliege(von) {
  const seite = seiten.werk, rahmen = $('#werk-bild');
  clearTimeout(detailUhr);
  rahmen.classList.remove('wartet');
  seite.classList.remove('oeffnet');
  if(!von || ruhig.matches) return;
  const nach = rahmen.getBoundingClientRect();
  if(!nach.width) return;
  const f = bild(aktuellesWerk);
  f.loading = 'eager';
  f.alt = '';
  f.className = 'flieger';
  Object.assign(f.style, { left: `${nach.left}px`, top: `${nach.top}px`, width: `${nach.width}px`, height: `${nach.height}px` });
  document.body.append(f);
  rahmen.classList.add('wartet');
  seite.classList.add('oeffnet');
  const a = f.animate([
    { transform: `translate(${von.left - nach.left}px, ${von.top - nach.top}px) scale(${von.width / nach.width}, ${von.height / nach.height})` },
    { transform: 'none' }
  ], { duration: 420, easing: 'cubic-bezier(.25,.75,.25,1)', fill: 'both' });
  a.onfinish = () => { rahmen.classList.remove('wartet'); f.remove(); };
  detailUhr = setTimeout(() => seite.classList.remove('oeffnet'), 520);
}

function fuelleWerk(w) {
  aktuellesWerk = w;
  const rahmen = $('#werk-bild');
  rahmen.style.setProperty('--ar', w.breite / w.hoehe);
  const klar = bild(w);
  klar.loading = 'eager';
  rahmen.replaceChildren(klar);
  // Erst die Vorschau zeigen, dann unmerklich gegen das große Bild tauschen.
  const gross = bild(w, true);
  gross.decode().then(() => { if(aktuellesWerk === w && klar.isConnected) klar.replaceWith(gross); }).catch(() => {});
  $('#werk-stand').textContent = `${w.id} / ${alleWerke.length}`;
  $('#werk-raum').hidden = !renderer;
  $('#werk-titel').textContent = w.titel === 'o.T.' ? 'o. T.' : titelVon(w);
  const g = gruppeVon(w);
  const zeilen = [['Nummer', w.id], ['Jahr', w.jahr || 'ohne Jahr'], ['Breite x Höhe', w.masse], ['Technik', technikKurz(w.technik)],
    ['Werkgruppe', w.gruppe === 'Malerei' ? `Malerei, ${g}` : g]];
  $('#werk-daten').replaceChildren(...zeilen.map(([k, v]) => {
    const div = document.createElement('div');
    div.append(Object.assign(document.createElement('dt'), { textContent: k }), Object.assign(document.createElement('dd'), { textContent: v }));
    return div;
  }));
  const gleiche = alleWerke.filter(x => gruppeVon(x) === g), i = gleiche.indexOf(w);
  const weitere = Array.from({ length: Math.min(4, gleiche.length - 1) }, (_, n) => gleiche[(i + 1 + n) % gleiche.length]);
  $('#band-titel').textContent = g === 'Selbstportraits' ? 'Weitere Selbstportraits' : `Mehr aus ${g}`;
  $('#band-reihe').replaceChildren(...weitere.map(karte));
}
function blaettere(d) {
  const i = alleWerke.indexOf(aktuellesWerk);
  gehe(`#werk-${alleWerke[(i + d + alleWerke.length) % alleWerke.length].id}`);
}
$('#werk-vor').onclick = () => blaettere(-1);
$('#werk-nach').onclick = () => blaettere(1);
$('#werk-raum').onclick = () => gehe('#rundgang');
$('#werk-bild').onclick = $('#werk-lupe').onclick = () => oeffneLupe(aktuellesWerk);
$('#werk-anfrage').onclick = () => oeffneKontakt(aktuellesWerk);

/* Liste mit Gruppenfilter und Suche */
let filter = 'Alle';
const suchfeld = $('#suche');
$('#filter').append(...['Alle', ...gruppen].map(g => {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: g });
  b.onclick = () => { filter = g; zeichneListe(); seiten.liste.scrollTop = 0; };
  return b;
}));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
let listenStand;
function zeichneListe() {
  const frage = norm(suchfeld.value.trim());
  const stand = `${filter}|${frage}`;
  if(stand === listenStand) return;
  listenStand = stand;
  document.querySelectorAll('#filter button').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === filter)));
  const gefunden = alleWerke.filter(w => (filter === 'Alle' || gruppeVon(w) === filter)
    && (!frage || norm([w.id, w.titel || 'ohne Titel', w.jahr, w.technik, w.gruppe, gruppeVon(w), w.motiv].join(' ')).includes(frage)));
  $('#treffer').textContent = gefunden.length ? `${gefunden.length} ${gefunden.length === 1 ? 'Werk' : 'Werke'}`
    : 'Kein Werk gefunden. Bitte einen anderen Begriff oder eine andere Werkgruppe versuchen.';
  $('#karten').replaceChildren(...gefunden.map(karte));
}
suchfeld.addEventListener('input', () => {
  if(suchfeld.value.trim()) filter = 'Alle';
  if(document.body.dataset.ansicht !== 'liste') gehe('#arbeiten'); else zeichneListe();
});
$('.suche').onsubmit = e => { e.preventDefault(); gehe('#arbeiten'); };

/* Dialoge */
const kontakt = $('#kontakt'), lupe = $('#lupe');
function schliesse(d) {
  if(d !== kontakt) return d.close();
  d.classList.add('geht');
  setTimeout(() => { d.close(); d.classList.remove('geht'); }, dauer(280));
}
for(const d of [kontakt, lupe]) {
  d.querySelector('[data-schliessen]').onclick = () => schliesse(d);
  d.addEventListener('cancel', e => { e.preventDefault(); schliesse(d); });
}
kontakt.addEventListener('click', e => { if(e.target === kontakt && e.clientX < kontakt.getBoundingClientRect().left) schliesse(kontakt); });

const mail = $('.mailadresse'), adresse = `${mail.dataset.name}@${mail.dataset.domain}`;
mail.replaceChildren(Object.assign(document.createElement('a'), { textContent: adresse, href: `mailto:${adresse}` }));
function oeffneKontakt(w) {
  const box = $('#kontakt-werk');
  box.hidden = !w;
  if(w) {
    const text = document.createElement('div');
    text.append(Object.assign(document.createElement('strong'), { textContent: zeile1(w) }), Object.assign(document.createElement('small'), { textContent: zeile2(w) }));
    box.replaceChildren(bild(w), text);
  }
  $('#mailknopf').href = `mailto:${adresse}${w ? `?subject=${encodeURIComponent(`Frage zu Werk ${zeile1(w)}`)}` : ''}`;
  if(!kontakt.open) kontakt.showModal();
}

function oeffneLupe(w) {
  const f = $('#lupe-flaeche');
  f.classList.remove('nah');
  f.replaceChildren(bild(w, true));
  lupe.showModal();
}
$('#lupe-flaeche').onclick = e => {
  const f = e.currentTarget, img = f.firstChild, r = img.getBoundingClientRect();
  if(e.target !== img) return schliesse(lupe);
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  if(f.classList.toggle('nah')) f.scrollTo(img.offsetWidth * x - innerWidth / 2, img.offsetHeight * y - innerHeight / 2);
};

/* Links führen über gehe(), damit Übergänge und Zurück-Taste funktionieren. */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if(!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  const img = a.querySelector('.rahmen img');
  const von = img?.getBoundingClientRect();
  if(a.hash === '#rundgang' && document.body.dataset.ansicht === 'raum') return trittZurueck();
  gehe(a.hash, { von });
});
addEventListener('popstate', () => zeige(lies(location.hash)));

$('#raeume').append(...gruppen.map(g => {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: g });
  b.onclick = () => geheZurGruppe(g);
  return b;
}));
$('#selbst-reihe').append(...alleWerke.filter(w => gruppeVon(w) === 'Selbstportraits').map(karte));
document.querySelectorAll('.maske > span').forEach((el, i) => el.style.setProperty('--i', i));

/* ---------- Start ---------- */

async function start() {
  hinweise(false);
  const schriften = Promise.all(['500 64px Newsreader', 'italic 400 64px Newsreader', '400 38px "DM Mono"', '600 100px Oswald'].map(s => document.fonts.load(s, 'Aäöü„“'))).catch(() => {});
  const warte = ms => new Promise(r => setTimeout(r, ms));
  await Promise.race([schriften, warte(2500)]);
  try {
    baueRaum();
  } catch(fehler) {
    // Ohne 3D-Unterstützung (WebGL) bleibt die Liste als vollständige Ansicht.
    console.warn('3D-Rundgang nicht verfügbar, zeige Liste.', fehler);
    renderer = null;
    document.querySelectorAll('[data-ziel="raum"]').forEach(a => { a.hidden = true; });
  }
  if(renderer) {
    addEventListener('resize', groesse);
    groesse();
    const erste = ladeTexturen();
    if(lies(location.hash).ansicht === 'raum') await Promise.race([erste, warte(4000)]);
    bereitZumZeigen = true;
  }
  zeige(lies(location.hash), { sofort: true });
  if(location.hash === '#kontakt') oeffneKontakt();
  document.body.classList.add('bereit');
  if(!renderer) return;
  if(document.body.dataset.ansicht === 'raum') {
    pose = { ...gehPose(th), th: th + .16, r: gehPose(th).r - .35 };
    gleite(gehPose(th), { ms: 1400, kurven: { alle: expo }, danach: () => { modus = 'gehen'; } });
  }
  requestAnimationFrame(takt);
}
start();
