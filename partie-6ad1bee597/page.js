(() => {
  const form = $('#destina-form');
  const people = $('#destina-people');
  const gear = $('#destina-gear');
  const decrease = $('#destina-minus');
  const increase = $('#destina-plus');
  const notice = $('#destina-group');
  const error = $('#destina-error');
  const summary = $('#destina-summary');
  const formatter = new Intl.NumberFormat('fr-FR');
  const price = n => formatter.format(n) + ' €';
  const options = {
    small:  {name:'Small',  cost:25, balls:100},
    medium: {name:'Medium', cost:35, balls:300},
    large:  {name:'Large',  cost:45, balls:500},
    combo:  {name:'Combo',  cost:50, balls:300}
  };
  let mode = 'medium';
  function count() {
    const n = people.valueAsNumber;
    return /^\d+$/.test(people.value) && n > 0 && Number.isSafeInteger(n * 55) ? n : 0;
  }
  function render() {
    const n = count();
    const plan = options[mode];
    const unit = plan.cost + (gear.checked ? 5 : 0);
    const group = formatter.format(n) + (n === 1 ? ' adulte' : ' adultes');
    if (n) people.removeAttribute('aria-invalid');
    else people.setAttribute('aria-invalid', 'true');
    error.hidden = !!n;
    notice.hidden = !n || n >= 6;
    decrease.disabled = n === 1;
    increase.disabled = !Number.isSafeInteger((n+1)*55);
    summary.disabled = !n;
    $('#destina-total').textContent = n ? price(n * unit) : '—';
    $('#destina-breakdown').textContent = n ? group + ' × ' + price(unit) : '';
    return {n, plan, group, unit};
  }
  for (const [button, step] of [[decrease,-1], [increase,1]]) {
    button.addEventListener('click', () => {
      people.value = Math.max(1, count() + step);
      render();
    });
  }
  people.addEventListener('input', render);
  people.addEventListener('change', render);
  gear.addEventListener('change', render);
  choose('.dst-options button', chosen => { mode = chosen; render(); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const {n, plan, unit, group} = render();
    if (!n) { people.focus(); return; }
    const intro = n === 1 ? 'Je voudrais faire une partie de paintball à Gujan-Mestras.' :
      'Nous sommes ' + group + ' et nous aimerions jouer au paintball à Gujan-Mestras.';
    const activity = plan.balls + ' billes' + (mode === 'combo' ? ' et 15 min de bubble foot' : '');
    const formulas = 'La formule ' + plan.name + ' (' + activity + ') ' + (n === 1 ? 'm’intéresse' : 'nous intéresse') +
      (gear.checked ? ', avec la combinaison et les gants.' : ', sans l’option combinaison et gants.');
    const estimate = n === 1 ? 'J’ai compté ' + price(unit) + ' pour une personne.' :
      'J’ai compté ' + price(unit) + ' par adulte, soit ' + price(unit * n) + ' pour le groupe.';
    const question = n < 6
      ? (n === 1 ? 'Est-ce possible de rejoindre une équipe déjà sur place ?' : 'Serait-il possible de nous regrouper avec une autre équipe ?') + ' Pouvez-vous me confirmer le tarif et les créneaux possibles ?'
      : 'Pouvez-vous me confirmer ce tarif et me dire quels créneaux seraient possibles pour notre groupe ?';
    showMessage(['Bonjour,', '', intro, formulas, estimate, '', question, '', 'Merci !'].join('\n'), '');
    const link = $('#destina-contact').cloneNode(false);
    link.removeAttribute('id');
    link.textContent = 'formulaire du parc';
    $('#extra').append('Copiez ce message dans le ', link, '. Aucun envoi ni réservation ici.');
  });
})();
