{
// chi arriva da un vecchio link con index.html vede l'indirizzo pulito
if(/\/index\.html$/.test(location.pathname))history.replaceState(history.state,'',location.pathname.slice(0,-10)+location.search+location.hash);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],vivo=document.documentElement.classList.contains('vivo');
const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),dolce=x=>x*x*(3-2*x),oggi=(d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)(new Date());
$$('[data-fino]').forEach(x=>{if(oggi>x.dataset.fino)x.remove()});
$$('[data-conta]').forEach(x=>{const g=Math.round((Date.parse(x.dataset.conta)-Date.parse(oggi))/864e5);x.textContent=g>1?`Mancano ${g} giorni`:g===1?'Scade domani':'Scade oggi'});

// schermata iniziale, da apertura.js
let ap=null;{const s=$('.apertura');if(s){ap={el:s,passo:Aperture.rosa(s)};if(!vivo)requestAnimationFrame(()=>ap.passo(0,{M:{x:0,y:0},fermo:true,p:0,vel:0,statica:true}))}}

// menu e testata
const m=$('.apri'),nav=$('#menu'),testa=$('.testata');
const menu=a=>{nav.classList.toggle('aperto',a);m.setAttribute('aria-expanded',a);m.textContent=a?'Chiudi':'Menu';document.body.style.overflow=a?'hidden':''};
m.onclick=()=>menu(!nav.classList.contains('aperto'));nav.onclick=()=>menu(false);addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
let ultimo=scrollY;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-ultimo)>6){testa.classList.toggle('via',y>ultimo&&y>200&&!nav.classList.contains('aperto'));ultimo=y}},{passive:true});
testa.addEventListener('focusin',()=>testa.classList.remove('via'));

// la testata prende il colore della sezione che ha sotto
{const pezzi=$$('.albero-pag>section,.casa main>:not(.albero-pag,.lettura)');if(pezzi.length){const chiaro=c=>{const[a,b,d]=c.startsWith('#')?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):c.match(/[\d.]+/g).map(Number);return a*.3+b*.59+d*.11>140};
  const veste=()=>{const s=pezzi.find(x=>{const b=x.getBoundingClientRect();return b.height&&b.top<=40&&b.bottom>40});if(!s)return;const ta=s.dataset.tinta?.split(',')[0],f=ta||getComputedStyle(s).backgroundColor;testa.style.background=ta?'none':f;document.body.classList.toggle('chiara',chiaro(f))};
  addEventListener('scroll',veste,{passive:true});addEventListener('resize',veste);if(ap)new MutationObserver(veste).observe(ap.el,{attributes:true,attributeFilter:['data-tinta']});veste()}}

// elenco delle battaglie: il titolo acceso porta con sé la sua immagine
const voce=$$('.lista a'),quadri=$$('.quadro a');let accesa=-1;
const accendi=n=>{if(n===accesa||!voce[n])return;accesa=n;voce.forEach((x,i)=>x.classList.toggle('su',i===n));quadri.forEach((x,i)=>{x.classList.toggle('prima',x.classList.contains('su')&&i!==n);x.classList.toggle('su',i===n)})};
voce.forEach((x,i)=>{x.onpointerenter=e=>{if(e.pointerType==='mouse')accendi(i)};x.onfocus=()=>accendi(i)});accendi(0);
const fai=$$('.fare li');
{const guarda=()=>{const H=innerHeight;if(fai.length){let m=1e9,k=0;fai.forEach((x,i)=>{const b=x.getBoundingClientRect(),d=Math.abs(b.top+b.height/2-H*.5);if(d<m){m=d;k=i}});fai.forEach((x,i)=>x.classList.toggle('su',i===k))}
  if(voce.length&&matchMedia('(hover:none),(max-width:860px)').matches){let m=1e9,k=0;voce.forEach((x,i)=>{const b=x.getBoundingClientRect(),d=Math.abs(b.top+b.height/2-H*.72);if(d<m){m=d;k=i}});accendi(k)}};
 if(fai.length||voce.length){addEventListener('scroll',guarda,{passive:true});guarda()}}

