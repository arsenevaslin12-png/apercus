(()=>{
 let truck=true;
 const offre=$('#d-bon'),accueil=$('#d-q1'),service=$('#d-q2');
 choose('.envie',m=>{
  truck=m==='truck';
  $('#camion').dataset.envie=m;
  $('#d-sous').textContent=truck?'Le food truck':'Les plateaux-repas';
  accueil.hidden=!truck;service.hidden=truck;
  $('#d-entree').disabled=!truck;$('#d-service').disabled=truck;
 });
 const officiel=document.createElement('a');officiel.className='contact';officiel.textContent='Ouvrir le site de Dam ↗';officiel.href=$('.d-nav a').href;officiel.rel='noopener noreferrer';officiel.target='_blank';$('#result .buttons').append(officiel);
 const preparation=demo=>{
  const combien=demo?35:Number(val('#d-nb'));
  const commune=demo?'Mérignac':val('#d-ville');
  const lieu=/^les\s/i.test(commune)?'aux '+commune.slice(4):/^le\s/i.test(commune)?'au '+commune.slice(3):'à '+commune;
  const even=demo?'un séminaire':val('#d-type')==='Autre événement'?'un événement':val('#d-type').toLowerCase();
  const quand=demo?after(40):val('#d-jour');
  let extra;
  if(truck)extra={oui:'Une place est prévue pour accueillir le camion.',non:'Il n’y a pas de place pour le camion sur le site. Une autre formule serait-elle possible ?',inconnu:'De quel espace avez-vous besoin pour installer le camion ?'}[demo?'inconnu':val('#d-entree')];
  else extra={inconnu:'Comment se passe la remise des plateaux ?',livrer:'Est-ce qu’une livraison sur le lieu de l’événement serait possible ?',retirer:'Je pourrais venir récupérer les plateaux. Où se ferait le retrait ?'}[demo?'inconnu':val('#d-service')];
  const intro='Bonjour,\n\nJ’organise '+even+' le '+formatDay(quand)+' '+lieu+', pour '+combien+' personne'+(combien>1?'s':'')+'. ';
  const souhait=truck?'Je pense à votre food truck pour le repas.':'Je voudrais en savoir plus sur vos plateaux-repas.';
  $('#titre-result').textContent=demo?'Un exemple de demande':'Votre demande';
  showMessage(intro+souhait+'\n'+extra+'\n\nPourriez-vous me dire si vous êtes disponible à cette date et me proposer un devis ?\n\nMerci !',demo?'Simulation pour un séminaire fictif. Le formulaire n’a pas été modifié.':'Vous pouvez reprendre ce texte dans le formulaire du site officiel. Aucun message n’a été envoyé ici.');
 };
 $('#d-demo').onclick=()=>preparation(true);
 offre.addEventListener('submit',e=>{e.preventDefault();preparation(false)});
})();