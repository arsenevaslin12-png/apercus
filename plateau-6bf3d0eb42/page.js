(()=>{
  const form = $('#plateau-form');
  const field = $('#plateau-people');
  const board = $('#plateau-board');
  const minus = $('#plateau-minus');
  const plus = $('#plateau-plus');
  const modes = {aperitif: 50, degustation: 100};
  const description = {mixte:'mixte, avec charcuterie et fromage', charcuterie:'de charcuterie', fromage:'de fromage'};
  const names = {mixte:'mixte', charcuterie:'de charcuterie', fromage:'de fromage'};
  const digits = new Intl.NumberFormat('fr-FR');
  let kind = 'mixte', mode = 'aperitif';
  function guests(){
    const n = field.valueAsNumber;
    return /^\d+$/.test(field.value) && n > 0 && Number.isSafeInteger(n * 100) ? n : 0;
  }
  function refresh(){
    const n = guests();
    const grams = n * modes[mode];
    const weight = n ? digits.format(grams)+' g' : '—';
    const cost = n ? digits.format(n * (modes[mode] / 100) * 6)+' €' : '—';
    if (n) field.removeAttribute('aria-invalid');
    else field.setAttribute('aria-invalid','true');
    $('#plateau-count-error').textContent = n ? '' : 'Indiquez un nombre entier de personnes à partir de 1.';
    minus.disabled = n === 1;
    plus.disabled = !Number.isSafeInteger((n+1)*100);
    $('#plateau-weight').textContent = weight;
    $('#plateau-total').textContent = cost;
    board.dataset.kind = kind;
    board.dataset.mode = mode;
    $('#planche-nom').textContent = 'Illustration d’un plateau '+description[kind]+'.';
    return {n,weight,cost};
  }
  for(const [button, step] of [[minus,-1],[plus,1]]){
    button.addEventListener('click',()=>{
      field.value = Math.max(1,guests()+step);
      refresh();
    });
  }
  field.addEventListener('input',refresh);
  field.addEventListener('change',refresh);
  choose('.composition-fb button', choice => { kind = choice; refresh(); });
  choose('.portions-fb button', choice => { mode = choice; refresh(); });
  form.addEventListener('submit', event=>{
    event.preventDefault();
    const {n,weight,cost} = refresh();
    if (!n) { field.focus(); return; }
    const occasion = mode === 'aperitif' ? 'un apéritif' : 'une dégustation';
    const message = [
      'Bonjour,', '',
      'Je prépare '+occasion+' pour '+digits.format(n)+(n===1?' personne':' personnes')+' et je souhaiterais un plateau '+names[kind]+'.',
      'À raison de '+modes[mode]+' g par personne, je prévois '+weight+' pour un prix indicatif de '+cost+'.',
      '',
      'Est-ce que cette quantité vous paraît adaptée ? Pouvez-vous me confirmer le prix et les possibilités de retrait ?', '',
      'Merci !'
    ].join('\n');
    showMessage(message, 'Copiez ce texte si vous souhaitez le transmettre à la boutique. Aucune commande n’a été passée.');
  });
})();
