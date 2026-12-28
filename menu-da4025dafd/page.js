(()=>{
 const form=$('#menu-form'), guests=$('#menu-people'), cheese=$('#menu-cheese');
 const menu=2990, extra=500, minimum=Number(guests.min);
 const currency=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
 const euros=cents=>currency.format(cents/100);
 const amount=(n,withCheese)=>euros(n*(menu+(withCheese?extra:0)));
 const item=key=>$('#menu-'+key).value;
 const count=()=>{
   const n=guests.valueAsNumber;
   return n>=minimum && Number.isInteger(n) && Number.isSafeInteger(n*(menu+extra)) ? n : 0;
 };
 function update(){
   const n=count(), withCheese=cheese.checked;
   const total=n?amount(n,withCheese):'—';
   if(n)guests.removeAttribute('aria-invalid');
   else guests.setAttribute('aria-invalid','true');
   $('#menu-count-error').textContent=n?'':'Indiquez un nombre entier de 6 personnes ou plus.';
   $('#menu-minus').disabled=n===minimum;
   for(const key of ['entree','plat','dessert']) $('#ticket-'+key).textContent=item(key);
   $('#ticket-cheese').hidden=$('#ticket-extra').hidden=!withCheese;
   $('#ticket-people').textContent=(n||'—')+' × '+euros(menu);
   $('#ticket-units').textContent=(n||'—')+' × '+euros(extra);
   $('#ticket-base').textContent=n?euros(n*menu):'—';
   $('#ticket-supplement').textContent=n?euros(n*extra):'—';
   $('#menu-total').textContent=$('#mobile-total').textContent=total;
 }
 for(const [button,offset] of [['#menu-plus',1],['#menu-minus',-1]]){
   $(button).addEventListener('click',()=>{
     guests.value=Math.max(minimum,count()+offset);
     update();
   });
 }
 function recap(n,withCheese,example=false){
   const lines=[
     'Bonjour,','',
     'Nous serions '+n+' personnes pour un repas à emporter en janvier 2027.',
     'Nous avons choisi le même menu pour toute la table.','',
     '• '+item('entree'),'• '+item('plat'),
     ...(withCheese?['• Fromage affiné (+5 € par personne)']:[]),
     '• '+item('dessert'),'',
     'Total indicatif de '+amount(n,withCheese)+' TTC.',
     'Pouvez-vous me confirmer la disponibilité et le tarif ?','',
     'Merci !'
   ];
   showMessage(lines.join('\n'),example?'Exemple pour huit personnes, sans supplément. Votre sélection reste inchangée. Aucun envoi.':'Copiez cette liste dans le formulaire du site officiel de Père Louis. Aucun envoi depuis cet aperçu.');
   if(example){
     const back=$('#result .under'),label=back.textContent;
     back.textContent='Revenir au menu';
     $('#result').addEventListener('close',()=>back.textContent=label,{once:true});
   }
 }
 for(const type of ['input','change'])form.addEventListener(type,update);
 form.addEventListener('submit',e=>{
   e.preventDefault();
   update();
   if(!count()){guests.focus();return;}
   recap(count(),cheese.checked);
 });
 $('#menu-test').addEventListener('click',()=>recap(8,false,true));
 update();
})();