// larghezza che riempie: si misura il testo a 50 e a 150, in mezzo è lineare
const pieno=(el,largo)=>{const v=el.style.fontVariationSettings,tr=el.style.transition;el.style.transition='none';const w=n=>{el.style.fontVariationSettings=`"wdth" ${n}`;return el.getBoundingClientRect().width};const a=w(50),b=w(150);el.style.fontVariationSettings=v;el.offsetWidth;el.style.transition=tr;return lim(50+(largo-a)/(b-a)*100,50,150)};
const voci=$$('.contatti a'),tit=$('.titolone h1');
function misura(){
  voci.forEach(r=>{const t=$('.t',r);r.max=Math.min(118,pieno(t,r.clientWidth-4))});
  if(tit&&!tit.dataset.no)tit.style.fontVariationSettings=`"wdth" ${Math.min(96,pieno(tit,tit.parentElement.clientWidth-parseFloat(getComputedStyle(tit.parentElement).paddingLeft)*2-4))}`;
}
document.fonts.load('900 60px Titoli').then(()=>{misura();addEventListener('resize',misura)});
voci.forEach(r=>{const t=$('.t',r),su=()=>t.style.fontVariationSettings=`"wdth" ${r.max}`,giu=()=>t.style.fontVariationSettings='';r.onpointerenter=r.onfocus=su;r.onpointerleave=r.onblur=giu});

if(vivo){
  const mouse={x:innerWidth/2,y:innerHeight/2,vx:0,vy:0,t:-1e4};
  addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.t=performance.now()},{passive:true});addEventListener('pointerdown',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.t=performance.now()},{passive:true});
  const visti=new Set(),io=new IntersectionObserver(v=>v.forEach(e=>e.isIntersecting?visti.add(e.target):visti.delete(e.target)),{rootMargin:'15%'});
  const notte=$('.notte canvas'),corse=$$('.corsa'),rotaia=$('.rotaia'),con=$('.contatti'),tatto=matchMedia('(hover:none),(max-width:760px)').matches;
  [con,$('.notte'),$('.articoli-home'),...$$('.striscia')].forEach(x=>x&&io.observe(x));
  addEventListener('touchmove',e=>{mouse.x=e.touches[0].clientX;mouse.y=e.touches[0].clientY;mouse.t=performance.now()},{passive:true});
  if(ap)io.observe(ap.el);
  let mx=0,my=0,vel=0,py=scrollY,corsa=0,albero,t0=0;
  if(notte){const fai=()=>{const st=innerWidth<=760;albero=new AlberoLuci(notte,{punti:st?1000:1800,cx:st?.5:.7,cy:st?.4:.5,alto:st?.66:.9})};fai();let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w||innerWidth>760){w=innerWidth;fai()}})}
  const giro=t=>{requestAnimationFrame(giro);const dt=Math.min(50,t-t0);t0=t;const H=innerHeight,W=innerWidth,y=scrollY;vel+=((y-py)-vel)*.15;py=y;
    const fermoM=t-mouse.t>2500,tx=fermoM?Math.sin(t/1900)*.5:mouse.x/W*2-1,ty=fermoM?Math.cos(t/2300)*.4:mouse.y/H*2-1;mx+=(tx-mx)*.06;my+=(ty-my)*.06;
    if(ap&&visti.has(ap.el))ap.passo(t,{W,H,M:mouse,fermo:fermoM,vel,p:lim((y-ap.el.offsetTop)/Math.max(1,ap.el.offsetHeight-H||H))});
    corse.forEach(c=>{if(!visti.has(c.parentElement))return;corsa-=dt*.07+Math.abs(vel)*.5;const w=c.firstElementChild.offsetWidth;c.style.transform=`translateX(${corsa%w}px) skewX(${lim(vel*-.35,-14,14)}deg)`});
    if(tatto&&con&&visti.has(con))voci.forEach(r=>{const b=r.getBoundingClientRect(),k=dolce(1-lim(Math.abs(b.top+b.height/2-H*.5)/(H*.3)));$('.t',r).style.fontVariationSettings=`"wdth" ${(62+((r.max??62)-62)*k).toFixed(1)}`});
    if(albero&&visti.has($('.notte'))){albero.giro=t/5200+y/900+mx*.3;albero.disegna(t/1000)}
    if(rotaia&&visti.has($('.articoli-home'))){const c=W/2;[...rotaia.children].forEach(x=>{const b=x.offsetLeft-rotaia.scrollLeft+x.offsetWidth/2,g=lim((b-c)/(W*.6),-1.4,1.4);x.style.setProperty('--g',g.toFixed(3));x.style.setProperty('--d',Math.abs(g).toFixed(3))})}
  };
  document.fonts.load('900 60px Titoli').then(()=>{if(ap||rotaia)requestAnimationFrame(giro)});
  // rotaia: trascina con il mouse
  if(rotaia){let x0=null,s0,mosso=0,v=0,ux=0;rotaia.addEventListener('dragstart',e=>e.preventDefault());
    rotaia.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return;x0=ux=e.clientX;s0=rotaia.scrollLeft;mosso=0;v=0});
    addEventListener('pointermove',e=>{if(x0===null)return;mosso=Math.max(mosso,Math.abs(e.clientX-x0));if(mosso>5)rotaia.classList.add('presa');v=e.clientX-ux;ux=e.clientX;rotaia.scrollLeft=s0-(e.clientX-x0)});
    addEventListener('pointerup',()=>{if(x0===null)return;x0=null;const via=()=>{v*=.94;rotaia.scrollLeft-=v;if(Math.abs(v)>.6&&x0===null)requestAnimationFrame(via);else if(x0===null)rotaia.classList.remove('presa')};via()});
    rotaia.addEventListener('click',e=>{if(mosso>5){e.preventDefault();e.stopPropagation();mosso=0}},true)}
  // articolo: card che segue il mouse, barra di lettura
  const fig=$('.articolo figure');if(fig){addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){fig.style.setProperty('--mx',e.clientX/innerWidth*2-1);fig.style.setProperty('--my',e.clientY/innerHeight*2-1)}},{passive:true})}
}
else{const c=$('.notte canvas');if(c){const st=innerWidth<=760,A=new AlberoLuci(c,{cx:st?.5:.7,cy:st?.4:.5,alto:st?.66:.9});A.giro=.6;A.disegna(1)}}
const bar=$('.lettura');if(bar){const ag=()=>{const r=$('.articolo').getBoundingClientRect();bar.style.transform=`scaleX(${lim(-r.top/Math.max(1,r.height-innerHeight))})`};addEventListener('scroll',ag,{passive:true});ag()}

