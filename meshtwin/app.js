const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const stages=['decouvrir','configurer','panier','confirmation'];
let active='decouvrir',plan='offshore',qty=1,connected=false,confirmed=false;
const plans={
 basic:{name:'MeshTwin Basic',price:1500,monthly:50,unit:'kit',plural:'kits',offer:'MeshTwin Basic',items:['Kit de mesure et carte ESP32 (configuration à valider)','Comparaison des courants intérieur et extérieur','Diagnostic local des anomalies']},
 offshore:{name:'MeshTwin Offshore',price:6500,monthly:150,unit:'cage',plural:'cages',offer:'MeshTwin Offshore',items:['Concept d’unité fixe par cage marine','Courants, oxygène, température, salinité et pH','Validation sur une cage réelle avant commercialisation']},
 diagnostic:{name:'Diagnostic sur site',price:300,monthly:0,unit:'visite',plural:'visites',offer:'Diagnostic sur site',items:['Évaluation des équipements et de leur compatibilité','Comparaison des mesures et compte rendu','Visite avant décision d’achat']}
};
const currency=n=>Math.round(n).toLocaleString('fr-FR')+' DH';
function go(stage){if(stages.includes(stage)){if(location.hash==='#'+stage)show(stage);else location.hash=stage}}
function show(stage){
 if(stage==='tester')stage='configurer';if(!stages.includes(stage))stage='decouvrir';if(stage==='confirmation'&&!confirmed)stage='panier';
 active=stage;$$('[data-screen]').forEach(el=>el.hidden=el.dataset.screen!==stage);
 $$('.header [data-nav]').forEach(a=>{if(a.dataset.nav===stage||(stage==='confirmation'&&a.dataset.nav==='panier'))a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')});
 $('#progress').style.width=(stage==='confirmation'?100:(stages.indexOf(stage)+1)/3*100)+'%';
 $('#bottom-bar').hidden=!['configurer','panier'].includes(stage);
 const next=$('#next');
 if(stage==='configurer'){next.href='#panier';next.textContent='Continuer';$('#bottom-label').textContent='TOTAL INITIAL'}
 if(stage==='panier'){next.href='#panier';next.textContent='Demander un devis';$('#bottom-label').textContent='TOTAL INITIAL'}
 renderCart();window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('hashchange',()=>show(location.hash.slice(1)));
$('#back').addEventListener('click',()=>go(stages[Math.max(0,stages.indexOf(active)-1)]));
$('#next').addEventListener('click',e=>{if(active==='panier'){e.preventDefault();$('#lead-form').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'})}});
$('#restart').addEventListener('click',()=>{confirmed=false;setPlan('offshore');go('decouvrir')});
function setPlan(key){if(!plans[key])return;plan=key;qty=1;connected=false;$('#connected').checked=false;renderCart()}
$$('[data-direct]').forEach(b=>b.addEventListener('click',()=>{setPlan(b.dataset.direct);go('configurer')}));
$$('[data-plan]').forEach(b=>b.addEventListener('click',()=>{if(plan!==b.dataset.plan)setPlan(b.dataset.plan);if(matchMedia('(max-width: 760px)').matches)$('#configuration').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'})}));
$('#change-plan').addEventListener('click',()=>$('#plans').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'}));
$('#minus').addEventListener('click',()=>{qty=Math.max(1,qty-1);renderCart()});$('#plus').addEventListener('click',()=>{qty=Math.min(100,qty+1);renderCart()});$('#connected').addEventListener('change',()=>{connected=$('#connected').checked;renderCart()});
function renderCart(){
 const p=plans[plan],single=qty===1?p.unit:p.plural,initial=p.price*qty,monthly=connected?p.monthly*qty:0;
 $$('[data-plan]').forEach(b=>{const on=b.dataset.plan===plan;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))});
 $('#config-name').textContent=p.name;$('#inclusions').replaceChildren(...p.items.map(x=>{const li=document.createElement('li');li.textContent=x;return li}));
 $('#qty-setting').hidden=plan==='diagnostic';$('#sub-setting').hidden=p.monthly===0;$('#qty-label').textContent='Nombre de '+p.plural;$('#quantity').textContent=qty;
 $('#sub-price-label').textContent=p.monthly+' DH/mois/'+p.unit+' · envisagé';$('#initial-total').textContent=currency(initial);$('#monthly-total').textContent=currency(monthly);$('#yearly-total').textContent=currency(initial+monthly*12);
 $('#receipt-name').textContent=p.name;$('.receipt-symbol').innerHTML=$('[data-plan='+plan+'] .product-symbol').innerHTML;$('#receipt-detail').textContent=qty+' '+single+(monthly?' · suivi connecté':' · sans abonnement');$('#receipt-hardware-label').textContent=(plan==='diagnostic'?'Diagnostic':'Équipement')+' × '+qty;$('#receipt-hardware').textContent=currency(initial);$('#receipt-sub').textContent=currency(monthly);$('#receipt-total').textContent=currency(initial);$('#receipt-annual').textContent='Coût estimé HT la première année : '+currency(initial+monthly*12)+(plan==='diagnostic'?'':' hors autres frais d’entretien');$('#offer').value=p.offer;$('#cart-count').textContent=qty;
 if(active==='configurer'||active==='panier')$('#bottom-price').textContent=currency(initial);
 $('#finish-plan').textContent=p.name+' · '+qty+' '+single;$('#finish-total').textContent=currency(initial);$('#finish-sub').textContent=monthly?currency(monthly)+'/mois · service envisagé':'Sans abonnement';
}
renderCart();show(location.hash.slice(1)||'decouvrir');

// Progressive in-view motion; no data changes and no hidden content if JS fails.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.documentElement.classList.add('motion-ready');
  const observed = new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;e.target.classList.add('is-visible');observed.unobserve(e.target);
    for(const n of e.target.querySelectorAll('[data-value]')){const target=Number(n.dataset.value);const start=performance.now();function tick(now){const t=Math.min(1,(now-start)/700);n.textContent=String(Math.round(target*(1-Math.pow(1-t,3))));if(t<1)requestAnimationFrame(tick)}requestAnimationFrame(tick)}
  }},{threshold:.15});
  document.querySelectorAll('.reveal-on-view').forEach(el=>observed.observe(el));
}