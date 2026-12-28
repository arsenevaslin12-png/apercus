'use strict';
(() => {
  const choices = all('#cf-options input');
  const offers = {
    confort: {
      room: 'Confort',
      name: 'Parenthèse à deux',
      price: 349,
      dinner: 'Au restaurant gastronomique, les deux menus de la Saint-Valentin sont servis hors boissons.',
      extra: 'Le lendemain, le petit déjeuner est servi au buffet dans la véranda du château.',
      question: 'Pouvez-vous me confirmer le tarif de {prix} TTC pour deux, hors boissons au dîner ?'
    },
    charme: {
      room: 'Charme',
      name: 'L’écrin des amoureux',
      price: 429,
      dinner: 'Profitez d’une heure au spa, avec sauna, hammam, douche sensorielle et jacuzzi.',
      extra: 'L’apéritif des amoureux est compris. Les deux menus de la Saint-Valentin sont servis hors boissons.',
      question: 'Pouvez-vous me confirmer le tarif de {prix} TTC pour deux et me préciser comment choisir l’heure de notre accès au spa ?'
    },
    prestige: {
      room: 'Prestige',
      name: 'Élixir d’amour',
      price: 549,
      dinner: 'Les boissons sont comprises avec les deux menus de la Saint-Valentin au restaurant gastronomique.',
      extra: 'Une rose et une bouteille de champagne Jacquart Brut Mosaïque vous attendent dans la chambre.',
      question: 'Pouvez-vous me confirmer le tarif de {prix} TTC pour deux et me préciser quelles boissons sont comprises au dîner ?'
    }
  };
  const euros = new Intl.NumberFormat('fr-FR', {style:'currency',currency:'EUR',maximumFractionDigits:0});
  const date = new Intl.DateTimeFormat('fr-FR', {
    weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Paris'
  }).format(new Date($('#cf-date').dateTime + 'T12:00:00Z'));

  function selected() {
    return choices.find(el => el.checked) || choices[0];
  }
  function display() {
    const current = selected();
    const item = offers[current.value];
    $('#cf-room').textContent = 'Chambre ' + item.room;
    $('#cf-name').textContent = item.name;
    $('#cf-dinner').textContent = item.dinner;
    $('#cf-plus').textContent = item.extra;
    $('#cf-price').textContent = euros.format(item.price);
    for (const choice of choices) {
      $('#cf-mini-' + choice.value).toggleAttribute('hidden', choice !== current);
    }
  }
  for (const choice of choices) choice.addEventListener('change', display);
  window.addEventListener('pageshow', display);
  display();

  $('#cf-prepare').addEventListener('click', () => {
    const item = offers[selected().value];
    const request = item.question.replace('{prix}', euros.format(item.price));
    const text = [
      'Bonjour,',
      'Le coffret Saint-Valentin ' + item.room + ' « ' + item.name + ' » est-il encore disponible le ' + date + ' ?',
      request,
      'Merci et bonne journée.'
    ].join('\n\n');
    showMessage(text, 'Rien n’a été envoyé. Vous pouvez copier cette demande. Seul l’hôtel peut confirmer le tarif et la disponibilité.');
  });
})();
