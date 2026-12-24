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
