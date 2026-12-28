const suggestions={
 bouquet:['un bouquet','Choisissez vos teintes et jouez sur la hauteur des tiges.','Le bouquet'],
 terrarium:['un terrarium','Une petite composition végétale à imaginer sous verre.','Le terrarium'],
 couronne:['une couronne','Un cercle de fleurs à suspendre ou à porter.','La couronne'],
 bijou:['un bijou floral','Une petite création à porter, en fleurs fraîches ou séchées.','Le bijou floral']
};
let pick;
choose('[data-mode]',(m,button)=>{
 pick=m;
 $('.floral').dataset.kind=m;
 $('.idea').textContent=suggestions[m][1];
 $('.composition').textContent=suggestions[m][2];
 $('.index').textContent=button.querySelector('span').textContent+' / 04';
 for(const item of all('#illustration .cutout'))item.toggleAttribute('hidden',item.id!=='fl-'+m);
});
$('#ask').onsubmit=e=>{
 e.preventDefault();
 const n=Number(val('#count')),solo=n===1,when=$('#time').selectedIndex===0?'':$('#time').selectedIndex===1?', si possible le matin':', si possible l’après-midi';
 showMessage('Bonjour,\n\n'+(solo?'J’aimerais venir en solo':'Nous aimerions venir à '+n)+' le '+formatDay(val('#day'))+when+(when?',':'')+' pour réaliser '+suggestions[pick][0]+'.\nAuriez-vous un créneau à proposer'+(solo?'':' pour notre groupe')+' ?\n\nMerci !');
};