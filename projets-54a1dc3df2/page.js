// Quatre trames d’encre abstraites. Aucun tracé ne reprend un plan de l’agence.
const motifs = (() => {
 const ns='http://www.w3.org/2000/svg';
 const ink='#1d1e1b', paper='#f6f5f2', red='#cf3e20';
 const root=$('#trame');
 let active=-1;
 const round=n=>Number(n.toFixed(2));
 const make=(name,attrs,group)=>{
  const el=document.createElementNS(ns,name);
  for(const [key,val] of Object.entries(attrs)) el.setAttribute(key,val);
  group.appendChild(el);
  return el;
 };
 const sheets=Array.from({length:4},()=>document.createElementNS(ns,'g'));
 const plane=(s,points,fill,weight=1.6)=>{
  make('polygon',{points:points.map(p=>p.map(round).join(',')).join(' '),fill,stroke:paper,'stroke-width':weight,'stroke-linejoin':'round'},sheets[s]);
 };
 for(let i=0;i<34;i++){
  const t=i/33, x=1+t*382, y=99-32*Math.sin(2*Math.PI*t);
  const a=[x,y-26],b=[x+32,y-62],c=[x+64,y-43],d=[x+62,y+26],e=[x+30,y+63],f=[x,y+40];
  plane(0,[a,b,c,[x+28,y-7]],t<.53?ink:red);
  plane(0,[a,[x+28,y-7],e,f],t<.53?red:ink);
  plane(0,[[x+28,y-7],c,d,e],t<.53?ink:red);
 }
 for(let i=0;i<23;i++){
  const t=i/22,x=2+262*t,y=180-Math.sin(t*Math.PI)*25;
  make('path',{d:'M'+round(x)+' '+round(y)+'v-63a91 91 0 0 1 182 0v63z',fill:i<12?ink:red,stroke:paper,'stroke-width':2.3},sheets[1]);
 }
 make('path',{d:'M316 180v-60a39 39 0 0 1 78 0v60Z',fill:ink},sheets[1]);
 for(let i=0;i<18;i++){
  const t=i/17,x=6+20*i,y=87+42*Math.cos(t*2*Math.PI);
  plane(2,[[x,y],[x+42,y-34],[x+79,y-12],[x+36,y+23]],i%3===0?red:ink);
  plane(2,[[x,y],[x+36,y+23],[x+36,192],[x,169]],ink);
  plane(2,[[x+36,y+23],[x+79,y-12],[x+79,157],[x+36,192]],red);
 }
 for(let j=0;j<3;j++){
  for(let i=0;i<11;i++){
   const x=42*i,y=6+j*64;
   plane(3,[[x,y+13],[x+29,y],[x+29,y+52],[x,y+64]],(j+i)%4<2?ink:red);
   plane(3,[[x+29,y],[x+30,y+52],[x+43,y+64],[x+43,y+13]],(j+i)%4<2?red:ink);
  }
 }
 return n=>{
  if(active===n) return;
  active=n;
  root.replaceChildren(sheets[n]);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches && root.animate){
   root.getAnimations().forEach(a=>a.cancel());
   root.animate([{opacity:.55,transform:'translateX(-4px)'},{opacity:1,transform:'none'}],{duration:225,easing:'ease-out'});
  }
 };
})();

const filters=all('[data-filter]'), entries=all('#index details');
$('.filters').hidden=false;
let current='tous', knownHash=location.hash;
function persist(){
 if(location.hash!==knownHash) return;
 const chosen=$('#index details[open] summary');
 const fragment=chosen?chosen.dataset.project:(current==='tous'?'':current);
 const url=new URL(location.href);
 url.hash=fragment;
 if(url.href!==location.href){
  history.replaceState(null,'',url.href);
  knownHash=location.hash;
 }
}
function display(category,opened=null){
 current=category;
 for(const btn of filters)btn.setAttribute('aria-pressed',String(btn.dataset.filter===current));
 for(const entry of entries){
  entry.hidden=current!=='tous' && current!==entry.dataset.category;
  entry.open=entry===opened && !entry.hidden;
 }
 const available=entries.filter(item=>!item.hidden);
 $('#nombre').textContent=String(available.length).padStart(2,'0');
 $('#status').textContent=available.length+' projets affichés.';
 motifs(entries.indexOf(opened || available[0]));
}
for (const btn of filters)btn.addEventListener('click',()=>{
 display(btn.dataset.filter);
 persist();
});
for(const entry of entries){
 entry.addEventListener('toggle',()=>{
  const selected=$('#index details[open]');
  motifs(entries.indexOf(selected || entries.find(item=>!item.hidden)));
  persist();
 });
 entry.addEventListener('keydown',e=>{
  if(e.key==='Escape' && entry.open){
   e.preventDefault();
   entry.open=false;
   entry.querySelector('summary').focus();
  }
 });
}
function restore(){
 knownHash=location.hash;
 const state=knownHash.slice(1);
 const selected=entries.find(item=>item.querySelector('summary').dataset.project===state);
 display(filters.some(btn=>btn.dataset.filter===state)?state:'tous',selected);
}
window.addEventListener('hashchange',restore);
restore();