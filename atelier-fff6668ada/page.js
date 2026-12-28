(()=>{
 const atlas={
   renover:{
     labels:['Quel lieu souhaitez-vous rénover ?','Votre priorité'],
     places:[
       ['Un lieu existant','Je souhaite rénover un lieu existant.'],
       ['Une maison','Je souhaite rénover une maison.'],
       ['Un appartement','Je souhaite rénover un appartement.'],
       ['Un local professionnel','Je souhaite rénover un local professionnel.']
     ],
     aims:[
       ['En discuter','J’aimerais savoir par où commencer.'],
       ['Repenser les pièces','J’aimerais revoir la disposition des pièces pour mieux les utiliser au quotidien.'],
       ['Faciliter les déplacements','J’aimerais faciliter les déplacements entre les pièces.'],
       ['Gagner en lumière','J’aimerais faire entrer davantage de lumière naturelle.']
     ],
     ask:'Quelles informations vous seraient utiles pour un premier échange ?'
   },
   usage:{
     labels:['De quel lieu s’agit-il ?','Quel usage envisagez-vous ?'],
     places:[
       ['Un lieu existant','Je réfléchis à une nouvelle utilisation pour un lieu existant.'],
       ['Un ancien commerce','Je réfléchis à la transformation d’un ancien commerce.'],
       ['Une maison','Je réfléchis à la transformation d’une maison.'],
       ['Un atelier','Je réfléchis à la transformation d’un atelier.']
     ],
     aims:[
       ['Explorer les possibilités','J’aimerais comprendre ce que le bâtiment permet.'],
       ['Créer un logement','J’aimerais y créer un logement.'],
       ['Accueillir du public','J’aimerais pouvoir y accueillir du public.'],
       ['Y travailler','J’aimerais en faire un lieu de travail.']
     ],
     ask:'Pourrions-nous en discuter ? Quels éléments sur le lieu vous seraient utiles ?'
   },
   question:{
     labels:['Votre question concerne…','Ce que vous souhaitez'],
     places:[
       ['La démarche de l’atelier','Je m’intéresse à votre démarche. Comment les habitudes des occupants guident-elles le dessin des espaces ?'],
       ['Le projet d’Excideuil','J’ai une question sur le projet d’Excideuil présenté en mai 2025. Comment avez-vous abordé l’autonomie des personnes âgées dans cet ancien bar de quartier ?'],
       ['Le travail avec les artisans','Je m’intéresse à la place de l’artisanat dans votre démarche. À quel moment les artisans interviennent-ils dans la conception ?']
     ],
     aims:[
       ['Une lecture','Auriez-vous une publication à me conseiller sur ce sujet ?'],
       ['Un échange','Serait-il possible d’échanger avec vous à ce sujet ?']
     ]
   }
 };
 const topic=$('#si-topic'), path=$('#si-path'), details=$('#si-fiche');
 const back=$('#si-back'), place=$('#si-place'), aim=$('#si-intent');
 const state=new Map();
 let active;
 function remember(){
   if(active)state.set(active.dataset.mode,[place.selectedIndex,aim.selectedIndex]);
 }
 function reveal(target){
   target.focus({preventScroll:true});
   const box=$('#si-contact').getBoundingClientRect();
   if(box.bottom>window.innerHeight-12 || box.top<10){
     $('#si-contact').scrollIntoView({block:box.height>window.innerHeight-36?'start':'nearest'});
   }
 }
 for(const button of all('.si-options [data-mode]')){
   button.addEventListener('click',()=>{
     active=button;
     const key=button.dataset.mode, entry=atlas[key];
     const [first,second]=state.get(key)||[0,0];
     topic.textContent=button.querySelector('span').textContent;
     $('#si-place-label').textContent=entry.labels[0];
     $('#si-intent-label').textContent=entry.labels[1];
     listOptions('#si-place',entry.places.map(row=>row[0]));
     listOptions('#si-intent',entry.aims.map(row=>row[0]));
     place.selectedIndex=first;
     aim.selectedIndex=second;
     path.hidden=true;
     back.hidden=details.hidden=false;
     reveal(topic);
   });
 }
 back.addEventListener('click',()=>{
   remember();
   topic.textContent='Premier contact';
   back.hidden=details.hidden=true;
   path.hidden=false;
   const last=active;
   active=null;
   if(last)reveal(last);
 });
 const external=$('#si-official').cloneNode(true);
 external.id='si-contact-link';
 external.firstChild.textContent='Ouvrir le formulaire de l’atelier ';
 $('#copied').after(external);
 $('#si-form').addEventListener('submit',event=>{
   event.preventDefault();
   if(!active)return;
   remember();
   const entry=atlas[active.dataset.mode];
   const lines=[entry.places[place.selectedIndex][1],entry.aims[aim.selectedIndex][1]];
   const paragraphs=entry.ask?[lines.join(' '),entry.ask]:lines;
   showMessage(['Bonjour,',...paragraphs,'Merci et bonne journée.'].join('\n\n'),
     'Copiez ce texte pour le compléter dans le formulaire de l’atelier. Rien n’a été envoyé.');
 });
})();