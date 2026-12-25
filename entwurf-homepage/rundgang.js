/* Rundgang: Alle Werke hängen einmal in einem ringförmigen Gang (three.js).
   Raummaße, Kamerafahrten und Zeiten folgen dem MotionSites-Design „Zestwell“. */
import { $, alleWerke, bild, gruppeVon, gruppen, zeile1, zeile2, ruhig, dauer, werkAusAdresse, fuelleWerk, fliege, verbinde, seitentitel, wechsleAdresse } from './werkseite.js';

let THREE; // lädt erst in start(), damit ein direkt verlinktes Werk nicht auf den Raum wartet
const klein = matchMedia('(max-width: 819px), (orientation: portrait) and (max-width: 1100px), (orientation: landscape) and (max-height: 500px)');

/* ---------- Hängung: jeder Platz trägt genau ein Werk, außen 35 und innen 23 ---------- */

const TAU = Math.PI * 2, R = 18, RIN = 12.2, H = 6.2, PY = 1.95;
const INNEN = Math.round(alleWerke.length * .4), AUSSEN = alleWerke.length - INNEN, SCHRITT = TAU / AUSSEN;
const plaetze = [
  ...Array.from({ length: AUSSEN }, (_, s) => ({ aussen: true, winkel: -s * SCHRITT })),
  ...Array.from({ length: INNEN }, (_, k) => ({ aussen: false, winkel: -(k + .5) * TAU / INNEN }))
].sort((a, b) => b.winkel - a.winkel); // in Gehrichtung
plaetze.forEach((p, i) => { p.werk = alleWerke[i]; });
const platzVon = w => plaetze.find(p => p.werk === w);

function format(p) {
  // Gleiche Bildfläche für alle Formate; kleine Blätter hängen etwas kleiner als große.
  const ar = p.werk.breite / p.werk.hoehe;
  const [cmB, cmH] = (p.werk.masse.match(/[\d,]+/g) || ['40', '40']).map(z => parseFloat(z.replace(',', '.')));
  const faktor = .84 + .22 * Math.min(1, Math.sqrt(cmB * cmH) / 60);
  const flaeche = 1.36 * 1.83 * faktor * faktor;
  let b = Math.sqrt(flaeche * ar), h = b / ar;
  const passt = Math.min(1, 2 / b, 1.98 / h);
  return [b * passt, h * passt];
}

/* ---------- Raum ---------- */

let renderer, szene, kamera, bereitZumZeigen = false, schmutzig = true;
const raumEl = $('#raum'), canvas = $('#buehne'), werkSeite = $('#werk');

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

let HOLZ, HOLZ_AN, ecke, strahler, TINTE_FARBE = '#292623';

