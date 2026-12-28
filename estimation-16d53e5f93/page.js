// Croquis en perspective parallèle. Les coordonnées appartiennent au dessin,
// elles ne représentent ni la surface ni le prix d’un bien proposé à la vente.
const chart = (() => {
 const milk='#f3f6ef', blue='#133b83', ink='#0e2d64', sky='#9ab9ea', lime='#d3ee83';
 const lines='url(#screen)', soil='url(#soil)', shade='url(#shade)', hatch='url(#hatch)';
 const svg=$('#drawing'), ns='http://www.w3.org/2000/svg';
 let origin, fragment;
 function node(tag, attrs) {
  const item=document.createElementNS(ns,tag);
  for (const [k,v] of Object.entries(attrs)) item.setAttribute(k,v);
  fragment.append(item);
 }
 const flat=([x,y,z=0])=>[330+.92*(x-y),origin+.435*(x+y)-z];
 const points=list=>list.map(x=>flat(x).map(k=>k.toFixed(2)).join(',')).join(' ');
 function shape(coords,fill=blue,stroke=milk,width=1.3,extra={}) {
  node('polygon',{points:points(coords),fill,stroke,'stroke-width':width,'stroke-linejoin':'round',...extra});
 }
 function line(start,end,color=milk,width=1.2,dash='') {
  node('polyline',{points:points([start,end]),stroke:color,fill:'none','stroke-width':width,'stroke-dasharray':dash||'none'});
 }
 const slab=(x,y,w,d,z=0,fill=ink,stroke=milk,width=1.2,attrs)=>shape([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],fill,stroke,width,attrs);
 function wall(x,y,z,w,h,side=false,fill=milk,stroke=ink,width=1.3) {
  const a=side?x:x+w,b=side?y+w:y;
  shape([[x,y,z],[a,b,z],[a,b,z+h],[x,y,z+h]],fill,stroke,width);
 }
 function box(x,y,z,w,d,h,front=milk,side=blue,top=sky,edge=blue) {
  wall(x+w,y,z,d,h,true,side,milk);
  wall(x,y+d,z,w,h,false,front,edge);
  slab(x,y,w,d,z+h,top,edge,1.3);
 }
 function cross(x,y,z=0,r=4,c=sky,w=1) {
  line([x-r,y,z],[x+r,y,z],c,w);
  line([x,y-r,z],[x,y+r,z],c,w);
 }
 function surrounds(w,d) {
  // Traits de rappel et repères d’un plan de masse.
  for(const sign of [-1,1]){
   line([-w-43,d*sign],[w+52,d*sign],sky,.9,'8 5 2 5');
   line([w*sign,-d-47],[w*sign,d+43],sky,.9,'8 5 2 5');
   for(const sy of [-1,1]) cross(w*sign,d*sy,0,9,milk);
  }
  for(const [a,b] of [[[-w,d+27],[w,d+27]],[[w+31,-d],[w+31,d]]]){
   line(a,b,sky,.85);
   for(const p of [a,b]){
    const [x,y]=flat(p);
    node('path',{d:'M'+(x-3.5)+' '+(y+5)+'l7-10',stroke:milk,'stroke-width':1.3});
   }
  }
  for(const x of [-w,w]){
   line([x,d+40],[x,d-15],sky,.85);
   for(const y of [-d,d])line([x,y],[x,y,138],sky,.85,'4 7');
  }
  slab(-w,-d,w*2,d*2,0,soil,sky,1);
 }
 function tree(x,y,h,r,seed=1) {
  const [cx,cy]=flat([x,y,h-r]);
  const top=(cx,cy,r,dir)=>{
   let pts=[];
   for(let j=0;j<=42;j++){
    const a=2*Math.PI*j/42;
    const k=1+.088*Math.sin(seed+a*8)+.052*Math.cos(a*15+seed*3);
    pts.push([cx+r*k*Math.cos(a),cy+r*k*Math.sin(a)*1.12].map(i=>i.toFixed(1)).join(','));
   }
   node('polygon',{points:pts.join(' '),fill:dir,stroke:milk,'stroke-width':1.1});
  };
  slab(x-r*.95,y-r*.27,r*1.35,r*.5,0,ink,'none');
  line([x,y,0],[x,y,h],milk,2.2);
  top(cx,cy,r,blue);
  top(cx,cy,r,lines);
  const a=[cx,cy+r*.98],b=[cx,cy-r*.62];
  node('path',{d:'M'+a.join(' ')+'L'+b.join(' ')+'M'+cx+' '+(cy+r*.56)+'l'+(-r*.64)+' '+(-r*.86)+'M'+cx+' '+(cy+r*.38)+'l'+(r*.59)+' '+(-r*.71),stroke:milk,fill:'none','stroke-width':1.3});
 }
 function glass(x,y,z,w,h,right=false,lit=false) {
  const dark=right?milk:blue;
  const light=lit?lime:(right?ink:blue);
  wall(x,y,z,w,h,right,light,dark,1.65);
  const coords=(u,v)=>[x+(right?0:u),y+(right?u:0),z+v];
  const split=w>42?3:2;
  for(let i=1;i<split;i++)line(coords(i*w/split,0),coords(i*w/split,h),lit?blue:milk,1.2);
  line(coords(0,h*.81),coords(w,h*.81),lit?blue:milk,.85);
  line(coords(0,1.5),coords(w,1.5),lit?blue:milk,1.3);
  line(coords(w*.09,h*.42),coords(w*.22,h*.61),lit?blue:sky,.8);
  line(coords(w*.12,h*.31),coords(w*.30,h*.58),lit?blue:sky,.8);
 }
 function house(){
  surrounds(170,123);
  tree(-137,-82,139,36,3);
  tree(-155,-34,105,24,7);
  tree(112,-103,133,33,3);
  tree(156,-51,86,20,2);
  shape([[-153,-80],[64,-105],[139,-19],[156,88],[-42,92],[-153,87]],ink,'none');
  slab(-92,67,180,51,0,blue,sky);
  for(let k=0;k<23;k++)line([-92+k*8,67],[-92+k*8,118],sky,.72);
  for(let k=0;k<6;k++)slab(96,-21+k*20,35,13,0,lines,sky,.9);
  // Façades, soubassement et pignon.
  box(-114,-74,1,206,144,6,blue,ink,sky,milk);
  box(-111,-71,7,200,138,84);
  const gable=[[89,-71,90],[89,-2,149],[89,67,90]];
  shape(gable,blue,milk);
  shape([[89,-71,7],[89,-71,91],[89,-2,149],[89,67,91],[89,67,7]],lines,milk,1.35);
  glass(89,-55,19,31,43,true);
  glass(89,9,7,37,59,true,true);
  glass(89,-17,93,30,23,true);
  wall(-111,67,7,200,16,false,shade,'none');
  glass(-94,67,29,39,39);
  glass(-43,67,29,28,39);
  glass(9,67,8,59,61,false,true);
  wall(-111,67,84,200,8,false,shade,ink,.65);
  // Deux pans, rives, lignes de zinc et cheminée.
  shape([[-122,-2,157],[100,-2,157],[100,-79,91],[100,-79,87],[-122,-2,153]],sky,milk);
  const near=[[-122,-2,157],[100,-2,157],[100,76,91],[-122,76,91]];
  shape(near,blue,milk,2);
  for(let i=-118;i<=98;i+=7.4)line([i,-2,157],[i,76,91],sky,.85);
  for(let i=0;i<8;i++)line([-122,-2+9.75*i,157-i*8.25],[100,-2+9.75*i,157-i*8.25],milk,.65);
  wall(-122,76,86,222,5,false,ink,milk,1.2);
  line([100,76,89],[100,-2,155],milk,2);
  line([100,-79,89],[100,-2,155],milk,1.7);
  box(-92,7,132,19,15,37,milk,ink,sky);
  box(-94,5,169,23,19,4,blue,ink,milk,milk);
  slab(-90,8,15,13,173,ink,blue,.9);
  // Auvent et chevrons.
  for(let x of [-2,75])line([x,109,0],[x,109,77],milk,2.7);
  wall(-5,111,72,83,4,false,milk,blue,.85);
  for(let i=0;i<8;i++){
   const x=-5+i*11.8;
   line([x,67,77],[x,111,77],blue,3.8);
   line([x,67,77],[x,111,77],milk,2.2);
  }
  line([-7,112,77],[80,112,77],milk,2.1);
  slab(-161,44,33,61,0,hatch,lime,1);
  tree(-131,84,86,24,6);
  tree(140,67,65,16,5);
  line([170,-123],[170,-123,135],sky,.85,'4 6');
  cross(170,-123,135,6);
 }
 function apartment() {
  surrounds(147,116);
  tree(-120,-54,130,34,2);
  tree(101,-76,140,26,4);
  slab(-133,-71,253,149,0,ink,'none');
  slab(-116,56,215,32,1,lines,sky);
  for(let i=0;i<3;i++)slab(-25+i*2,93+i*9,54-i*4,7,1,milk,blue);
  box(-101,-61,2,200,125,4,sky,ink,blue,milk);
  for(let level=0;level<4;level++){
   const z=7+level*52, hot=level===2;
   box(-96,-56,z,190,115,49,hot?lime:milk,hot?'#2d66a2':blue,milk);
   wall(94,-56,z,115,49,true,lines,milk);
   for(let j=0;j<3;j++)glass(94,-49+j*36,z+7,24,31,true,hot);
   for(let j=0;j<4;j++)glass(-85+j*46,59,z+5,31,34,false,false);
   if(level===0)glass(-19,59,z+1,36,41);
   for(let left of [-94,17]){
    box(left,59,z-2,75,18,3,sky,blue,hot?lime:sky,milk);
    const rail=hot?lime:milk;
    for(let k=0;k<=15;k++)line([left+k*5,77,z+1],[left+k*5,77,z+17],rail,1);
    line([left,77,z+17],[left+75,77,z+17],rail,1.6);
    line([left+75,59,z+17],[left+75,77,z+17],rail,1.6);
    line([left,59,z+17],[left,77,z+17],rail,1.6);
   }
   box(-100,-59,z+49,198,122,3,blue,ink,sky,milk);
  }
  slab(-95,-54,187,111,216,lines,blue);
  box(-49,-39,216,72,42,19,milk,blue,sky);
  for(let i=0;i<3;i++)box(41,-36+i*25,216,24,17,9,blue,ink,milk,milk);
  tree(-98,84,87,20,1);
  tree(123,86,95,24,7);
  line([99,-45,129],[161,-45,129],lime,1.5);
  const [x,y]=flat([161,-45,129]);
  node('path',{d:'M'+x+' '+y+'h62',stroke:lime,'stroke-width':1.4});
  node('circle',{cx:x+62,cy:y,r:3.5,fill:lime});
 }
 function land(){
  surrounds(171,133);
  for(let i=0;i<6;i++)line([-187,126+i*8],[181,126+i*8],sky,.95,i===3?'19 11':'');
  shape([[-166,-116],[116,-119],[155,-56],[122,108],[-95,108],[-166,-18]],blue,sky);
  const lot=[[-123,-79],[116,-104],[145,-20],[93,92],[-110,92]];
  shape(lot,hatch,lime,2.2);
  for(let p of lot) {
   const [cx,cy]=flat(p);
   node('circle',{cx,cy,r:5.5,stroke:lime,fill:blue,'stroke-width':1.8});
   line(p,[...p,48],lime,1.5);
   cross(...p,48,7,lime);
  }
  for(let x=-126;x<91;x+=39)tree(x,-108,90+9*(x%4),22+(x%5),x%9);
  for(let i=0;i<3;i++)tree(-144,-31+i*38,74+i*17,18+i*4,i+1);
  for(let i=0;i<3;i++)tree(139,37+i*36,87+i*12,24-i*2,i+3);
  const [cx,cy]=flat([0,5,0]);
  node('ellipse',{cx,cy,rx:38,ry:19,fill:blue,stroke:lime,'stroke-width':2});
  node('path',{d:'M'+cx+' '+(cy-7)+' c-52-54 -30-80 0-80 c30 0 52 26 0 80Z',fill:lime,stroke:ink,'stroke-width':2});
  node('circle',{cx,cy:cy-57,r:12,fill:blue});
 }
 function other(){
  surrounds(151,115);
  tree(-130,-76,132,29,4);
  tree(112,-88,129,28,3);
  slab(-125,-76,250,156,0,ink,'none');
  for(let i=0;i<7;i++)slab(114,-25+i*20,20,12,0,lines,sky);
  // Volumes ouverts, sans supposer de destination pour le bien.
  box(-102,-63,3,202,128,56,milk,blue,sky);
  wall(100,-63,3,128,56,true,lines,milk);
  glass(100,-47,12,87,37,true);
  for(let x=-89;x<87;x+=45)glass(x,65,8,32,36);
  box(-107,-67,59,212,137,6,blue,ink,milk,milk);
  slab(-102,-60,203,125,65,shade,ink);
  for(const [x,y] of [[-102,-62],[101,-62],[101,65],[-102,65]])line([x,y,65],[x,y,188],milk,1.3,'4 5');
  box(-103,-64,108,205,127,4,blue,ink,lime,milk);
  wall(-103,-64,112,205,46,false,blue,milk);
  wall(-103,-64,112,127,46,true,blue,milk);
  wall(-15,-64,112,70,37,true,lines,milk);
  wall(-13,6,112,62,37,false,milk,blue);
  wall(102,-64,112,127,12,true,blue,milk);
  wall(-103,63,112,205,12,false,blue,milk);
  box(-105,-65,188,209,130,4,blue,ink,sky,milk);
  slab(-99,-60,197,120,193,shade,blue);
  tree(-117,68,80,20,3);
  tree(126,91,99,26,4);
 }
 const drawings={Maison:house,Appartement:apartment,Terrain:land,'Autre bien':other};
 return kind=>{
  fragment=document.createDocumentFragment();
  origin={Maison:279,Appartement:320,Terrain:271,'Autre bien':309}[kind];
  drawings[kind]();
  svg.replaceChildren(fragment);
  $('#type-title').textContent=kind;
  $('#num').textContent='0'+(Object.keys(drawings).indexOf(kind)+1);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && svg.animate) {
   svg.getAnimations().forEach(a=>a.cancel());
   svg.animate([{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0px)'}],{duration:240,easing:'ease-out'});
  }
 };
})();

let bien;
choose('[data-mode]',m=>{
 if(m!==bien) chart(m);
 bien=m;
});
const city=$('#city');
function clearError(){
 city.removeAttribute('aria-invalid');
 city.removeAttribute('aria-describedby');
 $('#city-error').hidden=true;
}
city.oninput=clearError;
$('#ask').onsubmit=e=>{
 e.preventDefault();
 clearError();
 if (!val('#city')) {
  $('#city-error').hidden=false;
  city.setAttribute('aria-invalid','true');
  city.setAttribute('aria-describedby','city-error');
  city.focus();
  return;
 }
 const kind={Maison:'une maison',Appartement:'un appartement',Terrain:'un terrain','Autre bien':'un bien'}[bien];
 const time=$('#when').selectedIndex===3?'':', de préférence '+val('#when').toLowerCase();
 showMessage('Bonjour,\n\nJ’envisage de vendre '+kind+place('#city')+'. J’aimerais savoir comment se déroule une estimation avec votre agence.\nSeriez-vous disponible pour en parler'+time+' ?\n\nMerci !','Aucun envoi. Vous pourrez communiquer vos coordonnées directement à l’agence.');
};