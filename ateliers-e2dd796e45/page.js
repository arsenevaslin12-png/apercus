const box=['16 h','Boîte à musique','4 à 13 ans · 1 h 30 · 38 €'],vis=['15 h','Visite de l’atelier','Tout public · Participation libre',true],souris=['10 h 30','Petite souris en papier et tissu','4 à 11 ans · 1 h 30 · 28 €'],pantin=['10 h 30','Pantin articulé','6 à 13 ans · 1 h 30 · 30 €'],grand=h=>[h,'Boîte à musique personnalisée','Plus de 15 ans · Environ 1 h 30 · 48 € · 42 € pour les étudiants et les personnes au chômage'];
const programme={12:[grand('18 h 30')],13:[souris,vis,box],20:[pantin,vis,box],21:[grand('10 h 30'),grand('20 h 30')],23:[vis,box],27:[box]};
function dateName(d,short=false){return new Date(2027,0,Number(d),12).toLocaleDateString('fr-FR',{weekday:short?'short':'long'})}
for(let day of Object.keys(programme)){
 const b=document.createElement('button');b.dataset.mode=day;b.setAttribute('aria-label',dateName(day)+' '+day+' janvier');b.setAttribute('aria-pressed',String(day==='20'));b.innerHTML=dateName(day,true)+'<b>'+day+'</b>';$('#jours').append(b);
}
choose('[data-mode]',day=>{
 const jour=dateName(day)+' '+day+' janvier';
 const drawing=$('.tigre');
 drawing.classList.remove('remue');
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(()=>requestAnimationFrame(()=>drawing.classList.add('remue')));
 $('#now').textContent=jour.charAt(0).toUpperCase()+jour.slice(1);
 $('#planning').replaceChildren();
 for(const [h,name,desc,visit] of programme[day]){
 const li=document.createElement('li');
 li.innerHTML='<time>'+h.replace(' h ', ' h ')+'</time><div><strong>'+name+'</strong><p>'+desc+'</p></div>'+(visit?'<span class="libre">Sans réservation</span>':'<button class="primary">Demander une place</button>');
 if(!visit){const b=li.querySelector('button');b.setAttribute('aria-label','Demander une place pour '+name+' à '+h);b.onclick=()=>showMessage('Bonjour,\n\nEst-ce qu’il vous reste une place pour l’atelier « '+name+' » du '+jour+' à '+h+' ?\n\nMerci !','Aucune réservation effectuée. La date doit être confirmée par l’atelier avant tout règlement.')}
 $('#planning').append(li)
 }
});