const fs=require('fs');const dir=require('path').join(__dirname,'..','parts')+'/';
const src=['10_curriculum_full.jsx','15_hanja_data.jsx','16_game_data.jsx','20_hangul_data.jsx','30_core.jsx'].map(f=>fs.readFileSync(dir+f,'utf8')).join('\n');
const api=new Function(src+'\nreturn {conjugate,DRILL_WORDS,targetApplies,conjDistractors,DRILL_TARGETS};')();
const W=Object.fromEntries(api.DRILL_WORDS.map(w=>[w.dict,w]));
const exp={
 modifier:{'예쁘다':'예쁜','비싸다':'비싼','작다':'작은','좋다':'좋은','많다':'많은','길다':'긴','멀다':'먼','덥다':'더운','맵다':'매운','맛있다':'맛있는','재미있다':'재미있는','피곤하다':'피곤한','다르다':'다른','크다':'큰','괜찮다':'괜찮은','가깝다':'가까운','좁다':'좁은','높다':'높은','먹다':'먹는','가다':'가는','살다':'사는','만들다':'만드는','듣다':'듣는','돕다':'돕는','있다':'있는','알다':'아는','짓다':'짓는','하다':'하는'},
 suggest:{'가다':'갈까요?','먹다':'먹을까요?','만들다':'만들까요?','듣다':'들을까요?','돕다':'도울까요?','짓다':'지을까요?','하다':'할까요?','보다':'볼까요?','앉다':'앉을까요?'},
 must:{'가다':'가야 돼요','먹다':'먹어야 돼요','하다':'해야 돼요','듣다':'들어야 돼요','돕다':'도와야 돼요','쓰다':'써야 돼요','공부하다':'공부해야 돼요','일어나다':null,'마시다':'마셔야 돼요','부르다':'불러야 돼요','있다':'있어야 돼요'},
 tried:{'먹다':'먹어 본 적이 있어요','가다':'가 본 적이 있어요','하다':'해 본 적이 있어요','듣다':'들어 본 적이 있어요','보다':'본 적이 있어요','살다':'살아 본 적이 있어요','타다':'타 본 적이 있어요','입다':'입어 본 적이 있어요','배우다':'배워 본 적이 있어요'},
};
let n=0,bad=0;
for(const [t,m] of Object.entries(exp)) for(const [d,e] of Object.entries(m)){ if(!e||!W[d]) continue; n++; const g=api.conjugate(W[d],t).forms[0]; if(g!==e){bad++;console.log('MISMATCH',t,d,g,'expected',e);} }
console.log(`new drill targets: ${n-bad}/${n} correct`);
console.log('applies: modifier/덥다',api.targetApplies(W['덥다'],'modifier'),'| must/덥다',api.targetApplies(W['덥다'],'must'),'| suggest/있다',api.targetApplies(W['있다'],'suggest'),'| tried/모르다',api.targetApplies(W['모르다'],'tried'));
for(const [d,t] of [['덥다','modifier'],['살다','modifier'],['맛있다','modifier'],['듣다','suggest'],['먹다','must'],['가다','tried']]){const a=api.conjugate(W[d],t).forms; console.log(d,t,a[0],'|',api.conjDistractors(W[d],t,a).join(' / '));}
// total distinct drill items
let items=0; for(const w of api.DRILL_WORDS) for(const tg of api.DRILL_TARGETS) if(api.targetApplies(w,tg.id)) items++;
console.log('drill items available:', items, 'across', api.DRILL_TARGETS.length, 'endings');
