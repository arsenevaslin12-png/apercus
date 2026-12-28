(()=>{
 const form=$('#galette-form'), weight=$('#galette-weight'), hint=$('#galette-error');
 const buttons=all('.flavour'), less=$('#galette-less'), more=$('#galette-more');
 const currency=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
 const amount=grams=>currency.format(Math.floor((grams*Number(active.dataset.tariff)+5)/10)/100);
 const kilos=g=>(g/1000).toFixed(3).replace(/\.?0+$/,'').replace('.',',');
 const asText=g=>kilos(g)+' kg';
 const precise=g=>Number.isSafeInteger(g*29+5);
 let active=buttons.find(btn=>btn.getAttribute('aria-pressed')==='true');
 function read(){
   const value=weight.value.trim().toLowerCase();
   if(!value)return {error:'Indiquez le poids souhaité, par exemple 1,2 kg.'};
   const parts=value.match(/^(\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d*)(?:[,.](\d+))?\s*(kg|g)?$/);
   if(!parts||(!parts[1]&&!parts[2]))return {error:'Utilisez un nombre positif, par exemple 1,2 kg.'};
   const unit=parts[3]||'kg', decimals=(parts[2]||'').replace(/0+$/,'');
   const scale=unit==='g'?0:3;
   if(decimals.length>scale)return {error:'Indiquez le poids au gramme près, par exemple 1,250 kg.'};
   const grams=Number((parts[1]||'0').replace(/\s/g,'')+decimals.padEnd(scale,'0'));
   if(!precise(grams))return {error:'Ce nombre est trop grand pour un calcul précis. Vérifiez le poids.'};
   if(!grams)return {error:'Le poids souhaité doit être supérieur à zéro.'};
   return {grams};
 }
 function render(){
   const {grams,error}=read();
   const n=weight.value.length;
   weight.style.setProperty('--input-size',Math.max(2.4,Math.min(n+.1-(/[.,]/.test(weight.value)?.43:0),10))+'ch');
   $('#weight-unit').hidden=/g\s*$/i.test(weight.value);
   if(error)weight.setAttribute('aria-invalid','true');
   else weight.removeAttribute('aria-invalid');
   if(hint.textContent!==(error||''))hint.textContent=error||'';
   less.disabled=!grams||grams<=100;
   more.disabled=!grams||!precise(grams+100);
   $('#galette-kilos').textContent=grams?asText(grams):'—';
   $('#galette-price').textContent=active.dataset.tariff+' €/kg';
   const sum=grams?amount(grams):'—';
   $('#galette-total').textContent=sum;
   $('#galette-total').dataset.length=sum.length>10?'long':'short';
   return grams;
 }
 function updateWeight(grams){
   weight.value=kilos(grams);
   render();
 }
 for(const button of buttons)button.addEventListener('click',()=>{
   active=button;
   for(const choice of buttons)choice.setAttribute('aria-pressed',String(choice===active));
   $('#galette').dataset.filling=active.dataset.taste;
   render();
 });
 function step(delta){
   const {grams}=read();
   if(grams&&grams+delta>0&&precise(grams+delta))updateWeight(grams+delta);
 }
 less.addEventListener('click',()=>step(-100));
 more.addEventListener('click',()=>step(100));
 $('.quantity').addEventListener('click',e=>{
   if(e.target!==weight){weight.focus();weight.select();}
 });
 weight.addEventListener('input',render);
 weight.addEventListener('blur',()=>{
   const grams=read().grams;
   if(grams)updateWeight(grams);
 });
 weight.addEventListener('keydown',e=>{
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     e.preventDefault();
     step(e.key==='ArrowDown'?-100:100);
   }
 });
 form.addEventListener('submit',e=>{
   e.preventDefault();
   const grams=render();
   if(!grams){weight.focus();return;}
   showMessage([
     'Bonjour,','',
     'Je souhaiterais une galette des Rois salée au '+active.dataset.taste+' d’environ '+asText(grams)+'.',
     'Au tarif de '+active.dataset.tariff+' €/kg, cela ferait '+amount(grams)+' à titre indicatif.','',
     'Pourriez-vous me confirmer la disponibilité, le poids et le prix final ?','',
     'Merci !'
   ].join('\n'),'Vous pouvez copier ce texte et le transmettre à JAMM Traiteur. Rien n’a été envoyé.');
 });
 render();
})();