function cssToken(name, fallback) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function baueRaum() {
  const papierFarbe = cssToken('--papier', '#FFF9EC');
  TINTE_FARBE = cssToken('--tinte', '#292623');
  HOLZ = new THREE.Color('#D3AA72');
  HOLZ_AN = new THREE.Color('#A8763C');
  ecke = new THREE.Vector3();
  strahler = new THREE.Raycaster();
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  // Nach einem Aussetzer der Grafik (z. B. Ruhezustand) den Raum von selbst wieder zeichnen.
  canvas.addEventListener('webglcontextrestored', () => { schmutzig = true; });
  szene = new THREE.Scene();
  szene.background = new THREE.Color(papierFarbe);
  szene.fog = new THREE.Fog(papierFarbe, 10, 46);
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
  for(const p of plaetze) {
    const g = new THREE.Group();
    const radius = p.aussen ? R - .1 : RIN + .02;
    g.position.set(radius * Math.cos(p.winkel), 0, radius * Math.sin(p.winkel));
    if(p.aussen) g.lookAt(0, 0, 0); else g.lookAt(g.position.x * 2, 0, g.position.z * 2);
    p.gruppe3d = g;
    p.ort = g.position.clone();
    p.vorn = new THREE.Vector3(Math.cos(p.winkel), 0, Math.sin(p.winkel)).multiplyScalar(p.aussen ? -1 : 1);
    p.hub = 0;
    szene.add(g);

    const [b, h] = [p.b, p.h] = format(p);
    // Druckgrafik bekommt ein Passepartout, Malerei hängt direkt im Rahmen.
    const rand = p.werk.gruppe !== 'Malerei' ? .1 : 0;
    const licht = flaeche(2.1 * b, 1.75 * h, { map: schein, transparent: true, depthWrite: false });
    licht.position.set(0, PY + .05, .005);
    const tief = flaeche(1.25 * b + rand * 2, 1.18 * h + rand * 2, { map: schatten, transparent: true, depthWrite: false });
    tief.position.set(.05, PY - .06, .01);
    tief.renderOrder = 1;
    const rahmen = new THREE.Mesh(new THREE.BoxGeometry(b + rand * 2 + .07, h + rand * 2 + .07, .06), new THREE.MeshBasicMaterial({ color: HOLZ }));
    p.rahmen = rahmen;
    rahmen.position.set(0, PY, .045);
    const karton = flaeche(b + rand * 2, h + rand * 2, { color: '#FFFDF7' });
    karton.position.set(0, PY, .077);
    const druck = flaeche(b, h, { color: '#F1E6D2' });
    druck.position.set(0, PY, .08);
    druck.userData.platz = karton.userData.platz = rahmen.userData.platz = p;
    p.druck = druck;
    g.add(licht, tief, rahmen, karton, druck);
    const schild = schildFlaeche(p.werk);
    schild.position.set(-b / 2 - rand + .75, PY - h / 2 - rand - .3, .02);
    schild.renderOrder = 2;
    g.add(schild);
    p.schild = schild;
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
  x.fillStyle = TINTE_FARBE;
  x.fillText(passend(x, zeile1(w), '500', 64, 'Newsreader', 1010), 2, 84);
  x.globalAlpha = .8;
  x.fillText(passend(x, zeile2(w), '400', 38, '"DM Mono"', 1010), 2, 152);
});
const lade = p => p.laedt ??= new Promise(fertig => {
  new THREE.TextureLoader().load(bild(p.werk).src, t => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    p.druck.material.map = t;
    p.druck.material.color.set('#fff');
    p.druck.material.needsUpdate = true;
    schmutzig = true;
    fertig();
  }, undefined, () => { p.laedt = undefined; fertig(); }); // nach einem Fehler darf das Bild erneut laden
});
// Lädt nur, was von hier aus zu sehen ist: nach vorn ein Viertel des Gangs, nach hinten ein paar Bilder.
// Der Rest folgt beim Gehen. Das Ergebnis wartet auf die 14 nächsten Bilder.
let geladenBei;
function ladeUmgebung(t) {
  geladenBei = t;
  const nah = plaetze.map(p => [p, Math.atan2(Math.sin(p.winkel - t), Math.cos(p.winkel - t))])
    .filter(([, a]) => a > -1.7 && a < .6).sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]));
  return Promise.all(nah.map(([p]) => lade(p)).slice(0, 14));
}

// Kommt das Netz zurück, füllen sich leere Rahmen von selbst.
addEventListener('online', () => { if(bereitZumZeigen) ladeUmgebung(pose.th); });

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

// Bei reduzierter Bewegung springt die Kamera; eine kurze Überblendung zeigt, dass sich etwas geändert hat.
const blende = () => { if(ruhig.matches && bereitZumZeigen) canvas.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 140, easing: 'ease-out' }); };

function gleite(nach, { ms = 950, kurven = {}, danach }) {
  blende();
  modus = 'gleiten';
  gleiten = { von: { ...pose }, nach, start: performance.now(), ms: dauer(ms), kurven, danach };
  schmutzig = true;
}

function bildUrlSetzen(id = null) {
  if(!werkSeite.hidden) return;
  const basis = `${location.pathname}${location.search}`;
  if(id) {
    const zielHash = `#bild-${id}`;
    if(location.hash !== zielHash) history.replaceState(null, '', `${basis}${zielHash}`);
  } else if(location.hash.startsWith('#bild-')) {
    history.replaceState(null, '', basis);
  }
}

