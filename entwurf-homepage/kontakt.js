// Aus der Großansicht kommt die Werknummer mit und steht dann im Betreff.
const werknummer = new URLSearchParams(location.search).get('werk');
const bezug = /^[1-9]\d{0,2}$/.test(werknummer || '') ? `Werk Nr. ${werknummer}` : '';
const bezugszeile = document.querySelector('#bezug');
if(bezug && bezugszeile) {
  bezugszeile.textContent = `Betreff: ${bezug}`;
  bezugszeile.hidden = false;
}
document.querySelectorAll('.mailadresse[data-name][data-domain]').forEach(mail => {
  const { name, domain } = mail.dataset;
  const link = document.createElement('a');
  link.textContent = `${name}@${domain}`;
  link.href = `mailto:${encodeURIComponent(name)}@${encodeURIComponent(domain)}${bezug ? `?subject=${encodeURIComponent(bezug)}` : ''}`;
  mail.replaceChildren(link);
});
