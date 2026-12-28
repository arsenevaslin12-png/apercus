let mariage;
const setMenu=()=>{
 $('#r-occasion').textContent=mariage?'Mariage':'Entreprise';
 $('#r-kind').textContent=mariage?'En livraison':val('#format');
 const label=$('#placard');
 label.getAnimations().forEach(a=>a.cancel());
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  label.animate([{opacity:.55,translate:'5px -12px',rotate:'7deg'},{opacity:1,translate:'0px 0px',rotate:'0deg'}],{duration:320,easing:'ease-out'});
 }
};
choose('[data-mode]',m=>{
 mariage=m==='m';
 $('.story').dataset.occasion=m;
 $('#biz').hidden=$('#biz').disabled=mariage;
 $('#rule').textContent=mariage?'Pour un mariage, le traiteur propose uniquement la livraison. Le service sur place est à prévoir de votre côté.':'Entreprises et administrations peuvent demander un service sur place pour un cocktail, un buffet ou un petit-déjeuner.';

 setMenu();
});
$('#format').addEventListener('change',setMenu);
$('#meal').onsubmit=e=>{
 e.preventDefault();

 const n=Number(val('#nb'));
 const where=' le '+formatDay(val('#day'))+place('#town')+' pour '+n+(n>1?' personnes.':' personne.');
 const occ=mariage?'Nous organisons notre mariage'+where+'\nPourriez-vous nous envoyer vos formules en livraison et un devis, transport compris ?':'Nous préparons un '+val('#format').toLowerCase()+' '+val('#service').toLowerCase()+(val('#company')?' pour '+val('#company'):'')+where+'\nPourriez-vous nous indiquer les formules possibles et le tarif ?';
 showMessage('Bonjour,\n\n'+occ+'\n\nMerci beaucoup !')
};