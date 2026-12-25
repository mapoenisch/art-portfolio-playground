import { $, alleWerke, gruppeVon, gruppen, karte, werkAusAdresse, fuelleWerk, fliege, verbinde, seitentitel, wechsleAdresse } from './werkseite.js';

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
  b.onclick = () => { filter = g; zeichne(); merkeFilter(); zumAnfang(); };
  return b;
}));

// Am Handy klebt die Filterleiste oben: Nach einem Wechsel beginnt die neue Auswahl wieder beim ersten Werk.
function zumAnfang() {
  const oben = $('#treffer').getBoundingClientRect().top - $('#filter').offsetHeight;
  if(oben < 0) scrollBy({ top: oben, behavior: 'instant' });
}
$('#suche-leeren').onclick = () => {
  filter = 'Alle';
  suchfeld.value = '';
  zeichne();
  merkeFilter();
  $('#liste-titel').focus();
};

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
    : `Kein Werk zu „${suchfeld.value.trim()}“ gefunden.`;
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
if(werkAusAdresse()) zeige();
