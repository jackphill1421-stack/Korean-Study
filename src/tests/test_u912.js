const fs=require('fs');const dir=require('path').join(__dirname,'..','parts')+'/';
const src=['10_curriculum_full.jsx','15_hanja_data.jsx','16_game_data.jsx','20_hangul_data.jsx','30_core.jsx'].map(f=>fs.readFileSync(dir+f,'utf8')).join('\n');
const api=new Function(src+'\nreturn {conjugate,infinitive,decompose,compose,tIndex,buildCurriculum,lookupWord,DRILL_WORDS};')();
const {decompose,compose,tIndex}=api;
const W=Object.fromEntries(api.DRILL_WORDS.map(w=>[w.dict,w]));
const CLS={'걷다':'d','묻다':'d','듣다':'d','춥다':'b','덥다':'b','귀엽다':'b','맵다':'b','아름답다':'b','부르다':'reu','모르다':'reu','빠르다':'reu','돕다':'bwa'};
const w=(d,pos='verb')=>W[d]||{dict:d,pos,cls:CLS[d]};
const C=(d,t,pos)=>api.conjugate(w(d,pos),t).forms[0];
const inf=d=>api.infinitive(w(d)).form;
const stem=d=>d.slice(0,-1);
function pastMod(d){const s=stem(d),h=s.slice(0,-1),x=decompose(s.slice(-1)),cls=w(d).cls,T='ㄱㄲㄳㄴㄵㄶㄷㄹ'.length;const t=x.t;
  if(cls==='d') return h+compose(x.l,x.v,tIndex('ㄹ'))+'은'; if(cls==='b') return h+compose(x.l,x.v)+'운';
  if(!t) return h+compose(x.l,x.v,tIndex('ㄴ')); if(t===8) return h+compose(x.l,x.v,tIndex('ㄴ')); return s+'은';}
function futMod(d){return C(d,'future').replace(/ 거예요$/,'').replace(/을 거예요$/,'을');}
function nikka(d){const s=stem(d),h=s.slice(0,-1),x=decompose(s.slice(-1)),cls=w(d).cls;
  if(cls==='b'||cls==='bwa') return h+compose(x.l,x.v)+'우니까'; if(cls==='d') return h+compose(x.l,x.v,tIndex('ㄹ'))+'으니까';
  if(!x.t) return s+'니까'; if(x.t===8) return h+compose(x.l,x.v)+'니까'; return s+'으니까';}
