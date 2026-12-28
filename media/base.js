'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const val=q=>$(q).value.trim();
const formatDay=v=>v?new Date(v+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}).replace(/^1 /,'1er '):'date à préciser';
const place=id=>' '+val(id).replace(/^Le\s+/i,'au ').replace(/^Les\s+/i,'aux ').replace(/^(?!au |aux )/i,'à ');
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'});
for(const el of all('input[type=date]'))el.min=today;
for(const el of all('[data-info]'))el.onclick=()=>$('#info').showModal();
for(const el of all('[data-close]'))el.onclick=()=>el.closest('dialog').close();
for(const d of all('dialog'))d.onclick=e=>{if(e.target===d)d.close()};
const showMessage=(body,ex='Cet aperçu ne transmet rien. Vous pouvez copier le texte.')=>{
 $('#prose').textContent=body;$('#copied').textContent='';$('#extra').textContent=ex;$('#result').showModal();
};
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('#prose').textContent);$('#copied').textContent='Texte copié. Aucun envoi.'}
 catch{let s=window.getSelection();s.removeAllRanges();s.selectAllChildren($('#prose'));$('#copied').textContent='Le texte est sélectionné. Utilisez la commande Copier.'}
};
const choose=(query,action)=>{
 const buttons=all(query);
 const pick=b=>{for(let opt of buttons)opt.setAttribute('aria-pressed',String(opt===b));action(b.dataset.mode,b)};
 for(let b of buttons)b.addEventListener('click',()=>pick(b));
 pick(buttons.find(b=>b.getAttribute('aria-pressed')==='true')||buttons[0]);
};
const listOptions=(q,opts)=>$(q).replaceChildren(...opts.map(x=>new Option(x,x)));
for(const f of all('form'))f.addEventListener('submit',e=>e.preventDefault());
const after=days=>{const d=new Date(today+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)};
for(const b of all('[data-demo]')){
 b.addEventListener('click',()=>{
  const values=all('form input,form select').map(x=>[x,x.value,x.min]);
  const demo=b.dataset.demo;
  if(demo==='hendaye'){
   $('#start').value=after(83);$('#end').min=after(84);$('#end').value=after(90);$('#group').value='4';$('#stay').selectedIndex=1;$('#city').value='Hendaye'
  }
  if(demo==='reception'){$('#day').value=after(154);$('#nb').value='72';$('#town').value='Andernos-les-Bains';$('#company').value='Exemple de société'}
  if(demo==='fleurs'){$('#day').value=after(35);$('#count').value='3';$('#time').selectedIndex=2}
  if(demo==='estimation'){$('#city').value='Le Pian-Médoc';$('#when').selectedIndex=2}
  $('form').requestSubmit();
  if($('#result').open){
   $('#extra').textContent='Exemple fictif, sans envoi. Fermez pour tester votre propre demande.';
   $('#result .under').textContent='Revenir au formulaire';
   $('#result').addEventListener('close',()=>{$('#result .under').textContent='Modifier'},{once:true})
  }
  for(const [x,v,min] of values){x.value=v;if(min!==undefined)x.min=min}
 })
}
for (const form of all('form:not([novalidate])')){
 let focusing=false;
 for (const field of [...form.elements]){
  if (!field.matches('select,input:not([type=file])')||!field.id)continue;
  const clear=()=>{
   const p=document.getElementById(field.id+'-error');
   if(p)p.hidden=true;
   field.removeAttribute('aria-invalid')
  };
  field.addEventListener('input',clear);
  field.addEventListener('change',clear);
  field.addEventListener('invalid',e=>{
   e.preventDefault();
   const v=field.validity;
   let hint='Vérifiez cette valeur.';
   if(v.valueMissing||v.patternMismatch)hint=field.type==='date'?'Choisissez une date.':field.type==='number'?'Indiquez un nombre.':field.id==='town'||field.id==='city'?'Précisez la commune.':'Renseignez ce champ.';
   else if(v.rangeUnderflow)hint=field.type==='date'?field.id==='end'?'Choisissez une date après votre arrivée.':'Choisissez une date à partir d’aujourd’hui.':'Le minimum est de '+field.min+'.';
   else if(v.rangeOverflow)hint='Le maximum est de '+field.max+'.';
   else if(v.stepMismatch)hint='Entrez un nombre entier.';
   else if(v.badInput)hint=field.type==='date'?'Complétez la date.':'Précisez un nombre.';
   let p=document.getElementById(field.id+'-error');
   if(!p){
    p=document.createElement('span');p.className='form-error';p.id=field.id+'-error';p.setAttribute('role','alert');field.after(p);
    field.setAttribute('aria-describedby',((field.getAttribute('aria-describedby')||'')+' '+p.id).trim())
   }
   field.setAttribute('aria-invalid','true');p.textContent=hint;p.hidden=false;
   if(!focusing){focusing=true;field.focus();queueMicrotask(()=>{focusing=false})}
  })
 }
}