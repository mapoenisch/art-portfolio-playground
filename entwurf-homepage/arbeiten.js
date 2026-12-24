import { $, alleWerke, gruppeVon, gruppen, karte, werkAusAdresse, fuelleWerk, fliege, verbinde, seitentitel } from './werkseite.js';

const liste = $('#liste'), werkSeite = $('#werk'), suchfeld = $('#suche');
let filter = 'Alle', stand, listenPosition = 0;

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
  filter = gruppen.find(g => g.toLowerCase() === gewuenscht) || 'Alle';
  suchfeld.value = angaben.get('suche') || '';
}
leseFilter();

// Die Karten stehen schon im HTML (scripts/homepage_karten.py); mit JavaScript führen sie zur Detailseite.
document.querySelectorAll('#karten .karte').forEach(a => { a.href = `#werk-${a.dataset.id}`; });
history.scrollRestoration = 'manual';

$('#filter').append(...['Alle', ...gruppen].map(g => {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: g });
  b.onclick = () => { filter = g; zeichne(); merkeFilter(); };
  return b;
}));

const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function zeichne() {
  const frage = norm(suchfeld.value.trim());
  if(stand === `${filter}|${frage}`) return;
  const erstesMal = stand === undefined;
  stand = `${filter}|${frage}`;
  document.querySelectorAll('#filter button').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === filter)));
  if(erstesMal && stand === 'Alle|') return;
  const gefunden = alleWerke.filter(w => (filter === 'Alle' || gruppeVon(w) === filter)
    && (!frage || norm([w.id, w.titel || 'ohne Titel', w.jahr, w.technik, w.gruppe, gruppeVon(w), w.motiv].join(' ')).includes(frage)));
  $('#treffer').textContent = gefunden.length ? `${gefunden.length} ${gefunden.length === 1 ? 'Werk' : 'Werke'}${frage ? ` zu „${suchfeld.value.trim()}“` : ''}`
    : 'Kein Werk gefunden. Bitte einen anderen Begriff oder eine andere Werkgruppe versuchen.';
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
  } else zeichne();
  const wechsel = werkSeite.hidden === !!w;
  liste.hidden = !!w;
  werkSeite.hidden = !w;
  document.title = w ? seitentitel(w) : 'Arbeiten: Hochdruck, Tiefdruck und Malerei – Christiane Pönisch';
  scrollTo({ top: w ? 0 : listenPosition, behavior: 'instant' });
  if(w) fliege(von);
  if(wechsel && document.activeElement !== suchfeld) $(w ? '#werk-titel' : '#liste-titel').focus({ preventScroll: true });
}

function gehe(hash, opt) {
  const ziel = location.pathname + location.search + (hash === '#' ? '' : hash);
  if(ziel !== location.pathname + location.search + location.hash) history.pushState(null, '', ziel);
  zeige(opt);
}

suchfeld.addEventListener('input', () => {
  if(suchfeld.value.trim()) filter = 'Alle';
  if(!werkSeite.hidden) { listenPosition = 0; gehe('#'); } else zeichne();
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
zeichne();
if(werkAusAdresse()) zeige();
