'use strict';
(() => {
 const form=$('#sf-choice'),returns=all('#sf-choice input[name="back"]');
 const party={a:2,c:0}, limit=8, sailing=35;
 const sum=()=>party.a+party.c;
 const note=n=>Math.floor(n/60)+' h '+String(n%60).padStart(2,'0');
 const legs=n=>Math.floor(n/60)+' h'+(n%60?' '+String(n%60).padStart(2,'0'):'');
 const noun=(n,s)=>n+' '+s+(n>1?'s':'');
 const write=(id,t)=>{$('#sf-'+id).textContent=t};
 let adjusted=false;
 function read(){
   const out=+$('#sf-choice input[name="go"]:checked').value;
   const arrival=out+sailing;
   for(const option of returns)option.disabled=+option.value<=arrival;
   const current=returns.find(r=>r.checked);
   if(!current||current.disabled){
     const first=returns.find(r=>!r.disabled);
     first.checked=true;
     adjusted=true;
   }
   const back=+returns.find(r=>r.checked).value;
   const stop=back-arrival;
   const people=noun(party.a,'adulte')+(party.c?' et '+noun(party.c,'enfant'):'');
   const total=28*party.a+14*party.c;
   return {out,arrival,back,stop,people,total};
 }
 function render(){
   const {out,arrival,back,stop,people,total}=read();
   write('land','Arrivée sur l’île à '+note(arrival)+'.');
   write('back-land','Arrivée au port à '+note(back+sailing)+'.');
   $('#sf-switch').hidden=!adjusted;
   write('stay',legs(stop));
   for(const k of ['a','c']){
     write(k+'-count',party[k]);
     $('#sf-'+k+'-down').disabled=party[k]<=(k==='a'?1:0);
     $('#sf-'+k+'-up').disabled=sum()>=limit;
   }
   write('total',total+' €');
   const msg=['Départ à '+note(out)+'.',adjusted?'Le retour de 14 h 15 est trop tôt. Le retour suivant est sélectionné.':'','Retour à '+note(back)+'.',legs(stop)+' sur l’île.',people+' pour '+total+' € au total.'];
   write('live',msg.filter(Boolean).join(' '));
 }
 form.addEventListener('change',()=>{adjusted=false;render()});
 for(const k of ['a','c']){
   for(const [suffix,delta] of [['up',1],['down',-1]]){
     const el=$('#sf-'+k+'-'+suffix);
     el.addEventListener('click',()=>{
       if(el.disabled||sum()+delta>limit||party[k]+delta<(k==='a'?1:0))return;
       party[k]+=delta;
       render();
       if(el.disabled)$('#sf-'+k+'-'+(delta<0?'up':'down')).focus({preventScroll:true});
     });
   }
 }
 $('#titre-result').textContent='Votre journée sur l’île';
 $('#copy').textContent='Copier le trajet';
 $('#result .under').textContent='Modifier mon trajet';
 form.addEventListener('submit',e=>{
   e.preventDefault();
   const {out,arrival,back,stop,people,total}=read();
   const lines=[
    'Port-Amande → Île Safran',
    'Départ à '+note(out)+' · Arrivée à '+note(arrival),
    '',
    'Sur place pendant '+legs(stop),
    '',
    'Île Safran → Port-Amande',
    'Départ à '+note(back)+' · Arrivée à '+note(back+sailing),
    '',
    people+' · Aller-retour '+total+' €',
    'Démonstration fictive, sans valeur de transport.'
   ];
   showMessage(lines.join('\n'),'Aucune réservation. Votre sélection reste sur cette page.');
 });
 window.addEventListener('pageshow',render);
 render();
})();