// Schermata iniziale: la rosa del simbolo e le onde di colore che nascono dal suo contorno. Riceve la sezione, restituisce passo(t, dati).
{
const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),dolce=x=>x*x*(3-2*x);
const ONDE=['#14692F','#FFB8D2','#C5162B','#BDF3C4'],LARGA=62,ATTESA=4200,DURA=1500;
// Contorni a distanza costante dalla rosa, calcolati una volta sola: per ogni angolo, a che raggio si trova la distanza d.
// Disegnarli come poligoni costa molto meno di un tratto largo centinaia di pixel.
const CX=193,CY=196,ANG=180,PASSO=40,GIRI=52;
const contorni=()=>{const v=document.createElementNS('http://www.w3.org/2000/svg','path');v.setAttribute('d',ROSA);const L=v.getTotalLength(),n=280,px=new Float32Array(n),py=new Float32Array(n);for(let i=0;i<n;i++){const p=v.getPointAtLength(L*i/n);px[i]=p.x-CX;py[i]=p.y-CY}
  const T=[];for(let k=0;k<GIRI;k++)T.push(new Float32Array(ANG));
  for(let a=0;a<ANG;a++){const co=Math.cos(a*6.283185/ANG),si=Math.sin(a*6.283185/ANG);for(let k=1;k<GIRI;k++){const d=k*PASSO;let b=d,e=d+215;for(let j=0;j<8;j++){const r=(b+e)/2,x=co*r,y=si*r;let m=1e12;for(let i=0;i<n;i++){const q=(x-px[i])**2+(y-py[i])**2;if(q<m)m=q}if(m<d*d)b=r;else e=r}T[k][a]=(b+e)/2}}
  return T};
window.Aperture={rosa(sez){
  const palco=sez.querySelector('.palco'),c=document.createElement('canvas');c.className='tela';c.ariaHidden='true';palco.prepend(c);
  const g=c.getContext('2d'),R=new Path2D(ROSA),T=contorni();
  const anello=l=>{const u=l/PASSO,k=Math.min(GIRI-2,Math.floor(u)),f=u-k,A=T[k],B=T[k+1];g.beginPath();for(let i=0;i<ANG;i++){const r=A[i]+(B[i]-A[i])*f,t=i*6.283185/ANG;g.lineTo(CX+Math.cos(t)*r,CY+Math.sin(t)*r)}g.closePath();g.fill()};
  let da=0,a=0,avvio=0,inizio=0,mx=0,my=0,prima='';
  const onda=t=>{const f=fase(t);if(a-f>.6)return;da=f;a=Math.round(a)+1;avvio=t},fase=t=>{const q=lim((t-avvio)/DURA);return da+(a-da)*(1-Math.pow(1-q,3))};
  palco.addEventListener('click',e=>{if(!e.target.closest('a'))onda(performance.now())});
  return(t,{M,fermo,statica})=>{
    const W=c.clientWidth,H=c.clientHeight,d=Math.min(devicePixelRatio||1,1.5),w=Math.round(W*d),h=Math.round(H*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    if(!inizio)inizio=avvio=t;if(!statica&&t-avvio>ATTESA)onda(t);
    const str=W<H*.95,s=statica?1:dolce(lim((t-inizio)/1800)),tx=fermo?0:M.x/W*2-1,ty=fermo?0:M.y/H*2-1;mx+=(tx-mx)*.06;my+=(ty-my)*.06;
    const base=str?Math.min(W*.8,H*.46)/393:Math.min(H*.66,W*.5)/393,z=base*(.8+.2*s);
    const X=W*(str?.5:.69),Y=H*(str?.4:.5);
    const f=fase(t),n=Math.floor(f),q=f-n,lontano=Math.hypot(Math.max(X,W-X),Math.max(Y,H-Y))/z,N=Math.max(3,Math.ceil((lontano-120)/LARGA)+1),colore=i=>ONDE[(((i-n)%4)+4)%4];
    // se non è cambiato niente non si ridisegna
    const stato=[w,h,f.toFixed(3),s.toFixed(3),mx.toFixed(3),my.toFixed(3)].join();if(stato===prima)return;prima=stato;
    g.setTransform(d,0,0,d,0,0);g.fillStyle=ONDE[0];g.fillRect(0,0,W,H);g.lineJoin='round';
    const mira=k=>{g.setTransform(d*z,0,0,d*z,d*(X-mx*k*7),d*(Y-my*k*7));g.rotate(mx*.05);g.translate(-CX,-CY)};
    for(let i=N;i>=0;i--){const l=(i+q)*LARGA*s;if(l<=0)continue;mira(Math.min(i,9)*.55);g.strokeStyle=g.fillStyle=colore(i-1);if(l>=100)anello(l);else{g.lineWidth=l*2;g.stroke(R);if(l>12)g.fill(R)}}
    mira(-1.2);g.fillStyle='#fff';g.fill(R)}
}};
}
