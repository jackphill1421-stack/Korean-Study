const fs=require('fs');const dir=require('path').join(__dirname,'..','parts')+'/';
const src=['10_curriculum_full.jsx','15_hanja_data.jsx','16_game_data.jsx','20_hangul_data.jsx','30_core.jsx'].map(f=>fs.readFileSync(dir+f,'utf8')).join('\n');
const api=new Function(src+'\nreturn {sanitizeState,buildCurriculum,lookupWord,HANJA_COMBOS};')();
const s=api.sanitizeState({version:2,xp:10,hanja:{explored:['學','zz',5,'學'],combos:['學+p:校','bad'],decoded:['국산','nope']}});
console.log(JSON.stringify(s.hanja));
const v1=api.sanitizeState({xp:3}); console.log('v1 hanja', JSON.stringify(v1.hanja));
const c=api.buildCurriculum([]); for (const w of ['학생','부동산','심장병','물병','병원에','수영장에서']) console.log(w, JSON.stringify(api.lookupWord(w,c.dict)));
