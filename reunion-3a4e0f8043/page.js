(() => {
  const formulas = {
    day: {name: 'la journée d’étude de 9 h à 18 h', rate: 65, nights: 0},
    one: {name: 'la formule résidentielle d’une nuit', rate: 195, nights: 1},
    two: {name: 'la formule résidentielle de deux nuits', rate: 360, nights: 2}
  };
  const maxGuests = 30;
  const maxSingle = 24;
  const headcount = $('#s-people');
  const start = $('#s-start');
  const chooser = $('#s-form');
  const amount = number => String(number).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  const guests = n => n === 1 ? 'une personne' : n + ' personnes';

  start.min = today > '2027-01-01' ? today : '2027-01-01';
  const link = $('#s-link').cloneNode(true);
  link.id = 's-message-link';
  link.setAttribute('aria-label', 'Ouvrir le formulaire officiel du gîte dans un nouvel onglet');
  $('#result .inner').append(link);

  function selection() {
    const n = headcount.valueAsNumber;
    const valid = Number.isInteger(n) && n >= 1 && n <= maxGuests;
    const offer = formulas[$('#s-options input:checked').value];
    const day = start.value;
    const validDate = !start.validity.badInput && (!day || (day >= start.min && day <= start.max));
    let end = '';
    if (validDate && day && offer.nights) {
      const exit = new Date(day + 'T12:00:00Z');
      exit.setUTCDate(exit.getUTCDate() + offer.nights);
      end = exit.toISOString().slice(0, 10);
    }
    return {n, valid, offer, day, end, validDate};
  }

  function refresh() {
    const {n, valid, offer, day, end, validDate} = selection();
    const label = offer.nights ? 'Arrivée en 2027 ' : 'Journée en 2027 ';
    $('#s-date-label').firstChild.textContent = label;
    const dateNote = $('#s-date-note');
    start.setAttribute('aria-invalid', String(!validDate));
    dateNote.classList.toggle('form-error', !validDate);
    dateNote.hidden = validDate && !end;
    dateNote.textContent = !validDate ? 'Choisissez une date en 2027 à partir du ' + formatDay(start.min) + ', ou laissez le champ vide.'
      : end ? 'Départ le ' + formatDay(end) + '.' + (end > start.max ? ' Demandez si le tarif 2027 s’applique à ces dates.' : '') : '';

    $('#s-build').disabled = !(valid && validDate);
    $('#s-less').disabled = valid && n === 1;
    $('#s-more').disabled = valid && n === maxGuests;
    $('#s-try').textContent = n === 26 ? 'Revenir à 18' : 'Essayer à 26';
    $('#s-options').hidden = !valid;
    $('#s-error').hidden = valid;
    headcount.setAttribute('aria-invalid', String(!valid));
    $('#s-beds').hidden = !valid || !offer.nights;
    if (!valid) {
      $('#s-live').textContent = '';
      $('#s-error').textContent = n > maxGuests
        ? 'La capacité annoncée est de 30 personnes. Pour un groupe plus grand, contactez le gîte.'
        : 'Indiquez un nombre entier de 1 à 30 personnes.';
      return;
    }
    $('#s-error').textContent = '';
    $('#s-for').textContent = 'Pour ' + guests(n);
    for (const [key, option] of Object.entries(formulas)) {
      $('#s-' + key + '-sum').textContent = amount(n * option.rate);
    }
    const shared = n > maxSingle;
    const beds = shared
      ? 'Le gîte annonce 24 couchages individuels et jusqu’à 30 personnes en occupation double. À ' + n + ', demandez la répartition des lits.'
      : 'Le gîte annonce 24 couchages individuels. Vous pouvez en demander ' + (n === 1 ? 'un' : n) + '.';
    $('#s-beds').dataset.shared = String(shared);
    $('#s-bed-text').textContent = offer.nights ? beds : '';
    $('#s-live').textContent = 'Pour ' + guests(n) + ', ' + offer.name + ' revient à ' + amount(n * offer.rate) +
      ' € HT selon la grille 2027. ' + (offer.nights ? beds : '') + (day && validDate && end ? ' ' + dateNote.textContent : '');
  }

  function setCount(n) {
    headcount.value = String(n);
    refresh();
  }
  function step(delta) {
    const {valid, n} = selection();
    setCount(valid ? Math.min(maxGuests, Math.max(1, n + delta)) : 18);
  }
  $('#s-less').addEventListener('click', () => step(-1));
  $('#s-more').addEventListener('click', () => step(1));
  $('#s-try').addEventListener('click', () => setCount(headcount.valueAsNumber === 26 ? 18 : 26));
  chooser.addEventListener('input', refresh);
  chooser.addEventListener('change', refresh);
  chooser.addEventListener('submit', event => {
    event.preventDefault();
    const {n, valid, offer, day, end, validDate} = selection();
    if (!valid || !validDate) {
      refresh();
      (valid ? start : headcount).focus();
      return;
    }
    const when = !day ? 'en 2027' : end ? 'du ' + formatDay(day) + ' au ' + formatDay(end) : 'le ' + formatDay(day);
    const opening = 'Je prépare un séminaire pour ' + guests(n) + ' ' + when + '. Je m’intéresse à ' + offer.name + '.';
    const confirmation = end > start.max
      ? 'Le séjour se terminant en 2028, ce tarif reste-t-il applicable ? Avez-vous des disponibilités à ces dates ?'
      : 'Pouvez-vous confirmer ce montant' + (day ? (end ? ' et vos disponibilités à ces dates' : ' et votre disponibilité ce jour-là') : '') + ' ?';
    const pricing = 'Selon votre grille 2027, je compte ' + offer.rate + ' € HT par personne, soit ' + amount(offer.rate * n) +
      ' € HT pour le groupe. ' + confirmation;
    const requests = [];
    if (offer.nights) {
      requests.push(n > maxSingle
        ? 'Quelle répartition des lits proposez-vous pour ' + guests(n) + ' en occupation double ?'
        : n === 1 ? 'Un couchage individuel serait-il possible ?' : 'Serait-il possible de prévoir ' + n + ' couchages individuels ?');
    }
    if ($('#s-room').checked) requests.push('Quelle disposition de la salle conseillez-vous ?');
    if ($('#s-food').checked) requests.push('Quels repas sont inclus ou proposés en supplément ?');
    if ($('#s-activity').checked) requests.push('Quelles activités de groupe sont possibles sur place ?');
    const message = ['Bonjour,', opening, pricing, requests.join('\n'), 'Merci d’avance.'].filter(Boolean).join('\n\n');
    showMessage(message, 'Aucun envoi. Vous pouvez copier ce texte dans le formulaire du gîte. Le devis reste à confirmer.');
  });
  window.addEventListener('pageshow', refresh);
  refresh();
})();