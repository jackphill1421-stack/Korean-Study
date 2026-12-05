const fs=require('fs');
const dir=require('path').join(__dirname,'..','parts')+'/';
const src=['10_curriculum_full.jsx','15_hanja_data.jsx','16_game_data.jsx','20_hangul_data.jsx','30_core.jsx'].map(f=>fs.readFileSync(dir+f,'utf8')).join('\n');
const api=new Function(src+'\nreturn {conjugate,DRILL_WORDS,targetApplies,romanize,conjDistractors,buildCurriculum,validateUnit,sanitizeState,CURRICULUM_DATA,makeParticleItem,parseUnitsJson,UNIT_TEMPLATE};')();
const W=Object.fromEntries(api.DRILL_WORDS.map(w=>[w.dict,w]));
const expect={
 '가다':{present:'가요',past:'갔어요',future:'갈 거예요',want:'가고 싶어요',formal:'갑니다',casual:'가',negative:'안 가요',please:'가세요'},
 '오다':{present:'와요',past:'왔어요',future:'올 거예요',formal:'옵니다',please:'오세요'},
 '먹다':{present:'먹어요',past:'먹었어요',future:'먹을 거예요',formal:'먹습니다',casual:'먹어',please:'드세요'},
 '마시다':{present:'마셔요',past:'마셨어요',future:'마실 거예요',formal:'마십니다'},
 '하다':{present:'해요',past:'했어요',future:'할 거예요',formal:'합니다',negative:'안 해요'},
 '공부하다':{present:'공부해요',past:'공부했어요',negative:'공부 안 해요',please:'공부하세요',formal:'공부합니다'},
 '좋아하다':{negative:'안 좋아해요'},
 '읽다':{present:'읽어요',future:'읽을 거예요',formal:'읽습니다',please:'읽으세요'},
 '쓰다':{present:'써요',past:'썼어요',future:'쓸 거예요',formal:'씁니다',please:'쓰세요'},
 '배우다':{present:'배워요',past:'배웠어요',formal:'배웁니다'},
 '가르치다':{present:'가르쳐요',past:'가르쳤어요',future:'가르칠 거예요'},
 '팔다':{present:'팔아요',future:'팔 거예요',formal:'팝니다',please:'파세요'},
 '앉다':{present:'앉아요',future:'앉을 거예요',formal:'앉습니다',please:'앉으세요'},
 '살다':{present:'살아요',past:'살았어요',future:'살 거예요',formal:'삽니다',please:'사세요'},
 '만들다':{present:'만들어요',formal:'만듭니다',please:'만드세요',future:'만들 거예요'},
 '알다':{present:'알아요',formal:'압니다',please:'아세요'},
 '모르다':{present:'몰라요',past:'몰랐어요',future:'모를 거예요',formal:'모릅니다',casual:'몰라'},
 '부르다':{present:'불러요',past:'불렀어요',formal:'부릅니다',please:'부르세요'},
 '듣다':{present:'들어요',past:'들었어요',future:'들을 거예요',want:'듣고 싶어요',formal:'듣습니다',please:'들으세요',casual:'들어'},
 '걷다':{present:'걸어요',future:'걸을 거예요',please:'걸으세요'},
 '묻다':{present:'물어요'},
 '돕다':{present:'도와요',past:'도왔어요',future:'도울 거예요',formal:'돕습니다',please:'도와주세요'},
 '기다리다':{present:'기다려요',past:'기다렸어요'},
 '주다':{present:'줘요',past:'줬어요',formal:'줍니다',please:'주세요'},
 '쉬다':{present:'쉬어요',past:'쉬었어요',future:'쉴 거예요',formal:'쉽니다'},
 '보내다':{present:'보내요',past:'보냈어요',future:'보낼 거예요'},
 '입다':{present:'입어요',past:'입었어요',please:'입으세요'},
 '씻다':{present:'씻어요'},
 '짓다':{present:'지어요',past:'지었어요',future:'지을 거예요',formal:'짓습니다',please:'지으세요'},
 '낫다':{present:'나아요',past:'나았어요',future:'나을 거예요',formal:'낫습니다'},
 '있다':{present:'있어요',past:'있었어요',future:'있을 거예요',formal:'있습니다'},
 '좋다':{present:'좋아요',past:'좋았어요',formal:'좋습니다',negative:'안 좋아요'},
 '크다':{present:'커요',past:'컸어요',future:'클 거예요',formal:'큽니다'},
 '많다':{present:'많아요',formal:'많습니다'},
 '비싸다':{present:'비싸요',formal:'비쌉니다'},
 '예쁘다':{present:'예뻐요',past:'예뻤어요',future:'예쁠 거예요',formal:'예쁩니다',casual:'예뻐'},
 '바쁘다':{present:'바빠요',past:'바빴어요'},
 '아프다':{present:'아파요'},
 '슬프다':{present:'슬퍼요'},
 '덥다':{present:'더워요',past:'더웠어요',future:'더울 거예요',formal:'덥습니다',casual:'더워',negative:'안 더워요'},
 '춥다':{present:'추워요'},
 '어렵다':{present:'어려워요',past:'어려웠어요'},
 '가깝다':{present:'가까워요'},
 '좁다':{present:'좁아요'},
 '피곤하다':{present:'피곤해요',negative:'안 피곤해요'},
 '괜찮다':{present:'괜찮아요',formal:'괜찮습니다',future:'괜찮을 거예요'},
 '다르다':{present:'달라요',formal:'다릅니다'},
 '빠르다':{present:'빨라요'},
 '멀다':{present:'멀어요',formal:'멉니다',future:'멀 거예요'},
 '길다':{formal:'깁니다'},
 '타다':{present:'타요',past:'탔어요',formal:'탑니다'},
};
let bad=0,n=0;
for(const [d,t] of Object.entries(expect)) for(const [tg,exp] of Object.entries(t)){ n++; const got=api.conjugate(W[d],tg).forms[0]; if(got!==exp){bad++;console.log('MISMATCH',d,tg,'got',got,'expected',exp);} }
console.log(`conjugation: ${n-bad}/${n} correct`);
// applicability
console.log('want for 덥다?',api.targetApplies(W['덥다'],'want'),'neg for 있다?',api.targetApplies(W['있다'],'negative'));
// romanizer
const rom={'안녕하세요':'annyeonghaseyo','감사합니다':'gamsahamnida','한국어':'hangugeo','좋아요':'joayo','괜찮아요':'gwaenchanayo','없어요':'eopseoyo','맛있어요':'masisseoyo','같이':'gachi','입니다':'imnida','한국말':'hangungmal','설날':'seollal','신라':'silla','학생이에요':'haksaengieyo','삼천오백 원':'samcheonobaek won','얼마예요?':'eolmayeyo?','옷이':'osi','읽어요':'ilgeoyo','좋다':'jota','만나서 반갑습니다':'mannaseo bangapseumnida'};
let rb=0; for(const [k,v] of Object.entries(rom)){const g=api.romanize(k); if(g!==v){rb++;console.log('ROM',k,g,'expected',v);} }
console.log(`romanizer: ${Object.keys(rom).length-rb}/${Object.keys(rom).length}`);
// distractor samples
for(const d of ['덥다','가다','먹다','듣다','공부하다']) for(const tg of ['present','past','formal','future','negative']) { const a=api.conjugate(W[d],tg).forms; console.log(d,tg,a[0],'|',api.conjDistractors(W[d],tg,a).join(' / ')); }
// curriculum validation
const errs=api.CURRICULUM_DATA.flatMap(u=>api.validateUnit(u)); console.log('curriculum errors:',errs.length?errs:'none');
const cur=api.buildCurriculum([]); console.log('units',cur.units.length,'lessons',cur.lessons.length,'cards',Object.keys(cur.cards).length,'dict',Object.keys(cur.dict).length);
for(const u of cur.units){ const ls=cur.lessons.filter(l=>l.unitId===u.id); console.log(u.id, 'vocab', new Set(ls.flatMap(l=>(l.vocab||[]).map(v=>v.ko))).size, 'exercises', ls.reduce((a,l)=>a+l.questions.length,0), 'dialogue lines', ls.filter(l=>l.type==='dialogue').map(l=>l.lines.length)); }
// answers present in choices / build answer words in bank
for(const l of cur.lessons) for(const q of l.questions){ if(q.type!=='build' && !q.choices.includes(q.answer)) console.log('answer not in choices',q.id); if(q.type==='build'){ const dupe=(q.distractors||[]).filter(x=>q.answer.includes(x)); if(dupe.length) console.log('distractor equals answer word',q.id,dupe);} }
// v1 migration
const v1={completedLessons:['u1-l1','u1-l2','u2-l1'],xp:120,streak:{count:2,lastDate:'2026-12-04'},srs:{'v:나무':{ease:2.5,interval:1,reps:1,lapses:0,due:1},'v:강':{ease:2.5,interval:0,reps:0,lapses:0,due:5},'m:u1-l1-q1':{ease:2.3,interval:0,reps:0,lapses:1,due:9}},customCards:[{id:'a1',ko:'사과',en:'apple',ex:''}],mistakes:{'m:u1-l1-q1':{front:'ㄱ + ＿＿ = 가',back:'ㄱ + ㅏ = 가',note:'x',audio:'',source:'Syllable Blocks'}},settings:{showRomanization:false}};
const m=api.sanitizeState(v1); console.log('migrated', JSON.stringify({v:m.version,done:m.completedLessons,xp:m.xp,streak:m.streak,srs:Object.keys(m.srs),rom:m.settings.romanization,custom:m.customCards.length,mist:Object.keys(m.mistakes)}));
console.log('legacy card 강 resolvable:', !!cur.cards['v:강'], cur.cards['v:강'].source);
console.log('garbage →', JSON.stringify(api.sanitizeState({srs:'x',completedLessons:5,settings:{drill:{targets:['nope']}}}).settings));
for(let i=0;i<4;i++){const p=api.makeParticleItem(); console.log('particle',p.tpl,'→',p.answers[0],'|',p.options.join(' / '));}
console.log('template valid:', api.validateUnit(api.UNIT_TEMPLATE));
console.log('bad json:', api.parseUnitsJson('{bad').errors[0].slice(0,40));
