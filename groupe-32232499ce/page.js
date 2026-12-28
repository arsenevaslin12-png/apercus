const countInput=$('#count');
const mobileBand=matchMedia('(max-width:660px)');
const tabletBand=matchMedia('(max-width:930px)');
const nfr=new Intl.NumberFormat('fr-FR');
const eur=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:2});
const beadList=$('#beads');
const initialMessageTitle=$('#titre-result').textContent;
const initialModifier=$('#result .under').textContent;
const cafeLink=$('#contact').cloneNode(true);
cafeLink.removeAttribute('id');
cafeLink.className='visit';
cafeLink.textContent='Ouvrir le formulaire du café ↗';
$('#result .buttons').after(cafeLink);

function strand(n) {
 const small=mobileBand.matches, medium=!small&&tabletBand.matches;
 const [w,h,pad,y0,drop,cap] = small ? [414,221,22,32,151,27] : medium ? [780,260,37,44,163,36] : [1120,276,51,52,166,43];
 const cord=$('#cord');
 cord.setAttribute('viewBox','0 0 '+w+' '+h);
 const span=w-pad*2;
 const knot=small ? 10 : 16;
 $('#thread').setAttribute('d','M'+pad+' '+y0+
 'q '+(-knot)+' '+(-knot*1.6)+' '+(-knot*1.55)+' 0 q'+knot*.5+' '+knot+' '+knot*1.55+' 0'+
 'q'+span*.5+' '+drop*2+' '+span+' 0'+
 'q'+knot+' '+(-knot*1.6)+' '+knot*1.55+' 0 q'+(-knot*.5)+' '+knot+' '+(-knot*1.55)+' 0');
 // Pas constant le long de la courbe, y compris à ses deux extrémités.
 const coords=t=>[pad+t*span,y0+4*drop*t*(1-t)];
 const table=[0], samples=480;
 let prev=coords(0), distance=0;
 for(let j=1;j<=samples;j++){
  const point=coords(j/samples);
  distance+=Math.hypot(point[0]-prev[0],point[1]-prev[1]);
  table.push(distance);prev=point;
 }
 // Limite de densité du dessin seulement. La demande reprend toujours le nombre entier saisi.
 const visible=Math.min(360,n);
 const radius=visible?Math.min(cap,distance/(visible*2.08)):0;
 const frag=document.createDocumentFragment();
 let cursor=1;
 for(let i=0;i<visible;i++){
  const target=(i+.5)*distance/visible;
  while(cursor<samples && table[cursor]<target)cursor++;
  const t=(cursor-1+(target-table[cursor-1])/(table[cursor]-table[cursor-1]))/samples;
  const [x,y]=coords(t);
  const tilt=Math.atan2(4*drop*(1-2*t),span)*180/Math.PI;
  const bead=document.createElementNS('http://www.w3.org/2000/svg','use');
  bead.classList.add('bead');
  bead.setAttribute('href','#charm'+i%12);
  bead.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+') rotate('+tilt.toFixed(2)+') scale('+(radius/40).toFixed(4)+')');
  frag.append(bead);
 }
 beadList.replaceChildren(frag);
 $('#legend').textContent=n>visible ? 'Le dessin est simplifié pour ce groupe.' : 'Une perle par personne.';
}
function readCount(){
 const v=countInput.valueAsNumber;
 return Number.isSafeInteger(v) && v>0 ? v : 0;
}
function clearProblem(id) {
 const field=$(id), problem=$(id+'-error');
 problem.hidden=true;
 problem.textContent='';
 field.removeAttribute('aria-invalid');
 field.removeAttribute('aria-describedby');
}
function reportProblem(id,message,focus=true){
 const field=$(id),problem=$(id+'-error');
 field.setAttribute('aria-invalid','true');
 field.setAttribute('aria-describedby',problem.id);
 problem.hidden=false;
 problem.textContent=message;
 if(focus)field.focus();
}
function updateGuests(){
 const n=readCount();
 countInput.dataset.digits=String(n).length<3?'short':String(n).length===3?'medium':'long';
 $('#minus').disabled=n<=1;
 $('#personnes').textContent=n===1?'personne':'personnes';
 const online=n>=1 && n<=8;
 $('#small').hidden=!online;
 $('#large').hidden=online;
 for(const f of all('#large input,#large select,#large button'))f.disabled=online;
 $('#total').textContent=n?nfr.format(n)+(n===1?' personne.':' personnes.')+(online?' Réservation sur le site du café.':' Prépare un message pour le café.'):'';
 clearProblem('#count');
 if(!n&&val('#count'))reportProblem('#count','Choisis un nombre entier de personnes à partir de 1.',false);
 strand(n);
}
function offsetGuests(offset){
 const n=readCount();
 countInput.value=String(Math.max(1,n+offset));
 updateGuests();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches && beadList.animate){
  beadList.getAnimations().forEach(a=>a.cancel());
  beadList.animate([{transform:'translateY(-3px)'},{transform:'translateY(2px)'},{transform:'none'}],{duration:270,easing:'ease-out'});
 }
}
$('#minus').onclick=()=>offsetGuests(-1);
$('#plus').onclick=()=>offsetGuests(1);
countInput.addEventListener('input',updateGuests);
countInput.addEventListener('blur',()=>{if(!readCount())reportProblem('#count','Indique le nombre de personnes dans ton groupe.',false)});
for(const id of ['#day','#budget'])$(id).addEventListener('input',()=>clearProblem(id));
for(const mq of [mobileBand,tabletBand])mq.addEventListener('change',()=>strand(readCount()));
updateGuests();
const occasions={
 amis:'une sortie entre amis',
 anniversaire:'un anniversaire',
 equipe:'une sortie d’équipe',
 famille:'une sortie en famille',
 evjf:'un enterrement de vie de jeune fille',
 autre:'une sortie de groupe'
};
function compose(n,occasion,day,budget,preview=false){
 const when=day?' le '+formatDay(day):'';
 const request=day?'Est-ce que vous avez un créneau pour nous ce jour-là ?':'On n’a pas encore fixé la date. Quels créneaux pourriez-vous nous proposer ?';
 const cost=budget?' On prévoit un budget de '+eur.format(budget)+' par personne.':'';
 $('#titre-result').textContent=preview?'Exemple à 12':'Ton message';
 $('#result .under').textContent=preview?'Revenir au groupe':'Modifier';
 const letter='Bonjour,\n\nOn aimerait venir au café'+when+' pour '+occasions[occasion]+'. On serait '+nfr.format(n)+' personnes.'+cost+'\n'+request+'\n\nMerci !';
 showMessage(letter,(preview?'Exemple fictif, sans réservation. ':'Rien n’est envoyé. ')+'Sur le formulaire du café, choisis « Une réservation de groupe » et colle le texte.');
 $('#result').addEventListener('close',()=>{
  $('#titre-result').textContent=initialMessageTitle;
  $('#result .under').textContent=initialModifier;
 },{once:true});
}
$('#twelve').onclick=()=>{
 compose(12,'anniversaire','',null,true);
};
$('#groupe').onsubmit=e=>{
 e.preventDefault();
 const n=readCount();
 if(!n)return reportProblem('#count','Choisis un nombre entier de personnes à partir de 1.');
 if(n<=8){$('#reserve').focus();return}
 if(!$('#day').validity.valid)return reportProblem('#day','Choisis une date à partir d’aujourd’hui.');
 if(!$('#budget').validity.valid)return reportProblem('#budget','Saisis un montant positif avec deux décimales au maximum ou laisse ce champ vide.');
 compose(n,val('#occasion'),val('#day'),$('#budget').valueAsNumber);
};