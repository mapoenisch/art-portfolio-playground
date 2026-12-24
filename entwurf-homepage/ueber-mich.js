// Ohne JavaScript öffnen die Links die Selbstportraits direkt als Bilddatei.
const selbstportraitLinks = [...document.querySelectorAll('[data-werk]')];
const selbstportraits = selbstportraitLinks.map(link => werke.find(w => String(w.id) === link.dataset.werk));

function urlWiederherstellen() {
  const nummer = new URL(location.href).searchParams.get('werk');
  const i = selbstportraits.findIndex(w => String(w.id) === nummer);
  if(i < 0) {
    if(lupe.open) schliessen(false);
  } else if(!lupe.open || index !== i) oeffnen(selbstportraits, i, selbstportraitLinks[i], null, false);
}

selbstportraitLinks.forEach((link, i) => {
  link.setAttribute('aria-haspopup', 'dialog');
  link.setAttribute('aria-controls', 'lupe');
  link.onclick = e => {
    if(e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    oeffnen(selbstportraits, i, link, e);
  };
});
urlWiederherstellen();
window.addEventListener('popstate', () => {
  urlWiederherstellen();
  schliessAnfrage = false;
});
