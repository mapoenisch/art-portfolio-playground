import { alleWerke, grossOeffnen, grossSchliessen, grossOffen } from './werkseite.js';

// Ohne JavaScript öffnen die Links die Selbstportraits direkt als Bilddatei.
const selbstportraitLinks = [...document.querySelectorAll('[data-werk]')];
const selbstportraits = selbstportraitLinks.map(link => alleWerke.find(w => String(w.id) === link.dataset.werk));
let aktuellerIndex = -1, schliessAnfrage = false;

function urlSetzen(w = null, neuerEintrag = false) {
  const url = new URL(location.href);
  if(w) url.searchParams.set('werk', w.id);
  else url.searchParams.delete('werk');
  if(neuerEintrag) history.pushState({ portfolioWerk: true }, '', url);
  else history.replaceState(w ? history.state : null, '', url);
}

function oeffneSelbstportrait(i, ausloeser, e = null, speichern = true) {
  aktuellerIndex = i;
  grossOeffnen(selbstportraits, i, ausloeser, {
    ohneMotion: !e || e.detail === 0,
    mitDaten: true,
    onWechsel: (w, idx, neu) => {
      aktuellerIndex = idx;
      if(speichern) urlSetzen(w, neu);
    },
    onSchliessen: () => {
      if(history.state?.portfolioWerk) {
        if(!schliessAnfrage) {
          schliessAnfrage = true;
          history.back();
        }
        return false;
      }
      urlSetzen();
      return true;
    }
  });
}

function urlWiederherstellen() {
  const nummer = new URL(location.href).searchParams.get('werk');
  const i = selbstportraits.findIndex(w => String(w.id) === nummer);
  if(i < 0) {
    if(grossOffen()) grossSchliessen(false);
    aktuellerIndex = -1;
  } else if(!grossOffen() || aktuellerIndex !== i) {
    oeffneSelbstportrait(i, selbstportraitLinks[i], null, false);
  }
}

selbstportraitLinks.forEach((link, i) => {
  link.setAttribute('aria-haspopup', 'dialog');
  link.setAttribute('aria-controls', 'grossansicht');
  link.onclick = e => {
    if(e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    oeffneSelbstportrait(i, link, e, true);
  };
});
urlWiederherstellen();
addEventListener('popstate', () => {
  urlWiederherstellen();
  schliessAnfrage = false;
});
