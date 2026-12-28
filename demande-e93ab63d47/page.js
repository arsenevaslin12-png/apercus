(()=>{
 const services={
  clim:{name:'Climatisation',groupe:'Bâtiment',num:'01',device:'ma climatisation',add:'une climatisation',section:'batiment'},
  eau:{name:'Plomberie',groupe:'Bâtiment',num:'02',device:'mon installation de plomberie',add:'un équipement de plomberie',section:'batiment'},
  informatique:{name:'Informatique',groupe:'Technologie',num:'03',device:'mon matériel informatique',add:'un poste informatique',section:'technologie'},
  alarme:{name:'Alarme',groupe:'Technologie',num:'04',device:'mon système d’alarme',add:'une alarme',section:'technologie'}
 };
 let objet=services.clim, motif='entretien';
 const btns=all('.besoin [data-job]');
 function job(which){
  motif=which;
  for(const e of btns)e.setAttribute('aria-pressed',String(e.dataset.job===motif))
 }
 for(const e of btns)e.addEventListener('click',()=>job(e.dataset.job));
 choose('.metiers button',type=>{
  objet=services[type];
  $('#plan').dataset.item=type;
  $('#conseil').textContent='AVIK '+objet.groupe;
  $('#legende').textContent=objet.name;
  $('#seq').textContent=objet.num;
  $('#famille').textContent=objet.groupe;
 });
 const officiel=document.createElement('a');
 officiel.id='a-officiel';officiel.target='_blank';officiel.rel='noopener noreferrer';
 officiel.className='official';$('#result .buttons').append(officiel);
 $('#a-preparer').addEventListener('click',()=>{
  let objetmsg=motif==='installation'?'Je souhaite faire installer '+objet.add+'.':motif==='depannage'?'Je souhaite demander une intervention pour dépanner '+objet.device+'.':'Je souhaite prévoir un entretien pour '+objet.device+'.';
  officiel.href='https://www.avikgroupe.fr/contact-'+objet.section;
  officiel.textContent='Ouvrir le formulaire '+objet.groupe+' ↗';
  $('#titre-result').textContent='Pour AVIK '+objet.groupe;
  showMessage('Bonjour,\n\n'+objetmsg+'\nPourriez-vous m’indiquer les informations nécessaires et vos prochaines disponibilités ?\n\nMerci !','Sur le site officiel, collez ce texte dans le champ « Message » et complétez votre demande. Aucun envoi depuis cette maquette.');
 });
})();