function trittHeran(p, ms = 950, kurve = raus(4)) {
  lade(p);
  fokusPlatz = p;
  hebe(null);
  hinweise(true);
  bildUrlSetzen(p.werk.id);
  gleite(fokusPose(p), { ms, kurven: { th: kurve, yaw: raus(2) }, danach: () => { modus = 'fokus'; zeigePille(); } });
  standort();
}
function trittZurueck() {
  if(!fokusPlatz || !bereitZumZeigen) return;
  fokusPlatz = null;
  versteckePille();
  hinweise(false);
  bildUrlSetzen(null);
  geheZu(pose.th + D(), 500, { th: raus(4), yaw: raus(2) });
}
function geheZu(winkel, ms, kurven = {}) {
  th = ziel = winkel;
  ladeUmgebung(winkel);
  gleite(gehPose(winkel), { ms, kurven, danach: () => { modus = 'gehen'; } });
}
function geheZurGruppe(name) {
  versteckePille();
  const p = plaetze.find(q => gruppeVon(q.werk) === name);
  // Am Handy passt nur wenig Wand ins Bild, dort geht es direkt vor das erste Werk.
  if(hochkant()) return trittHeran(p, 950 + Math.abs(naechsterWinkel(p.winkel, pose.th) - pose.th) * 550, sanft);
  fokusPlatz = null;
  hinweise(false);
  bildUrlSetzen(null);
  if(document.activeElement?.closest('#raeume')) $('#inhalt').focus({ preventScroll: true });
  const w = naechsterWinkel(p.winkel + D(), pose.th);
  geheZu(w, 900 + Math.abs(w - pose.th) * 550, { th: sanft });
}
function schritt(d) {
  if(modus === 'fokus' || (modus === 'gleiten' && fokusPlatz)) {
    // Vor einem Bild führen die Pfeile direkt zum nächsten Bild.
    const p = plaetze[(plaetze.indexOf(fokusPlatz) + d + plaetze.length) % plaetze.length];
    versteckePille();
    // Hängt es gegenüber, dreht sich der Blick um 180 Grad; das braucht etwas mehr Zeit.
    trittHeran(p, p.aussen === fokusPlatz.aussen ? 450 : 650);
  } else {
    ziel = (Math.round((ziel - D()) / SCHRITT) - d) * SCHRITT + D();
    blende();
    schmutzig = true;
  }
}

// Vor einem Bild steht kurz, wie es weitergeht; beim Gehen bleibt der Raum frei von Text.
function hinweise(nah) {
  const tasten = document.documentElement.classList.contains('tastatur-bedienung');
  const tippen = beruehrung.matches || klein.matches || matchMedia('(pointer: coarse)').matches;
  const knopf = document.activeElement?.closest('a, button, input');
  $('#hinweis1').textContent = !nah ? '' : tasten ? (knopf && !aktionen.contains(knopf) ? 'Mit Tab zu „Werk öffnen“' : 'Enter öffnet das Werk') : tippen ? 'Antippen oder „Werk öffnen“' : 'Bild anklicken oder „Werk öffnen“';
  $('#hinweis2').textContent = !nah ? '' : tasten ? 'Esc: zurück' : tippen ? '„Zurück“ oder daneben tippen' : 'Esc oder „Zurück“';
  document.body.classList.toggle('vor-bild', nah);
  messeText();
}

// Schilder blenden aus, bevor sie hinter Überschrift, Gruppenleiste oder Knöpfe geraten.
let belegt = [];
function messeText() {
  belegt = ['.titelblock', '.raeume', '.gui .umschalter', '.pfeile', '.gui .recht'].map(s => $(s)?.getBoundingClientRect()).filter(r => r && r.width && r.height);
  schmutzig = true;
}
function blendeSchilder() {
  kamera.updateMatrixWorld();
  for(const p of plaetze) {
    let unten = -Infinity, links = Infinity, rechts = -Infinity;
    p.gruppe3d.updateMatrixWorld();
    for(const x of [-.75, .75]) {
      ecke.set(x, -.1, 0).applyMatrix4(p.schild.matrixWorld).applyMatrix4(kamera.matrixWorldInverse);
      if(ecke.z > -.1) continue; // hinter der Kamera
      ecke.applyMatrix4(kamera.projectionMatrix);
      unten = Math.max(unten, (1 - ecke.y) / 2 * innerHeight);
      links = Math.min(links, (ecke.x + 1) / 2 * innerWidth);
      rechts = Math.max(rechts, (ecke.x + 1) / 2 * innerWidth);
    }
    const frei = Math.min(...belegt.filter(r => links < r.right && rechts > r.left).map(r => r.top)) - unten;
    p.schild.material.opacity = Math.min(1, Math.max(0, frei / 24));
  }
}

