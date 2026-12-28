(() => {
  const panel = $('#stoa');
  const contact = $('#official').cloneNode(true);
  contact.id = 'stoa-contact';
  contact.firstChild.textContent = 'Accéder au contact officiel de STOA';
  $('#result .inner').append(contact);

  const updateAvailability = () => {
    const status = $('input[name="occupation"]:checked').value;
    const soon = status === 'bientot';
    panel.dataset.status = status;
    $('#calendar').hidden = !soon;
    $('#day').disabled = !soon;
    if (!soon) {
      $('#day').value = '';
      $('#day').removeAttribute('aria-invalid');
      const hint = $('#day-error');
      if (hint) hint.hidden = true;
    }
  };
  all('input[name="occupation"]').forEach(radio => radio.addEventListener('change', updateAvailability));
  window.addEventListener('pageshow', updateAvailability);
  updateAvailability();

  const prepare = ({type, location, surface, status, day}, example = false) => {
    const home = type === 'maison' ? 'une maison' : type === 'studio' ? 'un studio' : 'un appartement';
    const size = Number(surface).toLocaleString('fr-FR', {maximumFractionDigits: 8});
    const opening = 'Je souhaite vous confier la gestion d’' + home + ' de ' + size + ' m² ' + location + '.';
    const lines = {
      libre: ['Le logement est libre dès maintenant.', 'Quelles sont les premières étapes pour le mettre en location ?'],
      bientot: [
        day ? 'Le logement devrait se libérer le ' + formatDay(day) + '.' : 'Le logement sera bientôt libre, mais je ne connais pas encore la date exacte.',
        'Que puis-je préparer avant qu’il se libère ?'
      ],
      loue: ['Le logement est actuellement loué.', 'Comment se passe la reprise de la gestion avec le locataire en place ?']
    };
    const [situation, question] = lines[status];
    const message = ['Bonjour,', opening + ' ' + situation, question, 'Merci d’avance.'].join('\n\n');
    contact.hidden = example;
    $('#titre-result').textContent = example ? 'Exemple de message' : 'Votre message';
    $('#result .under').textContent = example ? 'Revenir au formulaire' : 'Modifier';
    showMessage(message, example
      ? 'Exemple fictif, sans envoi. Vos choix restent inchangés.'
      : 'Aucun envoi. Vous pouvez copier ce texte et le coller dans le formulaire de STOA.');
  };

  $('#stoa-example').addEventListener('click', () => {
    prepare({type: 'appartement', location: 'à Bordeaux', surface: 62, status: 'loue'}, true);
  });
  $('#stoa-form').addEventListener('submit', event => {
    event.preventDefault();
    prepare({
      type: val('#type'),
      location: place('#city').trim().replace(/\s+/gu, ' '),
      surface: val('#surface'),
      status: panel.dataset.status,
      day: $('#day').disabled ? '' : val('#day')
    });
  });
})();