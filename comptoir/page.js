(()=>{
 const bag=$('#cart'), open=$('#open-cart'), review=$('#cart-summary');
 const money=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}), euro=n=>money.format(n/100);
 const items=all('.dish').map(dish=>{
   const key=dish.dataset.key, line=$('#line-'+key);
   return {dish,key,line,name:dish.querySelector('h2').textContent,price:Number(dish.dataset.price),qty:0,
     steppers:[dish.querySelector('.stepper'),line.querySelector('.stepper')]};
 });
 const total=()=>items.reduce((sum,entry)=>sum+entry.price*entry.qty,0);
 const quantity=()=>items.reduce((sum,entry)=>sum+entry.qty,0);
 const label=n=>n===0?'Panier vide':n===1?'1 article':n+' articles';
 function render(){
   const size=quantity(), sum=euro(total());
   for(const item of items){
     const n=item.qty;
     item.dish.classList.toggle('chosen',n>0);
     item.line.hidden=!n;
     item.line.querySelector('.line-amount').textContent=euro(n*item.price);
     for(const stepper of item.steppers){
       stepper.querySelector('.minus').hidden=!n;
       stepper.querySelector('.plus').disabled=n>=99;
       const nb=stepper.querySelector('.nb');
       nb.textContent=n;
       nb.hidden=!n;
     }
   }
   open.disabled=!size;
   open.setAttribute('aria-label','Voir mon panier, '+label(size)+', '+sum);
   $('#cart-total').textContent=$('#order-total').textContent=sum;
   $('#cart-label').textContent=size?'Panier · '+size:label(0);
   $('#cart-empty').hidden=!!size;
   $('#order').hidden=!size;
   review.disabled=!size;
 }
 function bounce(node,cls){
   node.classList.remove(cls);
   void node.offsetWidth;
   node.classList.add(cls);
 }
 for(const item of items){
   for(const stepper of item.steppers)stepper.addEventListener('click',e=>{
     const action=e.target.closest('button');
     if(!action||action.disabled)return;
     item.qty=Math.max(0,Math.min(99,item.qty+Number(action.dataset.step)));
     render();
     const description=item.name+' × '+item.qty+'. '+label(quantity())+', '+euro(total())+'.';
     if(bag.open){
       $('#cart-live').textContent=description;
       if(!item.qty)($('#cart .line:not([hidden]) .plus')||$('#cart-return')).focus();
     }else{
       $('#announce').textContent=description;
       if(!item.qty)stepper.querySelector('.plus').focus({preventScroll:true});
       if(item.qty){bounce(item.dish,'picked');bounce(open,'added')}
     }
     if(action.disabled)stepper.querySelector('.minus').focus({preventScroll:true});
   });
 }
 open.addEventListener('click',()=>{
   if(!quantity())return;
   bag.showModal();
   bag.scrollTop=0;
 });
 bag.addEventListener('close',()=>{
   if(!quantity())$('#add-focaccia').focus();
 });
 const result=$('#result');
 $('#titre-result').textContent='Récapitulatif';
 $('#copy').hidden=true;
 $('#copy').onclick=null;
 $('#result .under').textContent='Retour au panier';
 $('#result .close').setAttribute('aria-label','Revenir au panier');
 review.addEventListener('click',()=>{
   if(!quantity())return;
   const hour=$('#times input:checked').value;
   const ticket=items.filter(x=>x.qty).map(x=>x.qty+' × '+x.name+' · '+euro(x.qty*x.price));
   const lines=['À emporter à '+hour,'',...ticket,'','Total de '+euro(total())];
   showMessage(lines.join('\n'),'Restaurant imaginaire. Cette démo Sureau ne réserve rien et ne déclenche ni commande ni paiement.');
   result.scrollTop=0;
 });
 render();
})();