const fs=require('fs');const dir=require('path').join(__dirname,'..','parts')+'/';
const src=['10_curriculum_full.jsx','15_hanja_data.jsx','16_game_data.jsx','20_hangul_data.jsx','30_core.jsx'].map(f=>fs.readFileSync(dir+f,'utf8')).join('\n');
const api=new Function(src+'\nreturn {conjugate,infinitive,buildCurriculum,lookupWord,DRILL_WORDS};')();
const W=Object.fromEntries(api.DRILL_WORDS.map(w=>[w.dict,w]));
const w=(d,cls)=>W[d]||{dict:d,pos:'verb',cls};
const C=(d,t,cls)=>api.conjugate(w(d,cls),t).forms[0];
const inf=(d,cls)=>api.infinitive(w(d,cls)).form;
const claims=[
 // past
 ['가다','past','갔어요'],['먹다','past','먹었어요'],['공부하다','past','공부했어요'],['보다','past','봤어요'],['덥다','past','더웠어요'],['듣다','past','들었어요'],['마시다','past','마셨어요'],['쉬다','past','쉬었어요'],['자다','past','잤어요'],['놓치다','past','놓쳤어요'],['바쁘다','past','바빴어요'],['걸리다','past','걸렸어요'],['늦다','past','늦었어요'],['빨래하다','past','빨래했어요'],['지각하다','past','지각했어요'],['만나다','past','만났어요'],['있다','past','있었어요'],['모르다','past','몰랐어요','reu'],
 // future
 ['가다','future','갈 거예요'],['먹다','future','먹을 거예요'],['살다','future','살 거예요'],['하다','future','할 거예요'],['만나다','future','만날 거예요'],['덥다','future','더울 거예요'],['듣다','future','들을 거예요'],['돕다','future','도울 거예요'],['보다','future','볼 거예요'],['읽다','future','읽을 거예요'],['만들다','future','만들 거예요'],['걷다','future','걸을 거예요'],
 // present
 ['맵다','present','매워요','b'],['어렵다','present','어려워요'],['쉽다','present','쉬워요'],['졸리다','present','졸려요'],['치다','present','쳐요'],['배고프다','present','배고파요'],['목마르다','present','목말라요','reu'],['늦다','present','늦어요'],['찍다','present','찍어요'],
 // please
 ['앉다','please','앉으세요'],['만들다','please','만드세요'],['살다','please','사세요'],['읽다','please','읽으세요'],['가다','please','가세요'],['오다','please','오세요'],['찍다','please','찍으세요'],['돕다','please','도와주세요'],['먹다','please','드세요'],
 // negative
 ['공부하다','negative','공부 안 해요'],['운전하다','negative','운전 안 해요','',{noun:'운전'}],['비싸다','negative','안 비싸요'],
];
let bad=0;
for(const [d,t,exp,cls,extra] of claims){ const word={...w(d,cls||undefined),...(extra||{})}; const got=api.conjugate(word,t).forms[0]; if(got!==exp){bad++;console.log('MISMATCH',d,t,'got',got,'expected',exp);} }
// -아서 = infinitive + 서 ; -아/어 주세요 = infinitive + 주세요 ; 수 있어요 = future modifier
const aseo={'바쁘다':'바빠서','늦다':'늦어서','피곤하다':'피곤해서','오다':'와서','덥다':'더워서','배고프다':'배고파서','걸리다':'걸려서','일어나다':'일어나서','만나다':'만나서','먹다':'먹어서'};
for(const [d,exp] of Object.entries(aseo)){const got=inf(d)+'서'; if(got!==exp){bad++;console.log('ASEO',d,got,exp);}}
const juseyo={'말하다':'말해','찍다':'찍어','돕다':'도와','앉다':'앉아','만들다':'만들어','계산하다':'계산해'};
for(const [d,exp] of Object.entries(juseyo)){const got=inf(d); if(got!==exp){bad++;console.log('JUSEYO',d,got,exp);}}
const su={'가다':'갈','먹다':'먹을','만들다':'만들','듣다':'들을','하다':'할','찍다':'찍을','치다':'칠','만나다':'만날'};
for(const [d,exp] of Object.entries(su)){const got=C(d,'future').replace(' 거예요','').replace('을 거예요','을'); if(got!==exp){bad++;console.log('SU',d,got,exp);}}
console.log(`Units 5–8 form claims: ${claims.length+Object.keys(aseo).length+Object.keys(juseyo).length+Object.keys(su).length-bad}/${claims.length+Object.keys(aseo).length+Object.keys(juseyo).length+Object.keys(su).length} match the engine`);
// dictionary coverage of NPC lines and fill sentences in units 5–8
const cur=api.buildCurriculum([]);
const toks=new Set(); const miss=new Map();
for(const l of cur.lessons.filter(l=>l.unitNumber>=5)){
  const texts=[...l.lines.filter(x=>x.speaker==='npc').map(x=>x.ko), ...l.questions.flatMap(q=>[q.before||'',q.after||'',q.prompt||'',q.audio||'']), ...(l.grammarNote?.examples||[]).map(e=>e.ko)];
  for(const t of texts) for(const m of (t.match(/[가-힣]+/g)||[])) { toks.add(m); const r=api.lookupWord(m,cur.dict); if(!r||!r.en) miss.set(m,(miss.get(m)||0)+1); }
}
console.log(`tap-dictionary coverage (units 5–8 sentences): ${toks.size-miss.size}/${toks.size} tokens`);
console.log('missing:', [...miss.keys()].join(' '));
console.log('이 →', api.lookupWord('이',cur.dict).en, '| 일 →', api.lookupWord('일',cur.dict).en, '| 토요일에는 →', JSON.stringify(api.lookupWord('토요일에는',cur.dict)));
