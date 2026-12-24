import fs from 'fs';import{RANK,L3,L4,L5}from'./kata_level3-5.mjs';
const src=fs.readFileSync('../../contoh-dungeon/src/level2.js','utf8')+fs.readFileSync('../../contoh-dungeon/src/main.js','utf8');
const lama=new Set([...src.matchAll(/'([a-z ,]+)'/g)].flatMap(m=>m[1].split(/, */).flatMap(x=>x.includes(' ')&&!m[1].includes(',')?x.split(' '):[x])));
const freq=new Map(fs.readFileSync(process.argv[2],'utf8').trim().split('\n').map((l,i)=>[l.split(' ')[0],i+1]));
const rata=a=>(a.reduce((s,w)=>s+w.length,0)/a.length);const semua=[];
const cek=(nm,a)=>{const d=a.filter((w,i)=>a.indexOf(w)!==i),bad=a.filter(w=>!/^[a-z]+( [a-z]+)*$/.test(w));semua.push(...a);console.log(nm.padEnd(20),'n',a.length,'huruf awal',new Set(a.map(w=>w[0])).size,'panjang',Math.min(...a.map(w=>w.length)),'-',Math.max(...a.map(w=>w.length)),'rata',rata(a).toFixed(1),d.length?'DOBEL '+d:'',bad.length?'SALAH '+bad:'')};
const tier={L3k:L3.keroco,L4k:L4.keroco,L4ban:L4.ban,L5payung:L5.payung};
for(const[n,o]of Object.entries(tier)){for(const[t,a]of Object.entries(o))cek(n+' '+t,a);const all=Object.values(o).flat();console.log('   dobel antar tingkat:',all.filter((w,i)=>all.indexOf(w)!==i).join()||'-')}
for(const[t,a]of Object.entries(L3.sekering)){cek('sekering '+t,a.flat());for(const x of a)if(new Set(x.map(w=>w[0])).size<3)console.log('   HURUF AWAL SAMA:',x.join())}
for(const[a,v]of Object.entries(L5.keroco)){cek('L5 dasar '+a,v.map(x=>x[0]));cek('L5 tumbuh '+a,v.map(x=>x[1]))}
for(const[t,a]of Object.entries(L5.duel))cek('L5 duel '+t,a);cek('rantai',L5.rantai.flat());for(const[n,l]of[['L3',L3],['L4',L4],['L5',L5]])cek('tangkis '+n,l.tangkis);
const T={L3:[L3.keroco,3.1,7],L4:[L4.keroco,7.1,10]},TP={Anyep:.375,Hangat:.675,Panas:1.1,Mendidih:1.625};
const h=v=>v.length<=8?'pendek':v.length<=10?'sedang':'panjang',l5={pendek:[],sedang:[],panjang:[]};for(const v of Object.values(L5.keroco))for(const x of v)l5[h(x[1])].push(x);
console.log('L5 tingkat',Object.entries(l5).map(([t,a])=>t+' '+a.length+' awalan '+[...new Set(a.map(x=>x[1][0]))].join('')).join(' | '));
for(const[n,[o,S,L]]of Object.entries(T))for(const[r,ts]of Object.entries(RANK)){const a=ts.flatMap(t=>o[t]),m=rata(a);console.log(n,r,'rata',m.toFixed(1),'jeda',(S*m/L/TP[r]).toFixed(1))}
for(const[r,ts]of Object.entries(RANK)){const a=ts.flatMap(t=>l5[t]).flat(),m=rata(a);console.log('L5',r,'rata',m.toFixed(1),'jeda',(5.7*m/8/TP[r]).toFixed(1))}
const kt=[...new Set(semua.flatMap(w=>w.split(' ')))];console.log('jumlah teks',semua.length,'| tidak ada di 50rb kata subtitle:',kt.filter(w=>!freq.has(w)).join(', '));
console.log('sudah dipakai Level 1-2:',[...new Set(semua)].filter(w=>lama.has(w)).join(', ')||'-');
const o=n=>n.map(x=>Array.isArray(x)?x.join(' > '):x).join(', ');console.log('---L5');for(const[t,a]of Object.entries(l5))console.log(t+' ('+a.length+'):',o(a));
for(const[n,q]of[['L3',L3],['L4',L4]])for(const[t,a]of Object.entries(q.keroco))console.log(n,t,o(a));