const fs=require('fs');const dir=require('path').join(__dirname,'..','parts')+'/';
const src=['10_curriculum_full.jsx','15_hanja_data.jsx','16_game_data.jsx','20_hangul_data.jsx','30_core.jsx'].map(f=>fs.readFileSync(dir+f,'utf8')).join('\n');
const G=new Function(src+'\nreturn {makeGameOrder,GAME_ARCHES,GAME_ITEMS,GAME_ITEM,scoreGameTray,emptyGameTray,sinoNumber,gameRng,buildCurriculum,lookupWord};')();
let bad=0, n=0; const seen=new Map(); const sits={};
for (const arch of Object.keys(G.GAME_ARCHES)) for (const store of ['cafe','cvs']) for (const mode of ['rookie','rush']) for (let k=0;k<400;k++){
  const r=G.gameRng(k*7919+arch.length*31+(store==='cafe'?1:2)+(mode==='rush'?5:0)); const o=G.makeGameOrder(arch,store,mode,r); n++;
  const txt=JSON.stringify(o);
  if (/undefined|NaN|null원/.test(o.ko+o.en+o.responses.map(x=>x.ko+(x.why||'')+(x.en||'')).join(''))) { console.log('BAD TEXT',arch,store,o.ko,o.en); bad++; }
  if (o.responses.length!==4 || o.responses.filter(x=>x.correct).length!==1 || new Set(o.responses.map(x=>x.ko)).size!==4) { console.log('BAD OPTS',arch,store,o.situation,o.responses.map(x=>x.ko)); bad++; }
  o.lines.forEach(l=>{ if(!G.GAME_ITEM[l.id].stores.includes(store)){console.log('WRONG STORE',l.id,store);bad++;} });
  // perfect tray must score clean
  const t=G.emptyGameTray(); o.lines.forEach(l=>t.items[l.id]=l.qty); t.temp=o.temp; t.dining=o.dining; t.heat=o.heat; t.bag=o.bag; t.receipt=o.receipt; t.straw=o.straw;
  const iss=G.scoreGameTray(o,t); if(iss.length){console.log('PERFECT TRAY FLAGGED',o.ko,iss.map(i=>i.note));bad++;}
  // empty tray must flag
  if(!G.scoreGameTray(o,G.emptyGameTray()).length){console.log('EMPTY TRAY PASSED',o.ko);bad++;}
  sits[`${arch}/${o.situation}`]=(sits[`${arch}/${o.situation}`]||0)+1;
  const key=arch+'|'+o.ko; if(!seen.has(key)) seen.set(key,o);
}
console.log('orders',n,'distinct sentences',seen.size,'bad',bad);
console.log(JSON.stringify(sits));
for (const v of [1000,1500,1700,3500,4500,8000,9000,10000,12500,13500,21000,45000]) process.stdout.write(v+'='+G.sinoNumber(v)+'  ');
console.log();
// dictionary coverage of order sentences + responses
const cur=G.buildCurriculum([]); const miss={};
for (const o of seen.values()) { [o.ko, ...o.responses.map(r=>r.ko)].forEach(t=>(t.match(/[가-힣]+/g)||[]).forEach(w=>{const e=G.lookupWord(w,cur.dict); if(!e||!e.en) miss[w]=(miss[w]||0)+1;})); }
console.log('DICT MISSING', Object.keys(miss).length, Object.keys(miss).sort().join(' '));
// print samples
const bySit={}; for (const o of seen.values()) { const k=o.arch+'/'+o.store; (bySit[k]=bySit[k]||[]).push(o); }
for (const [k,arr] of Object.entries(bySit)) { console.log('\n##',k,arr.length); arr.slice(0,4).forEach(o=>{console.log(' ',o.ko,' || ',o.en); console.log('    ✓',o.responses.find(r=>r.correct).ko,' ✗',o.responses.filter(r=>!r.correct).map(r=>r.ko).join(' | '));}); }