// Das Bild unter dem Zeiger tritt ein Stück vor: So ist ohne Text zu sehen, dass man es anklicken kann.
let gehoben = null;
function hebe(p) {
  if(p === fokusPlatz) p = null;
  if(p === gehoben) return;
  gehoben = p;
}
function hebeBilder(dt) {
  for(const p of plaetze) {
    const soll = p === gehoben ? 1 : 0;
    if(p.hub === soll) continue;
    p.hub = ruhig.matches || Math.abs(soll - p.hub) < .01 ? soll : p.hub + (soll - p.hub) * (1 - Math.exp(-dt / .06));
    p.gruppe3d.position.copy(p.ort).addScaledVector(p.vorn, ruhig.matches ? 0 : .16 * p.hub);
    p.rahmen.material.color.lerpColors(HOLZ, HOLZ_AN, p.hub);
    schmutzig = true;
  }
}

let letzteGruppe;
function standort() {
  const blick = pose.th - D();
  let nah = null, min = 9;
  for(const p of plaetze) {
    const a = Math.abs(Math.atan2(Math.sin(p.winkel - blick), Math.cos(p.winkel - blick)));
    if(a < min) { min = a; nah = p; }
  }
  const g = gruppeVon((fokusPlatz || nah).werk);
  const text = fokusPlatz ? zeile1(fokusPlatz.werk) : `${g} · ${zeile1(nah.werk)}`;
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

const folge = dt => { th = ruhig.matches ? ziel : th + (ziel - th) * (1 - Math.exp(-dt / .36)); };

let letzte = performance.now();
function takt(jetzt) {
  requestAnimationFrame(takt);
  const dt = Math.min(.1, (jetzt - letzte) / 1000);
  letzte = jetzt;
  if(!bereitZumZeigen || (werkSeite.hidden === false && !gleiten)) return;
  if(gleiten) {
    const g = gleiten, t = g.ms ? Math.min(1, Math.max(0, (jetzt - g.start) / g.ms)) : 1;
    for(const k in g.nach) pose[k] = g.von[k] + (g.nach[k] - g.von[k]) * (g.kurven[k] || g.kurven.alle || raus(3))(t);
    // Wer während der Fahrt weitergeht, lenkt sie um: Der zusätzliche Weg kommt obendrauf.
    if(!fokusPlatz) { folge(dt); pose.th += th - g.nach.th; }
    schmutzig = true;
    if(t === 1) { gleiten = null; g.danach?.(); }
  } else if(modus === 'gehen' && Math.abs(ziel - th) > 1e-5) {
    folge(dt);
    pose = gehPose(th);
    schmutzig = true;
  }
  hebeBilder(dt);
  if(!schmutzig) return;
  schmutzig = false;
  setzeKamera();
  blendeSchilder();
  renderer.render(szene, kamera);
  if(Math.abs(pose.th - geladenBei) > SCHRITT / 2) ladeUmgebung(pose.th);
  standort();
}

function groesse() {
  if(!renderer) return;
  renderer.setSize(innerWidth, innerHeight, false);
  kamera.aspect = innerWidth / innerHeight;
  kamera.fov = hochkant() ? 64 : 56;
  kamera.updateProjectionMatrix();
  messeText(); // zuerst: zeigePille() weicht den gemessenen Leisten aus
  if(modus === 'fokus') { pose = fokusPose(fokusPlatz); setzeKamera(); kamera.updateMatrixWorld(); zeigePille(); }
  else if(modus === 'gehen') pose = gehPose(th);
}

/* ---------- Bedienung im Raum ---------- */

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

const aktionen = $('#nah-aktionen'), pille = $('#oeffnen'), zurueckBtn = $('#nah-zurueck');
const beruehrung = matchMedia('(hover: none)');
function zeigePille() {
  if(modus !== 'fokus' || !werkSeite.hidden || !fokusPlatz) return;
  setzeKamera();
  // Dauerhaft unter dem Schild auf Desktop und Mobil, ohne Bild oder Fußleiste zu verdecken.
  const r = rechteck(fokusPlatz), breite = aktionen.offsetWidth || 220, hoehe = aktionen.offsetHeight || 44;
  const rand = Math.max(16, (innerWidth - Math.min(innerWidth, 1320)) / 2 + 20);
  const mitte = Math.max(rand + breite / 2, Math.min(innerWidth - rand - breite / 2, r.left + r.width / 2));
  const schildUnten = (1 - ecke.set(0, -.1, 0).applyMatrix4(fokusPlatz.schild.matrixWorld).project(kamera).y) / 2 * innerHeight;
  const grenze = Math.min(innerHeight, ...belegt.filter(b => mitte - breite / 2 < b.right && mitte + breite / 2 > b.left).map(b => b.top));
  const oben = Math.max(80, Math.min(schildUnten + 12, grenze - hoehe - 8));
  aktionen.style.transform = `translate(${mitte}px, ${oben}px) translate(-50%, 0)`;
  aktionen.classList.add('an');
}
function versteckePille() {
  if(aktionen.contains(document.activeElement)) $('#inhalt').focus({ preventScroll: true });
  aktionen.classList.remove('an');
}

function oeffnePlatz(p) {
  versteckePille();
  gehe(`#werk-${p.werk.id}`, { von: rechteck(p) });
}
pille.onclick = () => fokusPlatz && oeffnePlatz(fokusPlatz);
zurueckBtn.onclick = () => trittZurueck();

let zug = null;
raumEl.addEventListener('pointerdown', e => {
  if(e.button) return;
  if(!e.isPrimary) { // Ein zweiter Finger vergrößert die Ansicht und beendet das Ziehen.
    zug = null;
    hebe(null);
    raumEl.classList.remove('zieht');
    return;
  }
  if(e.pointerType === 'touch' && bereitZumZeigen) hebe(trefferBei(e.clientX, e.clientY));
  zug = { x: e.clientX, y: e.clientY, ziel, gezogen: false };
  raumEl.setPointerCapture(e.pointerId);
});
raumEl.addEventListener('pointermove', e => {
  if(!bereitZumZeigen) return;
  if(zug) {
    const dx = e.clientX - zug.x, dy = e.clientY - zug.y;
    if(!zug.gezogen && Math.hypot(dx, dy) > 6) {
      zug.gezogen = true;
      raumEl.classList.add('zieht');
      hebe(null);
      if(fokusPlatz) { trittZurueck(); zug.sperre = true; }
    }
    if(zug.gezogen && !zug.sperre && !fokusPlatz) {
      ziel = zug.ziel + (Math.abs(dx) > Math.abs(dy) ? dx : dy) * (klein.matches ? .0042 : .0022);
    }
    return;
  }
  if(e.pointerType === 'touch') return;
  const p = trefferBei(e.clientX, e.clientY);
  raumEl.classList.toggle('ueber-bild', !!p);
  hebe(p);
});
raumEl.addEventListener('pointerleave', () => { hebe(null); });
const loslassen = e => {
  if(!zug || !e.isPrimary) return;
  if(e.pointerType === 'touch') hebe(null);
  const klick = !zug.gezogen && e.type === 'pointerup';
  zug = null;
  raumEl.classList.remove('zieht');
  if(!klick || !bereitZumZeigen) return;
  const p = trefferBei(e.clientX, e.clientY);
  if(p && p === fokusPlatz) oeffnePlatz(p);
  else if(fokusPlatz) trittZurueck();
  else if(p) { versteckePille(); trittHeran(p); }
  else trittZurueck();
};
raumEl.addEventListener('pointerup', loslassen);
raumEl.addEventListener('pointercancel', loslassen);

let radSperre = 0;
raumEl.addEventListener('wheel', e => {
  if(e.ctrlKey) return; // Vergrößern per Trackpad oder Strg + Rad bleibt möglich
  e.preventDefault();
  const jetzt = performance.now();
  if(fokusPlatz) { trittZurueck(); radSperre = jetzt + 950; return; }
  if(jetzt < radSperre) return;
  const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  ziel -= d * (e.deltaMode === 1 ? 33 : 1) * .0016;
}, { passive: false });

$('#weiter').onclick = () => schritt(1);
$('#zurueck').onclick = () => schritt(-1);

addEventListener('keydown', e => {
  if(!werkSeite.hidden || !bereitZumZeigen || e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input')) return;
  if($('#menu').getAttribute('aria-expanded') === 'true') return;
  if(e.key === 'Escape') trittZurueck();
  if(e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); schritt(1); }
  if(e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); schritt(-1); }
  if(e.key === 'Enter' && !e.repeat && !e.target.closest('a, button')) {
    if(fokusPlatz) oeffnePlatz(fokusPlatz);
    else {
      const blick = ziel - D();
      trittHeran(plaetze.reduce((a, b) =>
        Math.abs(naechsterWinkel(b.winkel, blick) - blick) < Math.abs(naechsterWinkel(a.winkel, blick) - blick) ? b : a));
    }
  }
});

