'use strict';
(() => {
 const home=$('#er-welcome'),business=$('#er-business'),talent=$('#er-talent'),spread=$('#er-spread');
 const hire=$('#er-hire'),apply=$('#er-apply');
 const panels=[home,business,talent];
 function page(target,focus){
   panels.forEach(panel=>{panel.hidden=panel!==target});
   spread.classList.toggle('er-reading',target!==home);
   focus.focus({preventScroll:true});
   const box=spread.getBoundingClientRect();
   if(box.top<0||box.top>window.innerHeight/3)spread.scrollIntoView({block:'start',behavior:'instant'});
 }
 function back(){
   const dest=business.hidden?apply:hire;
   page(home,dest);
 }
 hire.addEventListener('click',()=>page(business,$('#er-b-title')));
 apply.addEventListener('click',()=>page(talent,$('#er-t-title')));
 all('.er-back').forEach(b=>b.addEventListener('click',back));
 $('#er-start').addEventListener('click',evt=>{evt.preventDefault();page(home,$('#er-intro'))});
 document.addEventListener('keydown',evt=>{
   if(evt.key==='Escape'&&home.hidden&&!$('dialog[open]')&&evt.target.tagName!=='SELECT')back();
 });
 const roles={
   sous:'un poste de sous-chef de cuisine',
   chef:'un poste de chef de cuisine',
   salle:'un poste de chef de rang',
   patisserie:'un poste de pâtissier',
   direction:'un poste de direction d’hôtel',
   autre:'un recrutement dans notre établissement'
 };
 const needs={
   renfort:'Nous souhaitons renforcer notre équipe.',
   ouverture:'Nous préparons l’ouverture de notre établissement.',
   remplacement:'Il s’agit de remplacer un départ.',
   saison:'Nous préparons la prochaine saison.',
   conseil:'Nous aimerions d’abord définir le besoin avec vous.'
 };
 const dates={
   inconnu:'La date de prise de poste reste à préciser.',
   urgent:'La prise de poste est souhaitée dès que possible.',
   month:'Nous souhaitons accueillir la personne dans un mois.',
   quarter:'Nous souhaitons accueillir la personne dans trois mois.'
 };
 const contact=document.createElement('a');
 contact.id='er-contact';contact.href=$('#er-write').href;
 contact.target='_blank';contact.rel='noreferrer';contact.textContent='Ouvrir la page de contact du cabinet ↗';
 $('#result .inner').append(contact);
 $('#titre-result').textContent='Votre demande';
 $('#copy').textContent='Copier la demande';
 $('#er-form').addEventListener('submit',evt=>{
   evt.preventDefault();
   const role=roles[val('#er-post')],need=needs[val('#er-why')],date=dates[val('#er-when')];
   if(!role||!need||!date)return;
   const body=['Bonjour,','Je vous contacte pour '+role+'. '+need+' '+date,'Quelles précisions vous faudrait-il sur le poste et notre établissement pour en discuter ?','Merci et bonne journée.'].join('\n\n');
   showMessage(body,'Rien n’a été envoyé. Vous pouvez copier cette demande et la compléter sur le site du cabinet.');
 });
})();