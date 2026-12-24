// Übergang Startseite → Arbeiten mit GSAP.
// Die Startseite liegt als Blatt über der fertigen Arbeiten-Seite. Ein Scrollen löst den Ablauf nur aus:
// Das Blatt wird schwarz-weiß, dann immer dunkler und gleichzeitig immer durchsichtiger, bis es ganz weg ist.
const DAUER = 1.1; // Sekunden, immer gleich, egal wie schnell gescrollt wird
const DAUER_RUHIG = .4; // bei „Bewegung reduzieren“ in den Systemeinstellungen
const KURVE = 'power1.inOut'; // langsam los, in der Mitte schnell, langsam aus

const wurzel = document.documentElement, blatt = $('.blatt'), kopf = $('header');
const darunter = [$('#arbeiten'), $('footer')];
const linkArbeiten = $('#nav a[href="#arbeiten"]');
let zeigtStart = !location.hash && !new URLSearchParams(location.search).has('werk');
let gestapelt = false, laeuft = false, dauer = DAUER;

gsap.registerPlugin(Observer);
gsap.matchMedia().add('(prefers-reduced-motion: reduce)', () => {
  dauer = DAUER_RUHIG;
  return () => { dauer = DAUER; };
});

// Eine schwarz-weiße Kopie liegt über dem Foto und wird nur eingeblendet. So muss der Browser das Foto
// nicht in jedem Bild neu umrechnen, und das Buntwerden beim Laden bleibt unberührt.
const foto = $('.hero picture'), grau = foto.cloneNode(true);
grau.className = 'hero-grau';
grau.setAttribute('aria-hidden', 'true');
grau.querySelector('img').alt = '';
foto.after(grau);

// Der Ablauf selbst ist gleichmäßig. Das Tempo gibt abspielen() vor, damit alle Schritte einer Kurve folgen.
const ablauf = gsap.timeline({paused: true, defaults: {duration: .75, ease: 'none'}})
  .addLabel('start')
  .to(grau, {autoAlpha: 1, duration: .35}, 'start')
  .addLabel('aufloesen', .25)
  .to('.blatt-dunkel', {autoAlpha: 1}, 'aufloesen')
  .to(blatt, {autoAlpha: 0}, 'aufloesen')
  .addLabel('ende');

function zustandZeigen() {
  wurzel.classList.toggle('gestapelt', gestapelt);
  wurzel.classList.toggle('zeigt-start', gestapelt && (zeigtStart || laeuft));
  blatt.inert = gestapelt && !zeigtStart;
  darunter.forEach(teil => { teil.inert = gestapelt && zeigtStart; });
  if(zeigtStart) linkArbeiten.removeAttribute('aria-current');
  else linkArbeiten.setAttribute('aria-current', 'page');
}

function wechseln(zumStart) {
  if(!gestapelt || laeuft || zumStart === zeigtStart) return;
  const fokusFolgt = (zumStart ? darunter : [blatt]).some(teil => teil.contains(document.activeElement));
  laeuft = true;
  zeigtStart = zumStart;
  if(zumStart) window.scrollTo({top: 0, behavior: 'instant'});
  zustandZeigen();
  vor.enable();
  history.replaceState(null, '', zumStart ? location.pathname : '#arbeiten');
  ablauf.tweenTo(zumStart ? 'start' : 'ende', {
    duration: dauer,
    ease: KURVE,
    onComplete() {
      laeuft = false;
      zustandZeigen();
      if(fokusFolgt) (zeigtStart ? $('.hero .cta') : $('#arbeiten .seitentitel')).focus({preventScroll: true});
      // Rollt nichts mehr nach, ist die Seite sofort frei. Sonst geben die Horcher unten sie frei.
      if(!zeigtStart && performance.now() - letztesRad > PAUSE) vor.disable();
    }
  });
}

// Ein Trackpad rollt nach dem Loslassen noch lange nach. Dieser Schwung gehört zur alten Geste
// und darf weder die Arbeiten verschieben noch den Übergang ein zweites Mal auslösen.
const PAUSE = 160;
let letztesRad = -Infinity, staerkster = 0, begannOben = false;
window.addEventListener('wheel', e => {
  const jetzt = performance.now(), kraft = Math.abs(e.deltaY);
  if(jetzt - letztesRad > PAUSE) {
    staerkster = 0;
    begannOben = window.scrollY <= 0;
    if(!zeigtStart && !laeuft) vor.disable();
  } else if(!zeigtStart && !laeuft && kraft >= staerkster * .8) vor.disable();
  staerkster = Math.max(staerkster, kraft);
  letztesRad = jetzt;
}, {passive: true, capture: true});
window.addEventListener('touchstart', () => {
  begannOben = window.scrollY <= 0;
  if(!zeigtStart && !laeuft) vor.disable();
}, {passive: true, capture: true});

const zoomt = e => e.ctrlKey || e.touches?.length > 1;
const geste = {
  target: window, type: 'wheel,touch', wheelSpeed: -1, tolerance: 4, debounce: false, ignoreCheck: zoomt
};
// Aktiv, solange die Startseite zu sehen ist: hält die Seite fest und löst den Übergang aus.
const vor = Observer.create({...geste, preventDefault: true, onUp: () => wechseln(false)});
// Zurück geht es nur mit einer neuen Geste, die ganz oben bei den Arbeiten beginnt.
const zurueck = Observer.create({...geste, onDown: () => {
  if(!zeigtStart && begannOben && window.scrollY <= 0 && !lupe.open) wechseln(true);
}});

document.addEventListener('keydown', e => {
  if(!gestapelt || lupe.open || e.altKey || e.ctrlKey || e.metaKey) return;
  const vorwaerts = ['ArrowDown', 'PageDown', 'End'].includes(e.key) || e.key === ' ' && !e.shiftKey && !e.target.closest('button');
  const rueckwaerts = ['ArrowUp', 'PageUp', 'Home'].includes(e.key) || e.key === ' ' && e.shiftKey && !e.target.closest('button');
  if(laeuft && (vorwaerts || rueckwaerts)) e.preventDefault();
  else if(zeigtStart && vorwaerts) { e.preventDefault(); wechseln(false); }
  else if(!zeigtStart && rueckwaerts && !e.repeat && window.scrollY <= 0) { e.preventDefault(); wechseln(true); }
});

document.addEventListener('click', e => {
  if(!gestapelt || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const link = e.target.closest('a');
  if(link?.matches('header .marke')) {
    e.preventDefault();
    wechseln(true);
  } else if(link?.getAttribute('href') === '#arbeiten') {
    e.preventDefault();
    if(zeigtStart) wechseln(false);
    else window.scrollTo({top: 0});
  }
});

// Passt der Text der Startseite nicht auf den Bildschirm, stehen beide Teile normal untereinander.
function einrichten() {
  if(laeuft) return;
  wurzel.style.setProperty('--kopf', `${kopf.offsetHeight}px`);
  const erstes = $('.intro').firstElementChild, letztes = $('.intro').lastElementChild;
  const text = letztes.offsetTop + letztes.offsetHeight - erstes.offsetTop + 40;
  gestapelt = text + kopf.offsetHeight + $('.blatt-fuss').offsetHeight <= window.innerHeight;
  ablauf.progress(gestapelt && !zeigtStart ? 1 : 0);
  zustandZeigen();
  if(gestapelt && zeigtStart) {
    window.scrollTo({top: 0, behavior: 'instant'});
    vor.enable();
  } else vor.disable();
  if(gestapelt) zurueck.enable();
  else zurueck.disable();
}
window.addEventListener('resize', einrichten);
einrichten();
