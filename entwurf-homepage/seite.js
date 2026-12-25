const $ = s => document.querySelector(s);
const menu = $('#menu');

menu.onclick = () => menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
menu.hidden = false;
document.addEventListener('click', e => {
  if(e.target !== menu && !e.target.closest('.suche')) menu.setAttribute('aria-expanded', 'false');
});
document.addEventListener('pointerdown', () => document.documentElement.classList.remove('tastatur-bedienung'));
document.addEventListener('keydown', e => {
  document.documentElement.classList.add('tastatur-bedienung');
  if(e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    e.stopPropagation();
    e.stopImmediatePropagation();
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});

// Strg/Cmd + K springt in die Suche.
document.addEventListener('keydown', e => {
  if(!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return;
  e.preventDefault();
  if(getComputedStyle(menu).display !== 'none') menu.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => $('#suche').focus());
});

// Die Sprungmarke setzt nur den Fokus; die Adresse (z. B. #werk-7) bleibt erhalten.
$('.sprung').addEventListener('click', e => {
  e.preventDefault();
  $('#inhalt').focus();
});

// Kleines × direkt im Suchfeld: zeigt sich sobald Text eingegeben ist.
document.querySelectorAll('.suche').forEach(form => {
  const feld = form.querySelector('input[type="search"]');
  const senden = form.querySelector('button:not(.suche-x)');
  if(!feld || !senden) return;
  const x = document.createElement('button');
  x.type = 'button';
  x.className = 'suche-x';
  x.setAttribute('aria-label', 'Suchfeld leeren');
  x.innerHTML = '<svg class="symbol" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const sync = () => { x.hidden = !feld.value.trim(); };
  x.onclick = () => {
    feld.value = '';
    sync();
    feld.dispatchEvent(new Event('input', { bubbles: true }));
    feld.focus();
  };
  feld.addEventListener('input', sync);
  feld.addEventListener('sync', sync);
  addEventListener('DOMContentLoaded', sync);
  addEventListener('pageshow', sync);
  sync();
  form.insertBefore(x, senden);
});
