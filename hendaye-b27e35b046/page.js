let mode;
const form = $('#project');
const reasons = { gestion: 'À l’année', vente: 'Vendre' };
function clearIssue() {
 for (const field of all('#project [aria-invalid]')) {
  field.removeAttribute('aria-invalid');
  field.removeAttribute('aria-describedby');
 }
 $('#error').hidden = true;
 $('#error').textContent = '';
}
function issue(field, text) {
 field.after($('#error'));
 field.setAttribute('aria-invalid', 'true');
 field.setAttribute('aria-describedby', 'error');
 $('#error').hidden = false;
 $('#error').textContent = text;
 field.focus();
}
function updateNights() {
 const nights = ($('#end').valueAsNumber - $('#start').valueAsNumber) / 86400000;
 const show = mode === 'sejour' && Number.isFinite(nights) && nights > 0;
 $('#bilan').hidden = !show;
 $('#bilan').textContent = show ? new Intl.NumberFormat('fr-FR').format(nights) + (nights === 1 ? ' nuit à Hendaye' : ' nuits à Hendaye') : '';
}
choose('[data-mode]', m => {
 if (mode === m) return;
 if (mode && mode !== 'sejour') reasons[mode] = val('#reason');
 mode = m;
 const vac = m === 'sejour', g = m === 'gestion';
 $('#dates').disabled = $('#dates').hidden = !vac;
 $('#owner').disabled = $('#owner').hidden = vac;
 $('#caption').textContent = vac ? 'Votre séjour à Hendaye' : g ? 'La gestion de votre bien' : 'Votre projet immobilier';
 $('#help').textContent = vac ? 'Précisez vos dates pour demander à l’agence ce qui est disponible.' : g ? 'À l’année ou pour la saison, indiquez ce que vous envisagez.' : 'Pour ce premier échange, le nom de la commune suffit.';
 $('#goal').textContent = g ? 'Location' : 'Projet';
 if (!vac) {
  listOptions('#reason', g ? ['À l’année', 'Saisonnière', 'À définir'] : ['Vendre', 'Acheter']);
  $('#reason').value = reasons[m];
 }
 clearIssue();
 updateNights();
 form.classList.remove('reveal');
 requestAnimationFrame(() => form.classList.add('reveal'));
});
$('#start').oninput = () => {
 const day = $('#start').valueAsNumber;
 $('#end').min = Number.isFinite(day) && day < Date.UTC(9999,11,31) ? new Date(day + 86400000).toISOString().slice(0, 10) : today;
 if (val('#start') && val('#end') && val('#end') < $('#end').min) $('#end').value = '';
};
form.addEventListener('input', () => {clearIssue(); updateNights()});
form.onsubmit = e => {
 e.preventDefault();
 clearIssue();
 let s;
 if (mode === 'sejour') {
  if (!$('#start').validity.valid) return issue($('#start'), 'Choisissez une arrivée à partir d’aujourd’hui.');
  if (!$('#end').validity.valid || val('#end') <= val('#start')) return issue($('#end'), 'Choisissez un départ après votre arrivée.');
  if (!$('#group').validity.valid) return issue($('#group'), 'Indiquez un nombre entier de voyageurs entre 1 et 99.');
  const size = $('#group').valueAsNumber;
  const lodging = { Maison:'une maison', Appartement:'un appartement' }[val('#stay')] || 'une location';
  s = 'Je cherche ' + lodging + ' à Hendaye du ' + formatDay(val('#start')) + ' au ' + formatDay(val('#end')) + ' pour ' + size + (size===1 ? ' personne.' : ' personnes.') + '\nAuriez-vous un bien disponible à ces dates ?';
 } else {
  if (!val('#city')) return issue($('#city'), 'Indiquez la commune du bien.');
  const kind = { Maison:'une maison', Appartement:'un appartement' }[val('#property')] || 'un bien';
  if (mode === 'gestion') {
   const ask = { 'À l’année':'J’envisage une location à l’année.', 'Saisonnière':'J’envisage une location saisonnière.', 'À définir':'J’hésite entre la location à l’année et la location saisonnière.' };
   s = 'Je voudrais vous confier la gestion d’' + kind + place('#city') + '. ' + ask[val('#reason')] + '\nPourrions-nous en parler ?';
  } else s = 'Je souhaite ' + val('#reason').toLowerCase() + ' ' + kind + place('#city') + '. Quand pourrions-nous échanger ?';
 }
 showMessage('Bonjour,\n\n' + s + '\n\nMerci !');
};