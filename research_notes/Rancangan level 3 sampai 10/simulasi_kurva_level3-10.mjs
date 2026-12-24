const R=Math.random,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
// Level 1 kawanan (main.js): 2 gelombang x 3 semut
const K=['gula nasi keju roti madu biji lada ubi susu telur teh cabai remah semut'.split(' '),'kerupuk tepung jagung bawang wijen mentega sambal lengkuas gorengan ketumbar rempah cokelat pandan santan'.split(' ')];
const avg=a=>a.reduce((s,w)=>s+w.length,0)/a.length;
function l1(w,ty){let l=0,T=cl(w/40,.85,1.7);for(let g=0;g<2;g++){let a=[0,1,2].map(i=>({on:1,at:i*.35+4.7/((2.3+R()*.8)*T*(g?1.25:1))+(1.6+i*1.5+R())/T})),t=0;for(let i=0;i<3;i++){const L=K[g][Math.floor(R()*14)].length,d=L*12/w+.35+(R()<ty*L?.25:0);if(R()<ty*L)l+=6;const end=t+d;for(let j=i;j<3;j++)while(a[j].at<end){l+=6;a[j].at+=((g?3.2:4)+R()*1.3)/T}t=end}}return l}
console.log('L1 panjang',avg(K[0]).toFixed(1),avg(K[1]).toFixed(1));
for(const ty of[0,.05])for(const w of[15,25,40,60]){let s=0;for(let i=0;i<5000;i++)s+=l1(w,ty);console.log('L1',w,'typo',ty,(s/5000).toFixed(0))}
// Model umum L3-10. n: kata per gelombang; len: panjang; S: jeda serangan (dtk saat tempo 1); dmg 7; typo 5%
const HP=110,REF={Perunggu:15,Perak:27,Emas:44,Berlian:65};
function run(waves,len,S,dmg,wpm,ref,ty=.05){const T=ref/40*cl(Math.sqrt(wpm/ref),.8,1.2),cps=wpm/12;let l=0;for(const n of waves){let next=(S+1)/T*(.9+R()*.2),t=0;for(let i=0;i<n;i++){const L=Math.max(3,Math.round(len*(.75+R()*.5)));let d=.35*Math.min(1.4,44/ref)+L/cps;for(let c=0;c<L;c++)if(R()<ty){d+=.25*44/ref;l+=dmg*.5}
 t+=d;while(next<t){l+=dmg;next+=S/T*(.85+R()*.3)}}}return l}
const mean=(...a)=>{let s=0;for(let i=0;i<1500;i++)s+=run(...a);return s/1500};
const LV=[[3,[3,4],7,.35,7],[4,[4,4,4],10,.42,7],[5,[4,5],8,.32,7],[6,[3,3,4],14,.45,7],[7,[2,3,3],22,.42,6],[8,[5,6,6],8,.48,6],[9,[3,3,3],22,.52,6],[10,[3,3,4],22,.55,6]];
for(const[lv,w,len,tg,D]of LV){let lo=.8,hi=25;for(let i=0;i<22;i++){const m=(lo+hi)/2;mean(w,len,m,D,44,44)>tg*HP?lo=m:hi=m}const S=(lo+hi)/2;
 console.log('L'+lv,'huruf',w.reduce((a,b)=>a+b)*len,'S',S.toFixed(1),Object.entries(REF).map(([n,r])=>`${n} ${[.7,1,1.3].map(k=>(mean(w,len,S,D,r*k,r)/HP*100).toFixed(0)).join('/')}%`).join('  '),'typo10%',(mean(w,len,S,D,44,44,.1)/HP*100).toFixed(0)+'%')}