addEventListener('focusin', () => { if(fokusPlatz && werkSeite.hidden) hinweise(true); });

/* ---------- Detailseite über dem Raum ---------- */

let offenesWerk = null, seitenUhr;
function gehe(hash, opt) {
  if(wechsleAdresse(hash)) zeige(opt);
}

function zeige({ von } = {}) {
  const w = werkAusAdresse(), warOffen = !!offenesWerk;
  clearTimeout(seitenUhr);
  document.body.classList.toggle('werk-offen', !!w);
  raumEl.inert = $('.gui').inert = !!w;
  document.title = w ? seitentitel(w) : 'Rundgang durch die Werke – Christiane Pönisch';
  versteckePille();
  if(w) {
    fuelleWerk(w);
    werkSeite.classList.remove('geht');
    werkSeite.hidden = false;
    werkSeite.scrollTop = 0;
    fliege(von);
    if(!warOffen) $('#werk-titel').focus({ preventScroll: true });
  } else if(warOffen) {
    werkSeite.classList.add('geht');
    seitenUhr = setTimeout(() => { werkSeite.hidden = true; werkSeite.classList.remove('geht'); zeigePille(); bildUrlSetzen(fokusPlatz?.werk.id || null); }, ruhig.matches ? 140 : 200);
    $('#inhalt').focus({ preventScroll: true });
    // Zurück im Raum steht man vor dem zuletzt gezeigten Werk.
    const p = platzVon(offenesWerk);
    if(!bereitZumZeigen) fokusPlatz = p; // start() tritt dann heran
    else if(fokusPlatz !== p) {
      pose = gehPose(naechsterWinkel(p.winkel + D(), pose.th));
      trittHeran(p);
    }
    schmutzig = true;
  }
  offenesWerk = w || null;
}
addEventListener('popstate', () => {
  zeige();
  if(!bereitZumZeigen || werkAusAdresse()) return;
  const b = werkAusAdresse('bild');
  if(b) {
    const p = platzVon(b);
    if(fokusPlatz !== p) trittHeran(p);
  } else if(fokusPlatz) {
    trittZurueck();
  }
});
verbinde(gehe);
$('#werk-raum').addEventListener('click', e => { e.preventDefault(); gehe('#'); });
// „Rundgang“ in Menü und Umschalter schließt die Detailseite, statt neu zu laden.
document.querySelectorAll('a[href="rundgang.html"]:not(#werk-raum)').forEach(a => a.addEventListener('click', e => {
  if(e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  if(offenesWerk) gehe('#'); else trittZurueck();
}));

$('#raeume').append(...gruppen.map(g => {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: g });
  b.onclick = () => geheZurGruppe(g);
  return b;
}));

