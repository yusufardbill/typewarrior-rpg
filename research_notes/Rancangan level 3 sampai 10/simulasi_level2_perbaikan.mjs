import fs from 'fs';
const src=fs.readFileSync('/Users/ucups/Devs/mylearning/2026/typewarrior-rpg/contoh-dungeon/src/level2.js','utf8');
const kata=s=>s.split(',').map(x=>x.trim());
const LAWAN=[...src.match(/const LAWAN = \[(.*?)\]\.map/s)[1].matchAll(/'([^']*)'/g)].map(m=>kata(m[1]));
const KAWANAN=eval(src.match(/const KAWANAN = (.*?);/)[1]);
const R=Math.random,ac=a=>a[Math.floor(R()*a.length)],cl=(x,a,b)=>Math.max(a,Math.min(b,x));
console.log('rata panjang',LAWAN.map(l=>(l.reduce((a,w)=>a+w.length,0)/l.length).toFixed(1)).join(' '));
// pemain: kecepatan bersih tetap (termasuk typo 0,25 dtk per typo), jeda baca/kata = react
function tempat(k,wpm,typo,react,fixed){let hp=110,dt=1/60,tempo=fixed??cl(wpm/40,.85,1.7),cps=wpm/12,det=[];
 for(let g=0;g<KAWANAN[k].length;g++){if(g)hp=Math.min(110,hp+12);const D=LAWAN[k*2+g],h=[];const b=KAWANAN[k][g].map(n=>{let w;do w=ac(D);while(h.includes(w[0]));h.push(w[0]);return{n,big:n>1,w,s:'t',st:0,on:1}});
  let sela=2,cur=null,prog=0,wait=react,t=0,h0=hp;
  while(b.some(x=>x.on)&&t<300){t+=dt;sela-=dt*tempo;
   if(!cur){wait-=dt;if(wait<=0){const L=b.filter(x=>x.on);cur=L.find(x=>x.s==='i')??ac(L);prog=0;}}
   else{prog+=cps*dt;if(R()<typo*cps*dt){prog-=cps*.25;if(!b.some(x=>x.on&&x.s==='s')){cur.s='s';cur.st=0;cur.k=0;cur.ty=1}}
    if(prog>=cur.w.length){if(--cur.n>0){cur.s='o';cur.st=0;cur.w=ac(D)}else cur.on=0;cur=null;wait=react}}
   if(sela<0){const a=b.filter(x=>x.on&&x.s==='t'&&x.st>1);if(a.length&&b.filter(x=>x.on&&(x.s==='i'||x.s==='s')).length<MAXA(g)){const x=ac(a);x.s='i';x.st=0;sela=SELA[k]+R()*.7}}
   for(const x of b){if(!x.on)continue;x.st+=dt;if(x.s==='i'&&x.st*tempo>1){x.s='s';x.st=0;x.k=0}else if(x.s==='s'){if(x.st>=.3&&!x.k){x.k=1;hp-=x.ty?TY(x):(x.big?9:7);x.ty=0}if(x.st>.42){x.s='t';x.st=0}}else if(x.s==='o'&&x.st>1.1){x.s='t';x.st=.6}}
  } det.push(h0-hp);} return{hp,det}}
let SELA=[2.1,1.9],MAXA=g=>g+1>2?2:1;
const uji=(nm,tf)=>{console.log(nm);for(const[ref,ws]of[[15,[11,15,20]],[27,[19,27,35]],[44,[31,44,57]],[65,[46,65,85]]])console.log(' ref',ref,ws.map(w=>w+'WPM '+[0,1].map(k=>{let s=0,m=0,N=1200;for(let i=0;i<N;i++){const r=tempat(k,w,.05,.35*Math.min(1.4,44/ref),tf(w,ref));s+=r.det.reduce((a,b)=>a+b,0);m+=r.hp>0}return`${(s/N).toFixed(0)}HP/${(m/N*100).toFixed(0)}%`}).join(' ')).join(' | '))};
const lama=w=>cl(w/40,.85,1.7),baru=(w,r)=>r/40*cl(Math.sqrt(w/r),.8,1.2);
let TY=x=>x.big?9:7;const asli=KAWANAN.map(a=>a.slice());
uji('A sekarang',lama);
uji('B hanya tempo rank',baru);
SELA=[4,4.5];MAXA=()=>1;uji('C B + sela 4/4.5 + 1 penyerang',baru);
TY=()=>4;uji('D C + balasan typo 4',baru);
KAWANAN[1].splice(1,1);LAWAN.splice(3,1);uji('E D + tempat kedua 2 gelombang',baru);
