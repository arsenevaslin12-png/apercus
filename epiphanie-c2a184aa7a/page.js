(()=>{
const noms={frangipane:'Frangipane',pistache:'Pure Pistache',amande:'Amande Fleur d’oranger',chocolat:'Chocolat Sésame Halva'};
const saveurs=Object.keys(noms);
const qs=Object.fromEntries(saveurs.map(k=>[k,Number($('#ligne-'+k+' .nombre').textContent)]));
let livraison=true,choix=0;
const menu=all('.voir');
const euros=cents=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(cents/100);
const dateCourte=iso=>new Intl.DateTimeFormat('fr-FR',{day:'numeric', month:'long',timeZone:'UTC'}).format(new Date(iso+'T12:00Z'));
const semaineAvant=iso=>new Date(Date.parse(iso+'T12:00Z')-7*86400000).toISOString().slice(0,10);
const heure=h=>h.replace(':',' h ');
const valide=(v,a,b)=>!!v&&v>=a&&v<=b;
const jour=$('#quand'),heureDepart=$('#debut');
jour.min='2027-01-02';
jour.max='2027-01-31';
const plusTot=after(7);
if(plusTot>jour.value&&plusTot<=jour.max)jour.value=plusTot;
function selection(k){
 choix=saveurs.indexOf(k);
 menu.forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.mode===k)));
 $('#choisi').textContent=noms[k];
 $('#dore').dataset.saveur=k;
 $('#num').textContent=String(choix+1).padStart(2,'0');
}
menu.forEach(e=>e.addEventListener('click',()=>selection(e.dataset.mode)));
$('#precedent').onclick=()=>selection(saveurs[(choix+saveurs.length-1)%saveurs.length]);
$('#suivant').onclick=()=>selection(saveurs[(choix+1)%saveurs.length]);
for(const k of saveurs){
 const modif=d=>{
  qs[k]=Math.max(0,Math.min(999,qs[k]+d));
  selection(k);
  actualiser();
 };
 $('#ligne-'+k+' .plus').onclick=()=>modif(1);
 $('#ligne-'+k+' .moins').onclick=()=>modif(-1);
}
$('#livrer').onclick=()=>{livraison=true;actualiser()};
$('#retirer').onclick=()=>{livraison=false;actualiser()};
for(const el of [jour,heureDepart])for (const evt of ['input','change'])el.addEventListener(evt,()=>actualiser());
function actualiser(){
 let nb=0;
 for(const k of saveurs){
  nb+=qs[k];
  $('#ligne-'+k+' .nombre').textContent=qs[k];
  $('#ligne-'+k+' .moins').disabled=qs[k]===0;
  $('#ligne-'+k+' .plus').disabled=qs[k]===999;
 }
 const tag=$('#avertissement'),ok=nb>=5;
 const montant=nb*4265+(livraison?2500:0);
 tag.hidden=ok;
 tag.textContent=ok?'':nb?'En dessous de 5 galettes, la maison invite à commander sur sa boutique. Le tarif entreprise ne s’applique pas.':'Ajoutez au moins 5 galettes pour préparer une demande entreprise.';
 $('#offre').hidden=!ok;$('#devis').hidden=!ok;$('#direct').hidden=ok||nb===0;
 $('#livrer').setAttribute('aria-pressed',String(livraison));$('#retirer').setAttribute('aria-pressed',String(!livraison));
 $('#point-heure').hidden=!livraison;$('#point-lieu').hidden=livraison;
 $('#info-mode').textContent=livraison?'Livraison à Paris et dans les villes limitrophes. Prévoir au moins 7 jours.':'Retrait gratuit dans l’un des trois points parisiens. Heure à convenir avec la maison.';
 $('#portions').textContent=nb+(nb===1?' galette':' galettes')+' · '+8*nb+' parts';
 $('#totalht').hidden=!ok;$('#prix-mode').textContent=ok?(livraison?'Livraison comprise':'Retrait gratuit'):'';
 if(ok){
  const small=document.createElement('small');small.textContent='HT';
  $('#totalht').replaceChildren(euros(montant)+' ',small);
 }else $('#totalht').replaceChildren();
 const date=jour.value;
 const bonJour=valide(date,jour.min,jour.max)&&jour.validity.valid;
 const bonneHeure=!livraison||valide(heureDepart.value,'00:00','21:59')&&heureDepart.validity.valid;
 const dateLimite=bonJour?semaineAvant(date):'';
 const delaiOk=bonJour&&dateLimite>=today;
 const erreur=!ok?'':!bonJour?'Choisissez une date du 2 au 31 janvier 2027.':!delaiOk?plusTot>jour.max?'L’édition de janvier 2027 est terminée. Vous pouvez encore simuler les quantités.':'Choisissez une date dans au moins 7 jours pour cette simulation.':!bonneHeure?'Indiquez le début d’un créneau de 2 heures qui se termine avant minuit.':'';
 $('#heurelimite').textContent=!ok?'':bonJour?'Au plus tard le '+dateCourte(dateLimite):'';
 $('#aide').hidden=!erreur;$('#aide').textContent=erreur;$('#devis').disabled=!!erreur||!ok;
 jour.setAttribute('aria-invalid',String(ok&&(!bonJour||!delaiOk)));
 heureDepart.setAttribute('aria-invalid',String(ok&&!bonneHeure));
 return !erreur&&ok?{nb,montant,date}:null;
}
$('#devis').onclick=()=>{
 const v=actualiser();if(!v)return;
 const lignes=saveurs.filter(k=>qs[k]).map(k=>'• '+qs[k]+' × '+noms[k]).join('\n');
 let lieu='Retrait souhaité à Paris ('+$('#point').value+'), à un horaire à convenir.';
 if(livraison){
  const t=heureDepart.value,h=String(Number(t.slice(0,2))+2).padStart(2,'0')+t.slice(2);
  lieu='Livraison souhaitée de '+heure(t)+' à '+heure(h)+'. Je vous préciserai l’adresse pour vérifier la zone de livraison.';
 }
 $('#titre-result').textContent='Votre demande';
 showMessage('Bonjour,\n\nPour notre événement du '+formatDay(v.date)+', pourriez-vous confirmer la disponibilité et le devis pour '+v.nb+' galettes, soit '+8*v.nb+' parts ?\n\n'+lignes+'\n\n'+lieu+'\nJ’arrive à '+euros(v.montant)+' HT'+(livraison?', livraison comprise.':', avec retrait gratuit.')+'\n\nMerci !',livraison?'Ajoutez l’adresse du bureau directement dans votre message à la maison. Cette maquette ne transmet rien.':'Complétez le message avec l’heure de retrait souhaitée. Cette maquette ne transmet rien.');
};
actualiser();
})();