/* ---------- Start ---------- */

async function start() {
  hinweise(false);
  zeige(); // ein direkt verlinktes Werk steht sofort da, der Raum lädt dahinter
  const schriften = Promise.all(['500 64px Newsreader', 'italic 400 64px Newsreader', '400 38px "DM Mono"', '600 100px Oswald'].map(s => document.fonts.load(s, 'Aäöü„“'))).catch(() => {});
  const warte = ms => new Promise(r => setTimeout(r, ms));
  try {
    [THREE] = await Promise.all([import('./three/three.min.js'), Promise.race([schriften, warte(2500)])]);
    baueRaum();
  } catch(fehler) {
    // Ohne 3D-Unterstützung (WebGL) führt der Weg zur vollständigen Liste.
    console.warn('3D-Rundgang nicht verfügbar, weiter zu „Arbeiten“.', fehler);
    try { sessionStorage.setItem('rundgang-ohne-3d', '1'); } catch { /* dann ohne Hinweis */ }
    location.replace(`arbeiten.html${werkAusAdresse() ? location.hash : ''}`);
    return;
  }
  // „Im Raum ansehen“ kommt mit #bild-7 und beginnt direkt vor diesem Werk.
  const startBild = werkAusAdresse('bild');
  if(startBild) fokusPlatz = platzVon(startBild);
  const platz = offenesWerk ? platzVon(offenesWerk) : fokusPlatz;
  if(platz) th = ziel = platz.winkel + D();
  addEventListener('resize', groesse);
  groesse();
  const erste = ladeUmgebung(th);
  if(!offenesWerk) await Promise.race([erste, warte(2000)]);
  bereitZumZeigen = true;
  document.body.classList.add('bereit');
  $('#laden').remove();
  pose = { ...gehPose(th), th: th + .16, r: gehPose(th).r - .35 };
  if(fokusPlatz) trittHeran(fokusPlatz, 1400);
  else gleite(gehPose(th), { ms: 1400, kurven: { alle: expo }, danach: () => { modus = 'gehen'; } });
  requestAnimationFrame(takt);
}
start();
