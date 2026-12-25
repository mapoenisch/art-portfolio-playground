import { $, alleWerke, gruppeVon, gruppen, karte, werkAusAdresse, fuelleWerk, fliege, verbinde, seitentitel, wechsleAdresse } from './werkseite.js';

const liste = $('#liste'), werkSeite = $('#werk'), suchfeld = $('#suche');
let filter = 'Alle', stand, listenPosition = 0, letztesWerk;

// Adressen der bisherigen Website: ?werk=7 und ?gruppe=malerei&untergruppe=portrait
const adresse = new URL(location.href);
const altesWerk = adresse.searchParams.get('werk');
if(altesWerk) {
  adresse.searchParams.delete('werk');
  if(alleWerke.some(w => String(w.id) === altesWerk)) adresse.hash = `werk-${altesWerk}`;
  history.replaceState(null, '', adresse);
}
function leseFilter() {
  const angaben = new URLSearchParams(location.search);
  const gewuenscht = (angaben.get('untergruppe') || angaben.get('gruppe') || '').toLowerCase();
  // „Malerei“ hat keinen eigenen Knopf und steht für Stillleben und Portrait zusammen.
  filter = [...gruppen, 'Malerei'].find(g => g.toLowerCase() === gewuenscht) || 'Alle';
  suchfeld.value = angaben.get('suche') || '';
}
leseFilter();

// Die Karten stehen schon im HTML (scripts/homepage_karten.py); mit JavaScript führen sie zur Detailseite.
document.querySelectorAll('#karten .karte').forEach(a => { a.href = `#werk-${a.dataset.id}`; });
history.scrollRestoration = 'manual';

$('#filter').append(...['Alle', ...gruppen].map(g => {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: g });
  b.onclick = () => { filter = g; zeichne(); merkeFilter(); zumAnfang(); };
  return b;
}));

// Am Handy klebt die Filterleiste oben: Nach einem Wechsel beginnt die neue Auswahl wieder beim ersten Werk.
function zumAnfang() {
  const oben = $('#treffer').getBoundingClientRect().top - $('#filter').offsetHeight;
  if(oben < 0) scrollBy({ top: oben, behavior: 'instant' });
}
$('#suche-leeren').onclick = () => {
  if(filter === 'Alle' || !suche('Alle').length) suchfeld.value = '';
  filter = 'Alle';
  zeichne();
  merkeFilter();
  $('#liste-titel').focus();
};

const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const passt = (w, g) => g === 'Alle' || gruppeVon(w) === g || w.gruppe === g;
function suche(g) {
  const frage = norm(suchfeld.value.trim());
  return alleWerke.filter(w => passt(w, g)
    && (!frage || norm([w.id, w.titel || 'ohne Titel', w.jahr, w.technik, w.gruppe, gruppeVon(w), w.motiv].join(' ')).includes(frage)));
}
function zeichne() {
  const frage = norm(suchfeld.value.trim());
  if(stand === `${filter}|${frage}`) return;
  const erstesMal = stand === undefined;
  stand = `${filter}|${frage}`;
  document.querySelectorAll('#filter button').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === filter || (filter === 'Malerei' && alleWerke.some(w => w.gruppe === filter && gruppeVon(w) === b.textContent)))));
  if(erstesMal && stand === 'Alle|') return;
  const gefunden = suche(filter), anderswo = !gefunden.length && filter !== 'Alle' && suche('Alle').length > 0;
  $('#treffer').textContent = gefunden.length ? `${gefunden.length} ${gefunden.length === 1 ? 'Werk' : 'Werke'}${frage ? ` zu „${suchfeld.value.trim()}“` : ''}`
    : `${anderswo ? `In ${filter} kein` : 'Kein'} Werk zu „${suchfeld.value.trim()}“ gefunden.`;
  $('#suche-leeren').textContent = anderswo ? 'In allen Werken suchen' : 'Suche zurücksetzen';
  $('#suche-leeren').hidden = gefunden.length > 0;
  $('#karten').replaceChildren(...gefunden.map(karte));
}