function hon(d){const s=stem(d),h=s.slice(0,-1),x=decompose(s.slice(-1)); const hs=!x.t? s+'시' : x.t===8? h+compose(x.l,x.v)+'시' : s+'으시'; return {dict:hs+'다',pos:'verb'};}
const checks=[
 ['걸어서',inf('걷다')+'서'],['걸려요',C('걸리다','present')],['건너요',C('건너다','present')],['내려요',C('내리다','present')],['갈아타요',C('갈아타다','present')],['타요',C('타다','present')],
 ['추워요',C('춥다','present')],['더워요',C('덥다','present')],['맑아요',C('맑다','present')],['흐려요',C('흐리다','present')],['불어요',C('불다','present')],['시원해요',C('시원하다','present')],['귀여워요',C('귀엽다','present')],['받아요',C('받다','present')],['물어요',C('묻다','present')],['걸었어요',C('걷다','past')],['몰라요',C('모르다','present')],['짧아요',C('짧다','present')],['착해요',C('착하다','present')],['아름다워요',C('아름답다','present')],
 ['예쁜',C('예쁘다','modifier','adj')],['좋은',C('좋다','modifier','adj')],['작은',C('작다','modifier','adj')],['큰',C('크다','modifier','adj')],['긴',C('길다','modifier','adj')],['맛있는',C('맛있다','modifier','adj')],['재미있는',C('재미있다','modifier','adj')],['친절한',C('친절하다','modifier','adj')],['추운',C('춥다','modifier','adj')],['매운',C('맵다','modifier','adj')],['귀여운',C('귀엽다','modifier','adj')],
 ['마시는',C('마시다','modifier')],['사는',C('살다','modifier')],['있는',C('있다','modifier')],['본',pastMod('보다')],['쓴',pastMod('쓰다')],['입은',pastMod('입다')],['먹은',pastMod('먹다')],['만든',pastMod('만들다')],['간',pastMod('가다')],['볼',futMod('보다')],
 ['볼까요?',C('보다','suggest')],['먹을까요?',C('먹다','suggest')],['갈까요?',C('가다','suggest')],['예약할까요?',C('예약하다','suggest')],['기다릴까요?',C('기다리다','suggest')],['줄까요?',C('주다','suggest')],
 ['살게요',futMod('사다')+'게요'],['예약할게요',futMod('예약하다')+'게요'],['먹을게요',futMod('먹다')+'게요'],['만들게요',futMod('만들다')+'게요'],['들을게요',futMod('듣다')+'게요'],['가져갈게요',futMod('가져가다')+'게요'],
 ['오니까',nikka('오다')],['추우니까',nikka('춥다')],['싸니까',nikka('싸다')],['빠르니까',nikka('빠르다')],['먹으니까',nikka('먹다')],['만드니까',nikka('만들다')],['들으니까',nikka('듣다')],['사니까',nikka('살다')],
 ['가야 돼요',C('가다','must')],['해야 돼요',C('하다','must')],['들어야 돼요',C('듣다','must')],['일어나야 돼요',C('일어나다','must')],['먹어야 돼요',C('먹다','must')],['예약해야 돼요',C('예약하다','must')],['나가야 돼요',C('나가다','must')],['공부해야 돼요',C('공부하다','must')],
 ['찍어도',inf('찍다')+'도'],['봐도',inf('보다')+'도'],['앉아도',inf('앉다')+'도'],['와도',inf('오다')+'도'],['피우면',stem('피우다')+'면'],
 ['가 본 적이 있어요',C('가다','tried')],['먹어 본 적이 있어요',C('먹다','tried')],['타 본 적이 있어요',C('타다','tried')],['입어 봐도',inf('입다')+' '+inf('보다')+'도'],
 ['가셨어요',C(hon('가다').dict,'past')],['오셨어요',C(hon('오다').dict,'past')],['읽으셨어요',C(hon('읽다').dict,'past')],['가실 거예요',C(hon('가다').dict,'future')],['주무셔',inf('주무시다')],
 ['해',C('하다','casual')],['갈 거야',C('가다','future').replace('예요','야')],['먹었어',C('먹다','past').replace(/요$/,'')],['공부했어',C('공부하다','past').replace(/요$/,'')],['있었어',C('있다','past').replace(/요$/,'')],['불러',C('부르다','casual')],['축하해',C('축하하다','casual')],
 ['줬어요',C('주다','past')],['어려웠지만',C('어렵다','past').replace(/어요$/,'')+'지만'],['싶었지만',C('싶다','past','adj').replace(/어요$/,'')+'지만'],['기다렸어요',C('기다리다','past')],['왔어요',C('오다','past')],['바빠서',inf('바쁘다')+'서'],['와서',inf('오다')+'서'],['찍어 줄까요?',inf('찍다')+' '+C('주다','suggest')],
];
let bad=0; for(const [e,g] of checks){ if(e!==g){bad++;console.log('MISMATCH expected',e,'got',g);} }
console.log(`Units 9–12 form claims: ${checks.length-bad}/${checks.length} match the engine`);
const cur=api.buildCurriculum([]); const toks=new Set(), miss=new Map();
for(const l of cur.lessons.filter(l=>l.unitNumber>=9)){
  const texts=[...l.lines.filter(x=>x.speaker==='npc').map(x=>x.ko), ...l.questions.flatMap(q=>[q.before||'',q.after||'',q.prompt||'',q.audio||'']), ...(l.grammarNote?.examples||[]).map(e=>e.ko)];
  for(const t of texts) for(const m of (t.match(/[가-힣]+/g)||[])){ toks.add(m); const r=api.lookupWord(m,cur.dict); if(!r||!r.en) miss.set(m,1); }
}
console.log(`tap-dictionary coverage (units 9–12 sentences): ${toks.size-miss.size}/${toks.size}`); console.log('missing:', [...miss.keys()].join(' '));
console.log('분 →', api.lookupWord('분',cur.dict).en);
