import{KIPLI,PULEN}from'./kata_tokoh.mjs';
const R=Math.random,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),len=a=>a.map(w=>w.length),ac=a=>a[Math.floor(R()*a.length)],k=s=>s.split(',').map(x=>x.trim());
const kali=(w,a,c)=>cl(.85+w/120*.55,.85,1.55)*(a===100?1.25:a>=90?1.05:a>=75?.9:.7)*(1+Math.min(c,15)*.02);
const MUG={hp:110,s:[{d:16,L:[5,5,4,5,5,5,5,5,6,5,7,8]},{d:22,b:16,L:[13,13,10,11,14,14,12,14,10]},{d:34,L:[16,21,19,16,15,20,18,18,15,17]},{h:24,L:[9,11,11,12,10,11,14,10,11]}],u:{d:90,L:[25,26,28,26]},sifat:'mug'};
const mk=()=>({Mugsy:MUG,
 Kipli:{hp:P.kh,s:[{d:P.k[0],L:len(KIPLI.hembus)},{d:P.k[1],push:.5,L:len(KIPLI.geleng)},{d:P.k[2],L:len(KIPLI.sapu)},{h:P.k[3],L:len(KIPLI.semilir)}],u:{d:P.k[4],L:len(KIPLI.ulti)},sifat:'angin'},
 Pulen:{hp:P.ph,s:[{d:P.p[0],L:len(PULEN.centong)},{d:P.p[1],b:12,L:len(PULEN.uap)},{d:P.p[2],L:len(PULEN.seruduk)},{sh:P.p[3],L:len(PULEN.tutup)}],u:{d:P.p[4],L:len(PULEN.ulti)},sifat:'matang'}});
const P={kh:105,ph:125,k:[16,25,36,24,90],p:[15,22,36,28,92]}; // angka usulan akhir
function duel(C,wpm,ref,ty,BHP=420){const T=ref/40*cl(Math.sqrt(wpm/ref),.8,1.2),cps=wpm/12,baca=.7*Math.sqrt(44/ref),dt=.02;
 let hp=C.hp,b=BHP,t=0,xp=0,combo=0,st=0,sh=0,next=4/T,n=0,win=0,kena=0,cur=null,prog=0,typ=0,wait=baca;
 const hit=d=>{if(sh>0){const a=Math.min(sh,d);sh-=a;d-=a}hp-=d;kena+=d;};
 let hand=C.s.map(s=>ac(s.L));
 while(b>0&&hp>0&&t<400){t+=dt;
  if(win>0){win-=dt;if(win<=0)hit(18)}
  else if(t>next){n++;next=t+4.8/T*(.85+R()*.3);if(n%3===0)win=3.8/T;else hit(9)}
  if(!cur){wait-=dt;if(wait>0)continue;const w=(s,i)=>hand[i]/cps+baca+.3;let i;
   if(xp>=100){cur={...C.u,l:ac(C.u.L),u:1}}
   else{const def=C.s.findIndex(s=>s.h||s.sh);if((C.s[def].h&&hp<C.hp*.5)||(C.s[def].sh&&sh<=0&&hp<C.hp*.7))i=def;else i=[0,1,2].sort((x,y)=>((C.s[y].d+(C.s[y].b??0))/w(0,y))-((C.s[x].d+(C.s[x].b??0))/w(0,x)))[0];
    if(win>0){i=[0,1,2,3].sort((x,y)=>hand[x]-hand[y])[0]}
    cur={...C.s[i],l:hand[i]}}prog=0;typ=0;}
  else{prog+=cps*dt;if(R()<ty*cps*dt){typ++;prog-=cps*.25;hit(6);combo=0;if(C.sifat==='angin')st=Math.max(0,st-1)}
   if(prog>=cur.l){const a=Math.round(cur.l/(cur.l+typ)*100);combo++;xp=cur.u?0:Math.min(100,xp+cur.l+(typ?0:3)+(win>0?15:0));if(win>0){win=0;b-=12;next=Math.max(next,t+2.6)}
    let m=kali(wpm,a,combo);if(C.sifat==='angin'){m*=1+st*.08;if(!typ)st=Math.min(3,st+1)}
    if(C.sifat==='matang'&&cur.d){if(st>=3){m*=1.5;st=0}else if(!typ)st++}
    if(C.sifat==='mug'&&typ)hp=Math.min(C.hp,hp+2);
    if(cur.d)b-=cur.d*m+(cur.b??0);if(cur.h)hp=Math.min(C.hp,hp+cur.h);if(cur.sh)sh=Math.min(40,sh+cur.sh);if(cur.push)next+=cur.push;
    cur=null;wait=baca+.3;hand=C.s.map(s=>ac(s.L));}}}
 return{menang:b<=0&&hp>0,t,sisa:Math.max(0,hp)/C.hp}}
export function tabel(){const C=mk();for(const ty of[.02,.05,.1])for(const[r,ref]of[['Anyep',15],['Hangat',27],['Panas',44],['Mendidih',65]])console.log(`typo ${ty*100}%`.padEnd(9),r.padEnd(9),Object.entries(C).map(([n,c])=>{let m=0,t=0,s=0;const N=800;for(let i=0;i<N;i++){const o=duel(c,ref,ref,ty);m+=o.menang;t+=o.t;s+=o.sisa}return`${n} ${(t/N).toFixed(0)}dtk sisa ${(s/N*100).toFixed(0)}% menang ${(m/N*100).toFixed(0)}%`}).join(' | '))}
const uji=process.argv[2]?JSON.parse(process.argv[2]):[{}];for(const p of uji){Object.assign(P,p);console.log(JSON.stringify(P));tabel()}