function merkeFilter() {
  const url = new URL(location.href);
  url.searchParams.delete('untergruppe');
  if(filter === 'Alle') url.searchParams.delete('gruppe');
  else url.searchParams.set('gruppe', filter.toLowerCase());
  const frage = suchfeld.value.trim();
  if(frage) url.searchParams.set('suche', frage);
  else url.searchParams.delete('suche');
  history.replaceState(null, '', url);
}

function zeige({ von } = {}) {
  const w = werkAusAdresse();
  if(w) {
    if(!liste.hidden) listenPosition = scrollY;
    fuelleWerk(w);
    letztesWerk = w;
  } else zeichne();
  const wechsel = werkSeite.hidden === !!w;
  liste.hidden = !!w;
  werkSeite.hidden = !w;
  document.title = w ? seitentitel(w) : 'Arbeiten: Hochdruck, Tiefdruck und Malerei – Christiane Pönisch';
  scrollTo({ top: w ? 0 : listenPosition, behavior: 'instant' });
  if(w) fliege(von);
  if(!wechsel || document.activeElement === suchfeld) return;
  // Zurück in der Liste geht es bei der Karte des zuletzt gezeigten Werks weiter.
  const karteDavor = !w && letztesWerk && $(`#karten [href="#werk-${letztesWerk.id}"]`);
  (karteDavor || $(w ? '#werk-titel' : '#liste-titel')).focus({ preventScroll: true });
  if(karteDavor) {
    const r = karteDavor.getBoundingClientRect();
    if(r.bottom < 80 || r.top > innerHeight - 80) karteDavor.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
}

function gehe(hash, opt) {
  if(wechsleAdresse(hash, opt?.sofort)) zeige(opt);
}

suchfeld.addEventListener('input', () => {
  if(suchfeld.value.trim()) filter = 'Alle';
  if(!werkSeite.hidden) { listenPosition = 0; gehe('#', { sofort: true }); } else zeichne();
  merkeFilter();
});
$('.suche').onsubmit = e => {
  e.preventDefault();
  $('#menu').setAttribute('aria-expanded', 'false');
  if(!werkSeite.hidden) gehe('#');
};
// „Arbeiten“ im Menü führt von der Detailseite direkt zur Liste zurück.
document.querySelector('nav a[href="arbeiten.html"]').addEventListener('click', e => {
  if(werkSeite.hidden || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  gehe('#');
});
addEventListener('popstate', () => { leseFilter(); zeige(); });
verbinde(gehe);
// Der Rundgang leitet ohne 3D-Unterstützung hierher um und hinterlässt dafür eine Notiz.
try {
  if(sessionStorage.getItem('rundgang-ohne-3d')) {
    sessionStorage.removeItem('rundgang-ohne-3d');
    $('#meldung').textContent = 'Der Rundgang braucht 3D-Darstellung, die dieser Browser gerade nicht bietet. Hier finden Sie alle Arbeiten.';
  }
} catch { /* Speicher gesperrt: dann ohne Hinweis */ }
zeichne();
// Nach dem Neuladen und mit der Zurück-Taste geht es an derselben Stelle weiter; ein Link beginnt oben.
const MERKER = 'arbeiten-position';
try {
  const gemerkt = JSON.parse(sessionStorage.getItem(MERKER));
  if(gemerkt?.suche === location.search && performance.getEntriesByType('navigation')[0]?.type !== 'navigate') {
    listenPosition = gemerkt.position;
    if(!werkAusAdresse()) scrollTo({ top: listenPosition, behavior: 'instant' });
  }
} catch { /* Speicher gesperrt: dann beginnt die Liste oben */ }
addEventListener('pagehide', () => {
  try { sessionStorage.setItem(MERKER, JSON.stringify({ suche: location.search, position: liste.hidden ? listenPosition : scrollY })); } catch { /* wie oben */ }
});
if(werkAusAdresse()) {
  const position = listenPosition;
  zeige();
  listenPosition = position;
}
