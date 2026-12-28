const explications={
camera:'Le soufflet permet de faire la mise au point. Pour reconnaître un ancien appareil, regardez la gravure autour de l’objectif et la plaque fixée sur le châssis.',
lampe:'Le réservoir, le bec et la cheminée en verre se démontent souvent. Une marque sous le pied ou sur la molette de la mèche peut aider à retrouver le fabricant.',
fauteuil:'La courbe des accoudoirs et la forme des pieds aident à reconnaître un style. L’assemblage du bois sous le siège en raconte parfois plus que le tissu.'};
const entries=all('[data-show]');
let page=0;
function swap(i){
 page=(i+entries.length)%entries.length;
 const pick=entries[page],id=pick.dataset.show;
 for(const b of entries)b.setAttribute('aria-pressed',String(b===pick));
 for(const item of all('[data-piece]'))item.hidden=item.dataset.piece!==id;
 $('#plate-id').textContent='Planche '+pick.querySelector('small').textContent;
 $('#nom').textContent=pick.querySelector('b').textContent;
 $('#piece-n').textContent=$('#plate-id').textContent;
 $('#titre-detail').textContent=$('#nom').textContent;
 $('#description').textContent=explications[id];
}
entries.forEach((b,i)=>b.onclick=()=>{swap(i);$('#detail').showModal()});
$('#prev').onclick=()=>swap(page-1);$('#next').onclick=()=>swap(page+1);
$('#ouvrir').onclick=()=>$('#detail').showModal();
$('.controls').onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();swap(page+(e.key==='ArrowRight'?1:-1))}};
swap(0);
$('#renseignement').onclick=()=>{$('#detail').close();showMessage('Bonjour,\n\nLa pièce « '+$('#titre-detail').textContent+' » a attiré mon attention. Pourriez-vous me préciser ses dimensions, son état et son prix ?\n\nMerci !','Exemple de demande pour une pièce fictive. Aucun envoi.')};
let url='';
const clearPic=msg=>{
 if(url)URL.revokeObjectURL(url);url='';$('#file').value='';$('#pic').removeAttribute('src');$('.picture').hidden=true;$('#fileinfo').textContent=msg;
};
$('#file').onchange=()=>{
 const f=$('#file').files[0];
 if(!f)return clearPic('Aucune photo choisie.');
 if(!['image/jpeg','image/webp','image/png'].includes(f.type)||f.size>10000000)return clearPic('Choisissez une image JPEG, PNG ou WebP de moins de 10 Mo.');
 if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);$('#pic').onerror=()=>clearPic('Image illisible. Essayez une autre photo.');$('#pic').src=url;$('.picture').hidden=false;$('#fileinfo').textContent='La photo reste sur cet appareil.';
};
$('#remove').onclick=()=>clearPic('Photo retirée.');
$('#offre').onsubmit=e=>{
 e.preventDefault();const detail=val('#detail-objet');
 showMessage('Bonjour,\n\nJe souhaite vous présenter '+val('#type').toLowerCase()+'.'+(detail?'\n'+detail:'')+'\nEst-ce une pièce qui pourrait vous intéresser ?\n\nMerci !',url?'Le texte se copie seul. La photo reste sur votre appareil, vous pourrez la joindre à votre message.':'Aucun envoi. Pensez à joindre une photo à votre message.');
};