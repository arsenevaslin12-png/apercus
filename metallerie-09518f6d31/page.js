const types={
 escalier:['un escalier','hauteur de 2,7 m'],
 'garde-corps':['un garde-corps','longueur de 4 m'],
 verriere:['une verrière','2 m sur 1,4 m'],
 portail:['un portail','largeur de 3,5 m'],
 pergola:['une pergola','4 m sur 3 m'],
 porte:['une porte','90 cm sur 2,1 m'],
 mobilier:['du mobilier en métal','1,6 m sur 80 cm'],
 'sur-mesure':['un ouvrage sur mesure','1 m sur 60 cm']
};
const ouvrages=all('.picker [data-mode]');
let actif;
const mesures=new Map();
choose('.picker [data-mode]',(mode,btn)=>{
 if(actif!==undefined)mesures.set(actif,val('#dimensions'));
 actif=mode;
 $('#dimensions').value=mesures.get(actif)||'';
 $('#dimensions').placeholder='Ex. '+types[actif][1]+'…';
 $('#ouvrage').textContent=btn.textContent.trim();
 $('#metal-no').textContent=String(ouvrages.indexOf(btn)+1).padStart(2,'0');
 for(const item of all('#ouvrage-art .drawing'))item.toggleAttribute('hidden',item.id!=='drawing-'+actif);
});
const pas=n=>{
 const index=ouvrages.findIndex(btn=>btn.dataset.mode===actif);
 const btn=ouvrages[(index+n+ouvrages.length)%ouvrages.length];
 btn.click();
};
$('#metal-prev').addEventListener('click',()=>pas(-1));
$('#metal-next').addEventListener('click',()=>pas(1));
$('.picker').addEventListener('keydown',e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 e.preventDefault();
 const index=ouvrages.indexOf(e.target);
 if(index<0)return;
 const step=e.key==='ArrowRight'?1:-1;
 const btn=ouvrages[(index+step+ouvrages.length)%ouvrages.length];
 btn.click();btn.focus();
});
function recap(lieu,taille,exemple=false){
 const suite=taille?'\nJe prévois environ '+taille.replace(/^(hauteur|longueur|largeur) de (.+)$/i,'$2 de $1').replace(/[.]$/,'')+', à confirmer.':'\nJe n’ai pas encore les dimensions.';
 const message='Bonjour,\n\nJe souhaiterais un devis pour '+types[actif][0]+lieu+'.'+suite+'\n\nDe quelles informations auriez-vous besoin pour étudier mon projet ?\n\nMerci beaucoup.';
 showMessage(message,exemple?'Exemple fictif, sans envoi. Vos champs restent inchangés.':'Aucun envoi. Vous pouvez copier ce message, puis retrouver les coordonnées du métallier sur son site.');
 if(exemple){
  $('#result .under').textContent='Revenir au formulaire';
  $('#result').addEventListener('close',()=>{$('#result .under').textContent='Modifier'},{once:true});
 }
}
$('#metal-test').addEventListener('click',()=>recap(' à Dole',types[actif][1],true));
$('#metal-form').addEventListener('submit',e=>{
 e.preventDefault();
 recap(place('#town'),val('#dimensions'));
});