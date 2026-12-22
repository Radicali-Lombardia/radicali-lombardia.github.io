{
const $=s=>document.querySelector(s),D=JSON.parse($('#dati-albero').textContent),leggi=new Map(D.map(d=>[d.id,d]));
const scena=$('.scena'),box=$('.cartelli'),scheda=$('#scheda'),modulo=$('#modulo'),pannello=$('.pannello'),nome=$('#nome'),campo=$('#liberta'),tela=$('#card'),g=tela.getContext('2d');
const fermo=matchMedia('(prefers-reduced-motion:reduce)').matches,lim=(x,a,b)=>Math.min(b,Math.max(a,x)),LINK='radicalilombardia.it/albero',MAX=6;
let scelta='',appese=0,albero;
const logo=new Image();logo.src='../img/logo.png';
const pronti=Promise.all([document.fonts.load('900 80px Titoli'),document.fonts.load('500 40px Ubuntu'),document.fonts.load('700 40px Ubuntu'),logo.decode().catch(()=>{})]);
function el(t,c,x){const n=document.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n}
// ogni cartello ha un posto nello spazio: altezza e angolo sulla superficie dell'albero
let giro=0,spinta=0,meta=null,presa=null;const cartelli=[],ordine=[0,2,4,6,8,10,12,1,3,5,7,9,11],posto=i=>({h:.88-i*.055,a:i*2.05+1.2});
const fai=()=>{const s=innerWidth<=860;albero=new AlberoLuci($('.scena>canvas'),{punti:s?1100:2000,cx:s?.5:.6,cy:s?.545:.53,alto:s?.4:.68});albero.giro=giro};
function gira(a){meta=Math.PI/2-a;while(meta-giro>Math.PI)meta-=2*Math.PI;while(meta-giro<-Math.PI)meta+=2*Math.PI;spinta=0}
function aggiungi(c,i){const p=posto(ordine[i]);cartelli.push({c,...p,entra:1,i});c.onclick=()=>{if(presa?.mosso)return;mostra(c.dataset.id);gira(p.a)};c.onfocus=()=>{if(c.matches(':focus-visible'))gira(p.a)}}
document.querySelectorAll('.cartello').forEach(aggiungi);
let t0=0,visibile=true;new IntersectionObserver(v=>visibile=v[0].isIntersecting).observe(scena);
function quadro(t){requestAnimationFrame(quadro);const dt=Math.min(50,t-t0);t0=t;if(!visibile)return;
  if(meta!==null){giro+=(meta-giro)*(fermo?1:.07)}else if(!presa){giro+=spinta;spinta*=.95;if(!fermo)giro+=dt*.00013}
  albero.giro=giro;albero.disegna(fermo?1:t/1000);
  const [lx,ly,,,S]=albero.proietta(0,1.03,0),ls=S*.12;albero.g.globalAlpha=.9;if(logo.naturalWidth)albero.g.drawImage(logo,lx-ls/2,ly-ls*.75,ls,ls);albero.g.globalAlpha=1;
  for(const o of cartelli){const r=albero.raggio(o.h)*1.06+.02;let[x,y,z]=albero.proietta(Math.cos(o.a)*r,o.h,Math.sin(o.a)*r);const fronte=lim((z/r+.35)/.9,0,1),sc=.62+.42*fronte;
    if(o.da){o.entra=Math.min(1,o.entra+dt/900);const e=1-(1-o.entra)**3;x=o.da[0]+(x-o.da[0])*e;y=o.da[1]+(y-o.da[1])*e-Math.sin(e*Math.PI)*120;if(o.entra===1)o.da=null}
    const m=o.c.offsetWidth*sc/2+6;x=lim(x,m,scena.clientWidth-m);
    o.c.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(3)}) translate(-50%,-50%) rotate(${fermo?0:(Math.sin(t/900+o.a)*2).toFixed(2)}deg)`;o.c.style.opacity=(o.da?1:.1+.9*fronte).toFixed(2);o.c.style.zIndex=Math.round(100+z*200);o.c.style.pointerEvents=fronte>.4?'auto':'none'}
}
// si gira trascinando di lato; in verticale la pagina scorre
scena.addEventListener('pointerdown',e=>{if(e.target.closest('.scrivi')||e.button)return;presa={x:e.clientX,g:giro,mosso:false,u:e.clientX};spinta=0});
addEventListener('pointermove',e=>{if(!presa)return;const d=e.clientX-presa.x;if(Math.abs(d)>6){presa.mosso=true;meta=null}if(presa.mosso){giro=presa.g-d*.0075;spinta=-(e.clientX-presa.u)*.0075}presa.u=e.clientX});
const lascia=()=>setTimeout(()=>presa=null,0);addEventListener('pointerup',lascia);addEventListener('pointercancel',lascia);

let attesa;
function mostra(id){
  const d=leggi.get(id),c=cartelli.find(o=>o.c.dataset.id===id)?.c;cartelli.forEach(o=>o.c.setAttribute('aria-pressed',o.c===c));
  if(d){const f=el('p'),a=el('a','',d.norma);a.href=d.url;a.rel='noopener';a.target='_blank';f.append('La legge: ',a);scheda.replaceChildren(el('span','t stato si',`Conquistato nel ${d.anno}`),el('h2','',d.nome),el('p','',d.frase),f)}
  else{scelta=c.dataset.testo;scheda.replaceChildren(el('h2','','La tua card'),el('p','','È pronta per Instagram. In basso c’è il link: chi la vede può scrivere la propria.'));disegna()}
  pannello.hidden=false;modulo.hidden=tela.hidden=!!d;
  clearTimeout(attesa);attesa=setTimeout(()=>pannello.scrollIntoView({behavior:fermo?'auto':'smooth',block:'start'}),fermo?0:d?900:1900);
}
// la frase continua "vorrei la libertà di": se chi scrive ripete l'inizio, lo togliamo
const pulisci=t=>{t=t.trim().replace(/\s+/g,' ');const c=t.replace(/^(sotto l[’']albero )?(vorrei )?((la )?libertà )?(di |d[’'](?=[aeiouàèéìòù]))?/i,'').replace(/[.\s]+$/,'');return c||t};
// statistiche: si conta solo il gesto, mai quello che è scritto né la firma
const segna=(path,title)=>{try{window.goatcounter?.count?.({path,title,event:true})}catch{}};
$('#scrivi').onsubmit=e=>{e.preventDefault();const t=pulisci(campo.value);if(!t){campo.focus();return}
  // sui rami c'è posto per sei: la settima prende il posto della più vecchia
  const nuove=cartelli.filter(o=>o.c.dataset.testo);let posto=D.length+nuove.length;if(nuove.length===MAX){const v=nuove[0];posto=v.i;v.c.remove();cartelli.splice(cartelli.indexOf(v),1)}
  const c=el('button','t cartello nuovo',t);c.type='button';c.dataset.id='mia'+ ++appese;c.dataset.testo=t;box.append(c);aggiungi(c,posto);
  const o=cartelli.at(-1),s=scena.getBoundingClientRect(),r=campo.getBoundingClientRect();if(!fermo){o.da=[r.left+r.width/2-s.left,r.top-s.top];o.entra=0}
  campo.value='';campo.blur();gira(o.a);mostra(c.dataset.id);segna('albero-appesa','Albero: libertà appesa')};
fai();let larga=innerWidth;addEventListener('resize',()=>{if(innerWidth!==larga||innerWidth>860){larga=innerWidth;fai()}});requestAnimationFrame(quadro);

// card 1080x1440: l'albero a tinte piatte, la rosa in cima, la libertà appesa e il link in fondo
const TINTE=[['#14692F','#0B4A20','#ffffff','#14692F'],['#FFB8D2','#F486B1','#C5162B','#ffffff'],['#C5162B','#960B1C','#ffffff','#C5162B'],['#BDF3C4','#86D694','#14692F','#ffffff']],SCRITTE=['#ffffff','#073917','#ffffff','#073917'],ROSE=['#ffffff','#C5162B','#ffffff','#C5162B'];
const carattere=c=>g.font=`condensed 900 ${c}px Titoli`;
function righe(t,max){const o=[];let r='';for(const p of t.split(' ')){const n=r?r+' '+p:p;if(g.measureText(n).width>max&&r){o.push(r);r=p}else r=n}o.push(r);return o}
function adatta(t,max,alta){for(let c=220;c>44;c-=4){carattere(c);const r=righe(t,max);if(r.length*(c*.96+14)<=alta&&r.every(x=>g.measureText(x).width<=max))return[c,r]}
  carattere(44);const r=[];for(let x of righe(t,max)){while(g.measureText(x).width>max){let n=x.length;while(g.measureText(x.slice(0,n)).width>max)n--;r.push(x.slice(0,n));x=x.slice(n)}r.push(x)}return[44,r]}
async function disegna(){
  await pronti;const i=+modulo.tinta.value,[fondo,ramo,cart,scritta]=TINTE[i],W=1080,H=1440,M=88;
  g.setTransform(1,0,0,1,0,0);g.fillStyle=fondo;g.fillRect(0,0,W,H);
  g.fillStyle=ramo;g.lineJoin='round';g.strokeStyle=ramo;g.lineWidth=36;for(const[a,b,l]of[[200,560,330],[400,900,560],[640,1330,800]]){g.beginPath();g.moveTo(W/2,a);g.lineTo(W/2+l,b);g.lineTo(W/2-l,b);g.closePath();g.fill();g.stroke()}
  g.save();g.translate(W/2-92,64);g.scale(184/386,184/386);g.fillStyle=ROSE[i];g.fill(new Path2D(ROSA));g.restore();
  g.textBaseline='alphabetic';g.fillStyle=SCRITTE[i];g.textAlign='center';g.font='700 54px Ubuntu';g.fillText('Sotto l’albero',W/2,352);g.fillText('vorrei la libertà di',W/2,418);
  const firma=nome.value.trim().replace(/\s+/g,' '),alto=476,fine=firma?1096:1160,[c,r]=adatta(scelta.toLocaleUpperCase('it').replace(/\S{19,}/g,x=>x.match(/.{1,14}/g).join('- ')),W-2*M-56,fine-alto),passo=c*.96+14;let y=alto+(fine-alto-r.length*passo)/2;
  for(const x of r){carattere(c);const w=g.measureText(x).width;g.fillStyle=cart;g.fillRect(W/2-w/2-28,y,w+56,c*.96);g.fillStyle=scritta;g.fillText(x,W/2,y+c*.835);y+=passo}
  if(firma){g.font='500 42px Ubuntu';g.fillStyle=SCRITTE[i];g.fillText(firma,W/2,1160,W-2*M)}
  g.fillStyle='#fff';g.fillRect(0,1214,W,H-1214);g.textAlign='left';g.fillStyle='#073917';g.font='500 36px Ubuntu';g.fillText('E tu? Scrivi la tua su',M,1306);
  let k=66;do g.font=`700 ${k--}px Ubuntu`;while(g.measureText(LINK).width>W-2*M-190);g.fillStyle='#14692F';g.fillText(LINK,M,1372);
  if(logo.naturalWidth)g.drawImage(logo,W-M-150,1252,150,150);
  tela.setAttribute('aria-label',`Card: sotto l’albero vorrei la libertà di ${scelta}${firma?', firmato '+firma:''}`);
}
nome.oninput=disegna;modulo.addEventListener('change',disegna);
const crea=async()=>{await disegna();return new Promise((s,n)=>tela.toBlob(b=>b?s(new File([b],'la-mia-liberta.png',{type:'image/png'})):n(Error('immagine non creata')),'image/png'))};
function salva(b){const a=el('a');a.href=URL.createObjectURL(b);a.download=b.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3e4)}
modulo.onsubmit=async e=>{e.preventDefault();salva(await crea());segna('card-scaricata','Albero: card scaricata')};
const manda=$('#manda'),copia=$('#copia');
try{manda.hidden=!navigator.canShare?.({files:[new File(['x'],'x.png',{type:'image/png'})]})}catch{}
manda.onclick=async()=>{const f=await crea();try{await navigator.share({files:[f]});segna('card-condivisa','Albero: card condivisa')}catch(e){if(e.name!=='AbortError'){salva(f);segna('card-scaricata','Albero: card scaricata')}}};
copia.onclick=async()=>{try{await navigator.clipboard.writeText('https://'+LINK+'/');copia.textContent='Link copiato';segna('link-copiato','Albero: link copiato')}catch{copia.textContent=LINK}setTimeout(()=>copia.textContent='Copia il link',2500)};
}