// la card toccata si trasforma nella card dell'articolo
document.addEventListener('click',e=>{const a=e.target.closest('a[data-card]');if(!a||e.metaKey||e.ctrlKey)return;$$('[style*=view-transition-name]').forEach(x=>x.style.viewTransitionName='');const i=$('img',a)||$('.quadro .su img');if(i)i.style.viewTransitionName='card'});
addEventListener('pageshow',e=>{if(e.persisted)$$('a[data-card] img,.quadro img').forEach(x=>x.style.viewTransitionName='')});

const f=$('.filtri');
if(f){f.hidden=false;let tema='';const c=$('#cerca'),pz=$$('.elenco .pezzo');
  const filtra=()=>{const q=c.value.trim().toLowerCase();let n=0;pz.forEach(p=>{const ok=(!tema||p.dataset.tema===tema)&&p.dataset.cerca.includes(q);p.style.display=ok?'':'none';n+=ok});$('#nessuno').hidden=n>0};
  const anima=()=>{if(!vivo||!document.startViewTransition)return filtra();pz.forEach((p,i)=>p.style.viewTransitionName='p'+i);document.startViewTransition(filtra).finished.finally(()=>pz.forEach(p=>p.style.viewTransitionName=''))};
  c.oninput=filtra;$$('button',f).forEach(b=>b.onclick=()=>{tema=tema===b.dataset.tema?'':b.dataset.tema;$$('button',f).forEach(x=>x.setAttribute('aria-pressed',x.dataset.tema===tema));anima()});}
$$('[data-condividi]').forEach(b=>b.onclick=async()=>{const u=$('link[rel=canonical]').href;try{if(navigator.share)await navigator.share({title:document.title,url:u});else{await navigator.clipboard.writeText(u);b.textContent='Link copiato'}}catch(err){if(err.name!=='AbortError')prompt('Copia il link:',u)}});
}
