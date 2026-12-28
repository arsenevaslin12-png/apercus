(()=>{
 const q=$('#q-convives'),less=$('#q-moins'),more=$('#q-plus'),btn=$('#q-action');
 const n=()=>q.value.trim()===''?NaN:q.valueAsNumber;
 const valid=x=>Number.isInteger(x)&&x>=1&&x<=500;
 function redraw(){
  const m=n(),ok=valid(m);
  btn.disabled=!ok;less.disabled=ok&&m===1;more.disabled=ok&&m===500;
  $('#q-comparatif').hidden=!ok;
  q.setAttribute('aria-invalid',String(!ok));
  $('#q-ex').textContent=m===65?'Revenir à 50':'Essayer avec 65';
  if(!ok){$('#q-reste').textContent='Indiquez un nombre entier entre 1 et 500.';return}
  const a=Math.ceil(m/8),b=Math.max(a,8),reste=b*8-m;
  $('#q-table').textContent=a;
  $('#q-pl').textContent=a===1?'galette':'galettes';
  $('#q-van').textContent=b;
  $('#q-parts').textContent=(a*8)+' parts';
  $('#q-livr').textContent=(b*8)+' parts';
  let texte=b===a?'Minimum de livraison atteint.':b===a+1?'Le minimum de livraison ajoute une galette.':'Le minimum de livraison ajoute '+(b-a)+' galettes.';
  texte+=reste===0?' Le compte est juste.':reste===1?' Il resterait une part.':' Il resterait '+reste+' parts.';
  if(b*8>500)texte='Au-delà de 500 parts, la capacité de préparation est à confirmer avant toute demande.';
  $('#q-reste').textContent=texte;
 }
 function choose(v){q.value=v;redraw()}
 q.addEventListener('input',redraw);
 less.addEventListener('click',()=>choose(valid(n())?Math.max(1,n()-1):1));
 more.addEventListener('click',()=>choose(valid(n())?Math.min(500,n()+1):1));
 $('#q-ex').addEventListener('click',()=>choose(n()===65?50:65));
 btn.addEventListener('click',()=>{
  const m=n();if(!valid(m))return;
  const a=Math.ceil(m/8),b=Math.max(a,8);
  const personnes=m===1?'une personne':m+' personnes';
  const base='Bonjour,\n\nPour notre goûter au bureau, nous prévoyons '+personnes+'. Avec huit parts par frangipane, '+(a===1?'une galette suffirait':a+' galettes suffiraient')+'.';
  const texte=b*8>500?' Pouvez-vous nous préciser la quantité réalisable et les conditions de livraison pour cet effectif ?':a<8?' Le minimum de livraison est-il bien de 8 galettes ? Quel serait le tarif pour cette quantité ?':' Pouvez-vous confirmer le tarif et les conditions de livraison pour '+b+' galettes ?';
  showMessage(base+texte+'\n\nMerci !','Brouillon de demande. La maquette ne réserve rien. Précisez le jour et la commune avant de contacter le traiteur.')
 });
 redraw();
})();