// Aus der Großansicht oder Detailseite kommt die Werknummer mit und wird gegen werke.js geprüft.
const werknummer = new URLSearchParams(location.search).get('werk');
const liste = typeof werke !== 'undefined' ? werke : [];
const werk = /^[1-9]\d{0,2}$/.test(werknummer || '') ? liste.find(w => String(w.id) === werknummer) : null;

const bezugszeile = document.querySelector('#bezug');
const karteBox = document.querySelector('#werk-bezug');
let bezug = '';

if(werk) {
  const hatTitel = Boolean(werk.titel && werk.titel !== 'o.T.');
  const titel = hatTitel ? werk.titel : 'ohne Titel';
  const name = hatTitel || werk.jahr ? `${titel}, ${werk.jahr || 'ohne Jahr'}` : 'ohne Titel u. Jahr';
  bezug = `${werk.id} · ${name}`;
  if(bezugszeile) {
    bezugszeile.textContent = `Betreff: ${bezug}`;
    bezugszeile.hidden = false;
  }
  if(karteBox) {
    const bild = document.createElement('span');
    bild.className = 'werk-bezug-bild';
    const img = document.createElement('img');
    img.src = `bilder/vorschau/${werk.dateiname}.${werk.vorschau_webp ? 'webp' : 'jpg'}`;
    img.width = werk.vorschau_breite;
    img.height = werk.vorschau_hoehe;
    img.alt = [hatTitel ? werk.titel : `Werk Nr. ${werk.id}`, werk.motiv, 'Christiane Pönisch', werk.technik, werk.jahr].filter(Boolean).join(', ');
    img.decoding = 'async';
    bild.append(img);

    const text = document.createElement('span');
    text.className = 'werk-bezug-text';
    const t = document.createElement('span');
    t.className = 'werk-bezug-titel';
    t.textContent = bezug;
    const m = document.createElement('span');
    m.className = 'werk-bezug-masse';
    m.textContent = werk.masse;
    const link = document.createElement('a');
    link.className = 'werk-bezug-link';
    link.href = `arbeiten.html#werk-${werk.id}`;
    link.textContent = 'Werk in „Arbeiten“ ansehen';
    text.append(t, m, link);

    karteBox.replaceChildren(bild, text);
    karteBox.hidden = false;
  }
}

document.querySelectorAll('.mailadresse[data-name][data-domain]').forEach(mail => {
  const { name, domain } = mail.dataset;
  const link = document.createElement('a');
  link.textContent = `${name}@${domain}`;
  link.href = `mailto:${encodeURIComponent(name)}@${encodeURIComponent(domain)}${bezug ? `?subject=${encodeURIComponent(bezug)}` : ''}`;
  mail.replaceChildren(link);
});

// Für alle ohne eingerichtetes Mailprogramm. Ohne JavaScript bleibt der Knopf verborgen.
const kopieren = document.querySelector('#adresse-kopieren');
const mailLink = document.querySelector('.mailadresse a');
if(kopieren && mailLink) {
  const meldung = document.querySelector('#kopier-meldung');
  kopieren.hidden = false;
  kopieren.onclick = async () => {
    meldung.textContent = '';
    try {
      await navigator.clipboard.writeText(mailLink.textContent);
      meldung.textContent = 'E-Mail-Adresse kopiert.';
    } catch {
      getSelection().selectAllChildren(mailLink);
      meldung.textContent = 'Kopieren hat nicht geklappt. Die Adresse ist jetzt markiert.';
    }
  };
}
