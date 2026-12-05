
// ─────────────── Constants & small helpers ───────────────
const STORAGE_KEY = "korean_app_v1"; // unchanged since v1 so existing progress is found
const STATE_VERSION = 2;
const LEGACY_V1_LESSON_IDS = new Set(["u1-l1", "u1-l2", "u1-l3", "u2-l1", "u2-l2", "u2-l3", "u3-l1", "u3-l2", "u3-l3"]);
const DAY_MS = 86400000;
const APP_VERSION = "2.7.0"; // shown in Settings; bump on every release
const FONT = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif';
const HANGUL_RE = /[가-힣ㄱ-ㅎㅏ-ㅣ]/;
const HANGUL_SPLIT = /([가-힣ㄱ-ㅎㅏ-ㅣ]+)/;

const pad2 = (n) => String(n).padStart(2, "0");
const todayStr = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const daysBetween = (a, b) => Math.round((parseDay(b) - parseDay(a)) / DAY_MS);
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const uniq = (arr) => [...new Set(arr)];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
const normKo = (s) => String(s || "").replace(/[\s.,?!~·]/g, "");

// ─────────────── Hangul composition ───────────────
const JAMO_L = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const JAMO_V = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const JAMO_T = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
function decompose(ch) {
  const c = String(ch).charCodeAt(0) - 0xac00;
  if (c < 0 || c > 11171) return null;
  return { l: Math.floor(c / 588), v: Math.floor((c % 588) / 28), t: c % 28 };
}
const compose = (l, v, t = 0) => String.fromCharCode(0xac00 + l * 588 + v * 28 + t);
const tIndex = (j) => JAMO_T.indexOf(j);
const vIndex = (j) => JAMO_V.indexOf(j);
const lastSyl = (s) => s.slice(-1);
const headOf = (s) => s.slice(0, -1);
const withFinal = (syl, j) => { const d = decompose(syl); return compose(d.l, d.v, tIndex(j)); };
const withVowel = (syl, j) => { const d = decompose(syl); return compose(d.l, vIndex(j), d.t); };
const vowelOf = (syl) => JAMO_V[decompose(syl).v];
const finalOf = (syl) => JAMO_T[decompose(syl).t];
const hasBatchim = (word) => { const d = decompose(lastSyl(word)); return !!(d && d.t); };
const BRIGHT = new Set(["ㅏ", "ㅑ", "ㅗ"]);

// ─────────────── Romanization (Revised Romanization, with the main sound changes) ───────────────
const RR_I = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"];
const RR_V = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"];
const RR_CODA = ["", "k", "k", "k", "n", "n", "n", "t", "l", "k", "m", "l", "l", "l", "p", "l", "m", "p", "p", "t", "t", "ng", "t", "t", "k", "t", "p", "t"];
// final index → [final that stays, initial that moves over] when the next syllable starts with silent ㅇ
const LIAISON = { 1: [0, 0], 2: [0, 1], 3: [1, 9], 4: [0, 2], 5: [4, 12], 6: [4, 11], 7: [0, 3], 8: [0, 5], 9: [8, 0], 10: [8, 6], 11: [8, 7], 12: [8, 9], 13: [8, 16], 14: [8, 17], 15: [8, 11], 16: [0, 6], 17: [0, 7], 18: [17, 9], 19: [0, 9], 20: [0, 10], 22: [0, 12], 23: [0, 14], 24: [0, 15], 25: [0, 16], 26: [0, 17], 27: [0, 11] };
function romanizeWord(word) {
  const syl = [...word].map((ch) => decompose(ch) || { raw: ch });
  for (let i = 0; i < syl.length - 1; i++) {
    const a = syl[i], b = syl[i + 1];
    if (a.raw || b.raw || !a.t) continue;
    if (b.l === 11 && a.t !== 21 && LIAISON[a.t]) { // liaison (+ palatalization)
      let [stay, move] = LIAISON[a.t];
      if (b.v === 20 && a.t === 7) move = 12;
      if (b.v === 20 && a.t === 25) move = 14;
      a.t = stay; b.l = move;
    } else if ([27, 6, 15].includes(a.t) && [0, 3, 12, 9].includes(b.l)) { // ㅎ + ㄱㄷㅈ → aspirated; ㅎ + ㅅ → ㅆ
      b.l = { 0: 15, 3: 16, 12: 14, 9: 10 }[b.l];
      a.t = a.t === 27 ? 0 : a.t === 6 ? 4 : 8;
    } else if (b.l === 18 && ["k", "t", "p"].includes(RR_CODA[a.t])) { // stop + ㅎ → aspirated
      b.l = { k: 15, t: 16, p: 17 }[RR_CODA[a.t]];
      a.t = 0;
    }
  }
  for (let i = 0; i < syl.length - 1; i++) {
    const a = syl[i], b = syl[i + 1];
    if (a.raw || b.raw) continue;
    const coda = RR_CODA[a.t];
    if (b.l === 5) { // ㄹ assimilation
      if (coda === "n") a.t = 8;
      else if (coda === "m" || coda === "ng") b.l = 2;
      else if (coda === "k" || coda === "p") b.l = 2;
    }
    if (RR_CODA[a.t] === "l" && b.l === 2) b.l = 5;
    if (b.l === 2 || b.l === 6) { // nasalization
      const c = RR_CODA[a.t];
      if (c === "k") a.t = 21; else if (c === "t") a.t = 4; else if (c === "p") a.t = 16;
    }
  }
  let out = "";
  syl.forEach((s, i) => {
    if (s.raw) { out += s.raw; return; }
    let ini = RR_I[s.l];
    const prev = syl[i - 1];
    if (s.l === 5) ini = prev && !prev.raw && RR_CODA[prev.t] === "l" ? "l" : "r";
    out += ini + RR_V[s.v] + RR_CODA[s.t];
  });
  return out;
}
const romanize = (text) => String(text || "").split(/(\s+)/).map((w) => (/\s/.test(w) ? w : romanizeWord(w))).join("");

// ─────────────── Conjugation engine ───────────────
// cls: undefined = regular · "b" ㅂ-irregular (덥다 → 더워요) · "bwa" 돕다/곱다 (→ 도와요)
//      "d" ㄷ-irregular (듣다 → 들어요) · "s" ㅅ-irregular (짓다 → 지어요) · "reu" 르-irregular (모르다 → 몰라요)
// noun: for noun+하다 verbs, the noun (negation goes 공부 안 해요). no: targets that don't apply.
const DRILL_WORDS = [
  { dict: "가다", en: "to go", pos: "verb" },
  { dict: "오다", en: "to come", pos: "verb" },
  { dict: "먹다", en: "to eat", pos: "verb" },
  { dict: "마시다", en: "to drink", pos: "verb" },
  { dict: "보다", en: "to see, watch", pos: "verb" },
  { dict: "하다", en: "to do", pos: "verb" },
  { dict: "공부하다", en: "to study", pos: "verb", noun: "공부" },
  { dict: "일하다", en: "to work", pos: "verb", noun: "일" },
  { dict: "운동하다", en: "to exercise", pos: "verb", noun: "운동" },
  { dict: "요리하다", en: "to cook", pos: "verb", noun: "요리" },
  { dict: "좋아하다", en: "to like", pos: "verb" },
  { dict: "자다", en: "to sleep", pos: "verb" },
  { dict: "읽다", en: "to read", pos: "verb" },
  { dict: "쓰다", en: "to write; to use", pos: "verb" },
  { dict: "배우다", en: "to learn", pos: "verb" },
  { dict: "가르치다", en: "to teach", pos: "verb" },
  { dict: "만나다", en: "to meet", pos: "verb" },
  { dict: "사다", en: "to buy", pos: "verb" },
  { dict: "팔다", en: "to sell", pos: "verb" },
  { dict: "앉다", en: "to sit", pos: "verb" },
  { dict: "살다", en: "to live", pos: "verb" },
  { dict: "만들다", en: "to make", pos: "verb" },
  { dict: "놀다", en: "to play, hang out", pos: "verb" },
  { dict: "알다", en: "to know", pos: "verb", no: ["negative", "suggest", "tried"] },
  { dict: "모르다", en: "to not know", pos: "verb", cls: "reu", no: ["negative", "want", "please", "must", "suggest", "tried"] },
  { dict: "부르다", en: "to sing; to call", pos: "verb", cls: "reu" },
  { dict: "듣다", en: "to listen", pos: "verb", cls: "d" },
  { dict: "걷다", en: "to walk", pos: "verb", cls: "d" },
  { dict: "묻다", en: "to ask", pos: "verb", cls: "d" },
  { dict: "돕다", en: "to help", pos: "verb", cls: "bwa" },
  { dict: "기다리다", en: "to wait", pos: "verb" },
  { dict: "주다", en: "to give", pos: "verb" },
  { dict: "쉬다", en: "to rest", pos: "verb" },
  { dict: "보내다", en: "to send", pos: "verb" },
  { dict: "입다", en: "to wear (clothes)", pos: "verb" },
  { dict: "씻다", en: "to wash", pos: "verb" },
  { dict: "짓다", en: "to build; to make (a name, rice)", pos: "verb", cls: "s" },
  { dict: "낫다", en: "to get better (recover)", pos: "verb", cls: "s", no: ["tried"] },
  { dict: "타다", en: "to ride, take (transport)", pos: "verb" },
  { dict: "있다", en: "to exist; to have", pos: "verb", no: ["negative", "want", "please", "suggest", "tried"] },
  { dict: "없다", en: "to not exist; to not have", pos: "verb", no: ["negative", "want", "please", "suggest", "tried"] },
  { dict: "좋다", en: "to be good", pos: "adj" },
  { dict: "크다", en: "to be big", pos: "adj" },
  { dict: "작다", en: "to be small", pos: "adj" },
  { dict: "많다", en: "to be many, a lot", pos: "adj" },
  { dict: "비싸다", en: "to be expensive", pos: "adj" },
  { dict: "싸다", en: "to be cheap", pos: "adj" },
  { dict: "예쁘다", en: "to be pretty", pos: "adj" },
  { dict: "바쁘다", en: "to be busy", pos: "adj" },
  { dict: "아프다", en: "to hurt; to be sick", pos: "adj" },
  { dict: "기쁘다", en: "to be glad", pos: "adj" },
  { dict: "슬프다", en: "to be sad", pos: "adj" },
  { dict: "덥다", en: "to be hot (weather)", pos: "adj", cls: "b" },
  { dict: "춥다", en: "to be cold (weather)", pos: "adj", cls: "b" },
  { dict: "맵다", en: "to be spicy", pos: "adj", cls: "b" },
  { dict: "쉽다", en: "to be easy", pos: "adj", cls: "b" },
  { dict: "어렵다", en: "to be difficult", pos: "adj", cls: "b" },
  { dict: "가깝다", en: "to be near", pos: "adj", cls: "b" },
  { dict: "좁다", en: "to be narrow", pos: "adj" },
  { dict: "맛있다", en: "to be delicious", pos: "adj", no: ["negative"] },
  { dict: "재미있다", en: "to be fun", pos: "adj", no: ["negative"] },
  { dict: "피곤하다", en: "to be tired", pos: "adj" },
  { dict: "따뜻하다", en: "to be warm", pos: "adj" },
  { dict: "괜찮다", en: "to be okay", pos: "adj" },
  { dict: "다르다", en: "to be different", pos: "adj", cls: "reu" },
  { dict: "빠르다", en: "to be fast", pos: "adj", cls: "reu" },
  { dict: "멀다", en: "to be far", pos: "adj" },
  { dict: "길다", en: "to be long", pos: "adj" },
  { dict: "높다", en: "to be high, tall", pos: "adj" },
];

const DRILL_TARGETS = [
  { id: "present", label: "Present · polite", hint: "-아요/어요 (해요체)" },
  { id: "past", label: "Past · polite", hint: "-았어요/었어요" },
  { id: "future", label: "Future", hint: "-(으)ㄹ 거예요" },
  { id: "want", label: "Want to", hint: "-고 싶어요", verbsOnly: true },
  { id: "formal", label: "Present · formal", hint: "-ㅂ니다/습니다 (합니다체)" },
  { id: "casual", label: "Present · casual", hint: "-아/어 (반말)" },
  { id: "negative", label: "Negative", hint: "안 + present" },
  { id: "please", label: "Please do", hint: "-(으)세요", verbsOnly: true },
  { id: "modifier", label: "Before a noun", hint: "-(으)ㄴ / -는 (Unit 10)" },
  { id: "suggest", label: "Shall we?", hint: "-(으)ㄹ까요? (Unit 11)", verbsOnly: true },
  { id: "must", label: "Have to", hint: "-아/어야 돼요 (Unit 11)", verbsOnly: true },
  { id: "tried", label: "Have tried", hint: "-아/어 본 적이 있어요 (Unit 11)", verbsOnly: true },
];
const TARGET_BY_ID = Object.fromEntries(DRILL_TARGETS.map((t) => [t.id, t]));

const CLASS_LABEL = { b: "ㅂ irregular", bwa: "ㅂ irregular (→ 와)", d: "ㄷ irregular", s: "ㅅ irregular", reu: "르 irregular" };
const PLEASE_OVERRIDE = {
  "먹다": { forms: ["드세요", "먹으세요"], note: "For eating and drinking, Koreans use the honorific verb 드시다: 드세요. 먹으세요 is grammatical but sounds blunt." },
  "마시다": { forms: ["드세요", "마시세요"], note: "For eating and drinking, Koreans use the honorific verb 드시다: 드세요." },
  "자다": { forms: ["주무세요", "자세요"], note: "Sleeping has its own honorific verb, 주무시다: 안녕히 주무세요 = good night." },
  "돕다": { forms: ["도와주세요", "도우세요"], note: "“Please help” is said with -아 주세요 (do it for me): 도와 + 주세요. 도우세요 is grammatical but rare." },
};

const stemOf = (w) => w.dict.slice(0, -1);
const isHada = (w) => lastSyl(stemOf(w)) === "하";

// The 아/어 form (infinitive) that present, past and casual are built on.
function infinitive(w, clsOverride) {
  const s = stemOf(w);
  const cls = clsOverride === undefined ? w.cls : clsOverride;
  const last = lastSyl(s);
  const head = headOf(s);
  const d = decompose(last);
  const v = JAMO_V[d.v];
  const t = JAMO_T[d.t];
  if (last === "하") return { form: head + "해", note: "하다 verbs: 하 → 해 (the one big irregular class)." };
  if (cls === "b") return { form: head + compose(d.l, d.v) + "워", note: `ㅂ irregular: the ㅂ of ${s} turns into 우 before a vowel, and 우 + 어 contracts to 워.` };
  if (cls === "bwa") return { form: head + compose(d.l, d.v) + "와", note: "돕다 and 곱다 are the two ㅂ verbs where ㅂ turns into 오, and 오 + 아 → 와." };
  if (cls === "d") {
    const st = head + compose(d.l, d.v, tIndex("ㄹ"));
    const suf = BRIGHT.has(v) ? "아" : "어";
    return { form: st + suf, note: `ㄷ irregular: ㄷ turns into ㄹ before a vowel (${s} → ${st}), then ${suf}.` };
  }
  if (cls === "s") {
    const st = head + compose(d.l, d.v);
    const suf = BRIGHT.has(v) ? "아" : "어";
    return { form: st + suf, note: `ㅅ irregular: ㅅ drops before a vowel (${s} → ${st}), and the vowels do NOT contract: ${st}${suf}.` };
  }
  if (cls === "reu") {
    const prev = lastSyl(head);
    const pd = decompose(prev);
    const pv = JAMO_V[pd.v];
    const prevL = compose(pd.l, pd.v, tIndex("ㄹ"));
    const suf = BRIGHT.has(pv) ? "라" : "러";
    return { form: headOf(head) + prevL + suf, note: `르 irregular: the ㅡ of 르 drops and an extra ㄹ attaches to the syllable before (${prev} → ${prevL}). Its vowel ${pv} is ${BRIGHT.has(pv) ? "bright → 라" : "not ㅏ/ㅗ → 러"}.` };
  }
  if (t) {
    const suf = BRIGHT.has(v) ? "아" : "어";
    return { form: s + suf, note: `The stem ends in a consonant and its last vowel is ${v} — ${BRIGHT.has(v) ? "bright (ㅏ/ㅗ) → 아" : "not ㅏ/ㅗ → 어"}.` };
  }
  switch (v) {
    case "ㅏ": return { form: s, note: "Stem ends in ㅏ: 아 + 아 merge into one." };
    case "ㅓ": case "ㅕ": return { form: s, note: `Stem ends in ${v}: the 어 is absorbed.` };
    case "ㅐ": case "ㅔ": return { form: s, note: `Stem ends in ${v}: the 어 is absorbed (${s}어 → ${s}).` };
    case "ㅗ": return { form: head + withVowel(last, "ㅘ"), note: "ㅗ + 아 contracts to ㅘ." };
    case "ㅜ": return { form: head + withVowel(last, "ㅝ"), note: "ㅜ + 어 contracts to ㅝ." };
    case "ㅣ": return { form: head + withVowel(last, "ㅕ"), note: "ㅣ + 어 contracts to ㅕ." };
    case "ㅚ": return { form: head + withVowel(last, "ㅙ"), note: "ㅚ + 어 contracts to ㅙ (되 → 돼)." };
    case "ㅡ": {
      const prev = head ? lastSyl(head) : null;
      const pv = prev ? vowelOf(prev) : null;
      const nv = pv && BRIGHT.has(pv) ? "ㅏ" : "ㅓ";
      return { form: head + withVowel(last, nv), note: prev ? `ㅡ drops. The vowel before it (${pv}) is ${BRIGHT.has(pv) ? "bright → 아" : "not ㅏ/ㅗ → 어"}.` : "ㅡ drops; a one-syllable ㅡ stem takes 어." };
    }
    default: return { form: s + "어", note: `Stem ends in ${v}: add 어 with no contraction.` };
  }
}

function conjugate(w, target, clsOverride) {
  const s = stemOf(w);
  const cls = clsOverride === undefined ? w.cls : clsOverride;
  const last = lastSyl(s);
  const head = headOf(s);
  const d = decompose(last);
  const t = JAMO_T[d.t];
  const inf = () => infinitive(w, clsOverride);
  switch (target) {
    case "present": { const i = inf(); return { forms: [i.form + "요"], steps: [i.note, `${i.form} + 요 → ${i.form}요`] }; }
    case "casual": { const i = inf(); return { forms: [i.form], steps: [i.note, `반말 drops the 요: ${i.form}요 → ${i.form}`] }; }
    case "past": {
      const i = inf();
      const f = headOf(i.form) + withFinal(lastSyl(i.form), "ㅆ") + "어요";
      return { forms: [f], steps: [i.note, `Past: add ㅆ to the 아/어 form (${i.form} → ${headOf(i.form)}${withFinal(lastSyl(i.form), "ㅆ")}), then 어요.`] };
    }
    case "future": {
      let f; let why;
      if (cls === "b" || cls === "bwa") { f = head + compose(d.l, d.v) + "울 거예요"; why = "ㅂ irregular: ㅂ → 우 before the vowel of (으)ㄹ, giving 울."; }
      else if (cls === "d") { f = head + compose(d.l, d.v, tIndex("ㄹ")) + "을 거예요"; why = "ㄷ irregular: ㄷ → ㄹ before a vowel, then the consonant form 을."; }
      else if (cls === "s") { f = head + compose(d.l, d.v) + "을 거예요"; why = "ㅅ irregular: ㅅ drops but the stem still takes 을 (no merging)."; }
      else if (!t) { f = head + compose(d.l, d.v, tIndex("ㄹ")) + " 거예요"; why = "Vowel stem → ㄹ joins the last syllable as a final."; }
      else if (t === "ㄹ") { f = s + " 거예요"; why = "ㄹ stem → it already ends in ㄹ, so nothing is added."; }
      else { f = s + "을 거예요"; why = "Consonant stem → add 을."; }
      return { forms: [f], steps: [why, `-(으)ㄹ 거예요 = “will / going to”${w.pos === "adj" ? " (with adjectives: “will probably be”)" : ""}.`] };
    }
    case "want": return { forms: [s + "고 싶어요"], steps: ["-고 싶어요 attaches straight to the stem — no harmony, no irregular changes.", `${s} + 고 싶어요`] };
    case "formal": {
      let f; let why;
      if (["b", "bwa", "d", "s"].includes(cls)) { f = s + "습니다"; why = `Consonant stem → 습니다. (Irregular stems only change before vowels; 습 starts with a consonant.)`; }
      else if (!t) { f = head + compose(d.l, d.v, tIndex("ㅂ")) + "니다"; why = "Vowel stem → ㅂ joins the last syllable, then 니다."; }
      else if (t === "ㄹ") { f = head + compose(d.l, d.v, tIndex("ㅂ")) + "니다"; why = "ㄹ stem → ㄹ drops before ㅂ, then ㅂ니다."; }
      else { f = s + "습니다"; why = "Consonant stem → 습니다."; }
      return { forms: [f], steps: [why] };
    }
    case "negative": {
      const p = conjugate(w, "present", clsOverride).forms[0];
      if (w.noun) return { forms: [`${w.noun} 안 해요`], steps: [`Noun + 하다 verbs put 안 right before 하다: ${w.noun} 안 해요 (not 안 ${w.noun}해요).`] };
      return { forms: [`안 ${p}`], steps: ["Short negation: 안 + the present form.", `안 + ${p}`] };
    }
    case "please": {
      if (PLEASE_OVERRIDE[w.dict] && clsOverride === undefined) return { forms: PLEASE_OVERRIDE[w.dict].forms, steps: [PLEASE_OVERRIDE[w.dict].note] };
      let f; let why;
      if (cls === "b" || cls === "bwa") { f = head + compose(d.l, d.v) + "우세요"; why = "ㅂ irregular: ㅂ → 우, then 세요."; }
      else if (cls === "d") { f = head + compose(d.l, d.v, tIndex("ㄹ")) + "으세요"; why = "ㄷ irregular: ㄷ → ㄹ before 으, then 으세요."; }
      else if (cls === "s") { f = head + compose(d.l, d.v) + "으세요"; why = "ㅅ irregular: ㅅ drops, but 으 stays."; }
      else if (!t) { f = s + "세요"; why = "Vowel stem → 세요."; }
      else if (t === "ㄹ") { f = head + compose(d.l, d.v) + "세요"; why = "ㄹ stem → ㄹ drops before ㅅ, then 세요."; }
      else { f = s + "으세요"; why = "Consonant stem → 으세요."; }
      return { forms: [f], steps: [why, "-(으)세요 = a polite request (“please …”), with honorific respect for the listener."] };
    }
    case "modifier": {
      let f; let why;
      if (w.pos === "adj") {
        if (/(있|없)다$/.test(w.dict)) { f = s + "는"; why = "Words built on 있다/없다 take 는, even though they’re adjectives."; }
        else if (cls === "b" || cls === "bwa") { f = head + compose(d.l, d.v) + "운"; why = "ㅂ irregular: -(으)ㄴ starts with a vowel sound, so ㅂ → 우, then ㄴ: 운."; }
        else if (!t) { f = head + compose(d.l, d.v, tIndex("ㄴ")); why = "Vowel stem → ㄴ joins the last syllable."; }
        else if (t === "ㄹ") { f = head + compose(d.l, d.v, tIndex("ㄴ")); why = "ㄹ stem → ㄹ drops, then ㄴ."; }
        else { f = s + "은"; why = "Consonant stem → 은."; }
        return { forms: [f], steps: [why, "Adjectives modify nouns with -(으)ㄴ (a present state): ___ + noun."] };
      }
      if (t === "ㄹ") { f = head + compose(d.l, d.v) + "는"; why = "ㄹ stem → ㄹ drops before ㄴ, then 는."; }
      else { f = s + "는"; why = "Verbs in the present take 는 directly on the stem — no irregular changes (는 starts with a consonant)."; }
      return { forms: [f], steps: [why, "Present verb modifier: “the noun that is ___-ing” (past would be -(으)ㄴ, future -(으)ㄹ)."] };
    }
    case "suggest": {
      const fut = conjugate(w, "future", clsOverride);
      const base = fut.forms[0].replace(/ 거예요$/, "");
      return { forms: [`${base}까요?`], steps: [fut.steps[0], "-(으)ㄹ까요? uses the same (으)ㄹ as the future: “shall we …?”"] };
    }
    case "must": {
      const i = inf();
      return { forms: [`${i.form}야 돼요`, `${i.form}야 해요`], steps: [i.note, `아/어 form + 야 돼요 (or 야 해요): ${i.form} + 야 돼요.`] };
    }
    case "tried": {
      if (w.dict === "보다") return { forms: ["본 적이 있어요", "봐 본 적이 있어요"], steps: ["For seeing/watching itself, use 보다 directly: 본 (past modifier) + 적이 있어요."] };
      const i = inf();
      return { forms: [`${i.form} 본 적이 있어요`], steps: [i.note, `아/어 form + 보다 (try) → ${i.form} 보다; past modifier 본 + 적 (occasion) + 이 있어요.`] };
    }
    default: return { forms: [], steps: [] };
  }
}

function targetApplies(w, target) {
  const tg = TARGET_BY_ID[target];
  if (!tg) return false;
  if (tg.verbsOnly && w.pos !== "verb") return false;
  return !(w.no || []).includes(target);
}

function conjDistractors(w, target, answerForms) {
  const answers = new Set(answerForms.map(normKo));
  const ok = (f) => f && HANGUL_RE.test(f) && !/[ㄱ-ㅎㅏ-ㅣ]/.test(f) && !answers.has(normKo(f));
  const primary = []; // the mistakes a learner actually makes with this verb + ending
  const add = (f) => { if (ok(f)) primary.push(f); };
  if (w.cls) add(conjugate(w, target, null).forms[0]); // treating an irregular as regular
  const s = stemOf(w);
  const raw = (suf) => s + suf;
  if (target === "present") { add(raw("어요")); add(raw("아요")); }
  if (target === "past") { add(raw("었어요")); add(raw("았어요")); }
  if (target === "casual") { add(raw("어")); add(raw("아")); }
  if (target === "formal") { add(hasBatchim(s) ? raw("니다") : raw("습니다")); add(raw("습니다")); }
  if (target === "future") { add(raw("을 거예요")); add(raw(" 거예요")); }
  if (target === "want") { add(raw("어 싶어요")); add(conjugate(w, "present").forms[0].replace(/요$/, "") + "고 싶어요"); }
  if (target === "negative") { add(`${conjugate(w, "present").forms[0]} 안`); if (w.noun) add(`안 ${w.noun}해요`); }
  if (target === "please") { add(raw("으세요")); add(raw("세요")); }
  if (target === "modifier") { add(raw("은")); add(raw("는")); add(conjugate(w, "present").forms[0].replace(/요$/, "")); }
  if (target === "suggest") { add(raw("을까요?")); add(conjugate(w, "present").forms[0].replace(/요$/, "") + "까요?"); }
  if (target === "must") { add(raw("어야 돼요")); add(raw("아야 돼요")); add(conjugate(w, "must").forms[0].replace("돼요", "되요")); }
  if (target === "tried") { add(raw("은 적이 있어요")); add(conjugate(w, "present").forms[0].replace(/요$/, "") + " 본 적을 있어요"); }
  const others = DRILL_TARGETS.filter((tg) => tg.id !== target && targetApplies(w, tg.id)).map((tg) => conjugate(w, tg.id).forms[0]).filter(ok);
  return uniq([...uniq(primary).slice(0, 2), ...shuffle(others)]).filter((f) => !answers.has(normKo(f))).slice(0, 3);
}

// Particle drill
const PARTICLE_NOUNS = [
  { ko: "책", en: "book" }, { ko: "사과", en: "apple" }, { ko: "커피", en: "coffee" }, { ko: "물", en: "water" },
  { ko: "가방", en: "bag" }, { ko: "우유", en: "milk" }, { ko: "의자", en: "chair" }, { ko: "빵", en: "bread" },
  { ko: "시계", en: "watch" }, { ko: "카메라", en: "camera" }, { ko: "김치", en: "kimchi" }, { ko: "옷", en: "clothes" },
  { ko: "꽃", en: "flower" }, { ko: "고양이", en: "cat" }, { ko: "강아지", en: "puppy" }, { ko: "우산", en: "umbrella" },
  { ko: "선생님", en: "teacher", person: true }, { ko: "학생", en: "student", person: true }, { ko: "의사", en: "doctor", person: true },
  { ko: "친구", en: "friend", person: true }, { ko: "회사원", en: "office worker", person: true }, { ko: "가수", en: "singer", person: true },
];
const PARTICLE_FUNCS = [
  { id: "topic", label: "Topic", hint: "은/는 — “as for …”", tpl: (n) => (n.person ? "___ 한국 사람이에요." : "___ 어디에 있어요?"), en: (n) => (n.person ? `The ${n.en} is Korean.` : `Where is the ${n.en}? (the one we were talking about)`) },
  { id: "subject", label: "Subject", hint: "이/가 — new info", tpl: () => "___ 있어요.", en: (n) => `There is a ${n.en}. / I have a ${n.en}.` },
  { id: "object", label: "Object", hint: "을/를 — acted on", tpl: () => "___ 좋아해요.", en: (n) => `I like the ${n.en}.` },
  { id: "copula", label: "It is …", hint: "이에요/예요", tpl: (n) => (n.person ? "저는 ___." : "이거 ___."), en: (n) => (n.person ? `I am a ${n.en}.` : `This is a ${n.en}.`) },
  { id: "notCopula", label: "It isn’t …", hint: "이/가 아니에요", tpl: (n) => (n.person ? "저는 ___ 아니에요." : "이거 ___ 아니에요."), en: (n) => (n.person ? `I am not a ${n.en}.` : `This is not a ${n.en}.`) },
];
const PARTICLE_FUNC_BY_ID = Object.fromEntries(PARTICLE_FUNCS.map((f) => [f.id, f]));
const PRONOUN_ITEMS = [
  { ko: "저", en: "I", func: "subject", answer: "제가", tpl: "___ 의사예요.", sentenceEn: "I am the doctor. (answering “who?”)", why: "저 + 가 always merges into 제가 — 저가 doesn’t exist." },
  { ko: "누구", en: "who", func: "subject", answer: "누가", tpl: "___ 의사예요?", sentenceEn: "Who is the doctor?", why: "누구 + 가 always merges into 누가." },
  { ko: "저", en: "I", func: "object", answer: "저를", tpl: "___ 알아요?", sentenceEn: "Do you know me?", why: "저 ends in a vowel → 를. No merging with the object marker." },
  { ko: "누구", en: "who", func: "object", answer: "누구를", tpl: "___ 만나요?", sentenceEn: "Who are you meeting?", why: "누구 ends in a vowel → 를. Only the subject form merges (누가)." },
  { ko: "저", en: "I", func: "topic", answer: "저는", tpl: "___ 학생이에요.", sentenceEn: "I am a student.", why: "저 ends in a vowel → 는." },
];
function particleForm(noun, func) {
  const c = hasBatchim(noun);
  switch (func) {
    case "topic": return noun + (c ? "은" : "는");
    case "subject": return noun + (c ? "이" : "가");
    case "object": return noun + (c ? "을" : "를");
    case "copula": return noun + (c ? "이에요" : "예요");
    case "notCopula": return noun + (c ? "이" : "가");
    default: return noun;
  }
}
function wrongAllomorph(noun, func) {
  const c = hasBatchim(noun);
  switch (func) {
    case "topic": return noun + (c ? "는" : "은");
    case "subject": case "notCopula": return noun + (c ? "가" : "이");
    case "object": return noun + (c ? "를" : "을");
    case "copula": return noun + (c ? "예요" : "이에요");
    default: return noun;
  }
}
function makeParticleItem() {
  if (Math.random() < 0.15) {
    const p = pick(PRONOUN_ITEMS);
    const naive = p.func === "subject" ? p.ko + "가" : p.func === "object" ? p.ko + "을" : p.ko + "은";
    const opts = uniq([p.answer, naive, particleForm(p.ko, p.func === "subject" ? "topic" : "subject"), p.ko + "의"]).filter(Boolean);
    return {
      id: `part:${p.ko}:${p.func}`, kind: "particle", word: p.ko, wordEn: p.en, func: p.func, tpl: p.tpl, sentenceEn: p.sentenceEn,
      answers: [p.answer], options: shuffle(opts.slice(0, 4)), steps: [p.why],
    };
  }
  const n = pick(PARTICLE_NOUNS);
  const f = pick(PARTICLE_FUNCS);
  const answer = particleForm(n.ko, f.id);
  const fin = finalOf(lastSyl(n.ko));
  const others = PARTICLE_FUNCS.filter((x) => x.id !== f.id && particleForm(n.ko, x.id) !== answer).map((x) => particleForm(n.ko, x.id));
  const opts = uniq([answer, wrongAllomorph(n.ko, f.id), ...shuffle(others)]).slice(0, 4);
  const sound = fin ? `a consonant (${fin})` : "a vowel";
  const extra = {
    topic: "Topic marker: 은 after a consonant, 는 after a vowel.",
    subject: "있어요 marks what exists as the subject: 이 after a consonant, 가 after a vowel.",
    object: "좋아해요 takes an object: 을 after a consonant, 를 after a vowel.",
    copula: "The copula glues onto the noun: 이에요 after a consonant, 예요 after a vowel.",
    notCopula: "아니에요 takes the noun as subject: 이 after a consonant, 가 after a vowel.",
  }[f.id];
  return {
    id: `part:${n.ko}:${f.id}`, kind: "particle", word: n.ko, wordEn: n.en, func: f.id, tpl: f.tpl(n), sentenceEn: f.en(n),
    answers: [answer], options: shuffle(opts), steps: [`${n.ko} ends in ${sound}.`, extra],
  };
}

// ─────────────── Curriculum building, validation, dictionary ───────────────
const VALID_Q_TYPES = new Set(["build", "listen", "fill", "choice"]);
function validateUnit(u, where = "Unit") {
  const errs = [];
  if (!isObj(u)) return [`${where}: must be an object.`];
  const name = typeof u.id === "string" && u.id ? `${where} “${u.id}”` : where;
  if (typeof u.id !== "string" || !u.id.trim()) errs.push(`${where}: missing "id".`);
  if (typeof u.title !== "string" || !u.title.trim()) errs.push(`${name}: missing "title".`);
  if (!Array.isArray(u.lessons) || !u.lessons.length) { errs.push(`${name}: "lessons" must be a non-empty array.`); return errs; }
  if (u.glossary !== undefined && !Array.isArray(u.glossary)) errs.push(`${name}: "glossary" must be an array.`);
  const seen = new Set();
  u.lessons.forEach((l, li) => {
    const lw = `${name}, lesson ${li + 1}`;
    if (!isObj(l)) { errs.push(`${lw}: must be an object.`); return; }
    if (typeof l.id !== "string" || !l.id.trim()) errs.push(`${lw}: missing "id".`);
    else if (seen.has(l.id)) errs.push(`${lw}: duplicate lesson id “${l.id}”.`);
    else seen.add(l.id);
    if (typeof l.title !== "string") errs.push(`${lw}: missing "title".`);
    if (l.vocab !== undefined && (!Array.isArray(l.vocab) || l.vocab.some((v) => !isObj(v) || typeof v.ko !== "string" || typeof v.en !== "string"))) errs.push(`${lw}: every vocab item needs "ko" and "en" strings.`);
    if (l.type === "dialogue") {
      if (!Array.isArray(l.lines) || !l.lines.length) { errs.push(`${lw}: a dialogue needs a "lines" array.`); return; }
      l.lines.forEach((ln, i) => {
        const w = `${lw}, line ${i + 1}`;
        if (!isObj(ln)) { errs.push(`${w}: must be an object.`); return; }
        if (ln.speaker === "npc") { if (typeof ln.ko !== "string") errs.push(`${w}: NPC line needs "ko".`); }
        else if (ln.speaker === "you") {
          if (ln.mode === "choose") {
            if (!Array.isArray(ln.options) || ln.options.length < 2) errs.push(`${w}: "choose" needs 2+ options.`);
            else if (ln.options.filter((o) => o && o.correct).length !== 1) errs.push(`${w}: exactly one option must have "correct": true.`);
            else if (ln.options.some((o) => typeof o.ko !== "string")) errs.push(`${w}: every option needs "ko".`);
          } else if (ln.mode === "build") {
            if (!Array.isArray(ln.answer) || !ln.answer.length) errs.push(`${w}: "build" needs an "answer" array.`);
          } else errs.push(`${w}: "mode" must be "choose" or "build".`);
        } else errs.push(`${w}: "speaker" must be "npc" or "you".`);
      });
    } else {
      if (l.type === "concept") {
        if (!Array.isArray(l.cards) || !l.cards.length) errs.push(`${lw}: a concept lesson needs a "cards" array.`);
        else if (l.cards.some((c) => !isObj(c) || typeof c.title !== "string")) errs.push(`${lw}: every card needs a "title".`);
      }
      if (!Array.isArray(l.questions) || !l.questions.length) { errs.push(`${lw}: "questions" must be a non-empty array.`); return; }
      l.questions.forEach((q, qi) => {
        const w = `${lw}, question ${qi + 1}`;
        if (!isObj(q) || !VALID_Q_TYPES.has(q.type)) { errs.push(`${w}: "type" must be build, listen, fill, or choice.`); return; }
        if (q.type === "build") {
          if (!Array.isArray(q.answer) || !q.answer.length || q.answer.some((x) => typeof x !== "string")) errs.push(`${w}: "answer" must be an array of strings.`);
          if (typeof q.prompt !== "string") errs.push(`${w}: missing "prompt".`);
        } else {
          if (typeof q.answer !== "string") errs.push(`${w}: "answer" must be a string.`);
          if (!Array.isArray(q.choices) || q.choices.length < 2) errs.push(`${w}: needs 2+ "choices".`);
          if (q.type === "listen" && typeof q.audio !== "string") errs.push(`${w}: listen questions need "audio".`);
          if (q.type === "choice" && typeof q.prompt !== "string") errs.push(`${w}: choice questions need a "prompt".`);
        }
      });
    }
  });
  return errs;
}

function mergeUnits(customUnits) {
  const builtIds = new Set(CURRICULUM_DATA.map((u) => u.id));
  const custom = (customUnits || []).filter((u) => validateUnit(u).length === 0);
  const customIds = new Set(custom.map((u) => u.id));
  const base = CURRICULUM_DATA.filter((u) => !customIds.has(u.id)).map((u) => ({ ...u, source: "built-in" }));
  const added = custom.map((u) => ({ ...u, source: builtIds.has(u.id) ? "override" : "imported" }));
  const all = [...base, ...added];
  return all
    .map((u, i) => ({ u, i, n: Number.isFinite(u.number) ? u.number : 1000 + i }))
    .sort((a, b) => a.n - b.n || a.i - b.i)
    .map(({ u }, i) => ({ ...u, displayNumber: Number.isFinite(u.number) ? u.number : i + 1 }));
}

function mergeMeanings(a, b) {
  if (!a) return b;
  if (!b || a.includes(b)) return a;
  if (b.includes(a)) return b;
  return `${a} · ${b}`;
}
function buildCurriculum(customUnits) {
  const units = mergeUnits(customUnits);
  const lessons = [];
  const seenLesson = new Set();
  units.forEach((unit, ui) => {
    unit.lessons.forEach((lesson, li) => {
      if (seenLesson.has(lesson.id)) return;
      seenLesson.add(lesson.id);
      const isDialogue = lesson.type === "dialogue";
      lessons.push({
        ...lesson,
        type: isDialogue ? "dialogue" : lesson.type === "concept" ? "concept" : "lesson",
        unitId: unit.id,
        unitIndex: ui,
        unitNumber: unit.displayNumber,
        lessonIndex: li,
        questions: isDialogue ? [] : (lesson.questions || []).map((q, qi) => ({ ...q, id: q.id || `${lesson.id}-q${qi + 1}` })),
        lines: isDialogue ? (lesson.lines || []).map((ln, i) => ({ ...ln, id: ln.id || `${lesson.id}-line${i + 1}` })) : [],
      });
    });
  });
  const lessonById = Object.fromEntries(lessons.map((l) => [l.id, l]));
  const cards = {};
  LEGACY_V1_VOCAB.forEach(([ko, en]) => { cards[`v:${ko}`] = { id: `v:${ko}`, kind: "vocab", front: ko, back: en, example: "", note: "", audio: ko, source: "Earlier version" }; });
  lessons.forEach((l) => (l.vocab || []).forEach((v) => {
    const id = `v:${v.ko}`;
    if (!cards[id] || cards[id].source === "Earlier version") {
      cards[id] = { id, kind: "vocab", front: v.ko, back: v.en, example: v.ex || "", note: v.root || "", audio: v.ko, source: l.title, unitNumber: l.unitNumber };
    } else {
      // Same word taught again with another meaning (안 “inside” / 안 “not”): keep both on one card.
      cards[id] = { ...cards[id], back: mergeMeanings(cards[id].back, v.en), example: cards[id].example || v.ex || "" };
    }
  }));
  const dict = {};
  const add = (ko, en, root) => { if (ko && !dict[ko]) dict[ko] = { en, root: root || "" }; };
  lessons.forEach((l) => (l.vocab || []).forEach((v) => {
    if (dict[v.ko]) dict[v.ko] = { ...dict[v.ko], en: mergeMeanings(dict[v.ko].en, v.en) };
    else add(v.ko, v.en, v.root);
  }));
  units.forEach((u) => (u.glossary || []).forEach((g) => {
    if (g.homograph && dict[g.ko] && !String(dict[g.ko].en).includes(g.en)) dict[g.ko] = { en: `${dict[g.ko].en} · ${g.en}`, root: dict[g.ko].root || g.root || "" };
    else add(g.ko, g.en, g.root);
  }));
  DRILL_WORDS.forEach((w) => add(w.dict, `${w.en} (dictionary form)`, CLASS_LABEL[w.cls] || ""));
  PARTICLE_NOUNS.forEach((n) => add(n.ko, n.en));
  LEGACY_V1_VOCAB.forEach(([ko, en]) => add(ko, en));
  [...HANJA_ROOTS.flatMap((r) => r.words), ...HANJA_DECODE].forEach((w) =>
    add(w.ko, w.en, w.parts.map((p) => (p.native ? `${p.syl} (native)` : `${p.syl} ${p.hj} ${p.meaning}`)).join(" + ")));
  HANGUL_DATA.consonants.forEach((c) => add(c.char, `consonant ${c.name}`, c.note));
  HANGUL_DATA.vowels.forEach((v) => add(v.char, "vowel", v.note));
  return { units, lessons, lessonById, cards, dict };
}

const PARTICLES = [
  ["이에요", "polite “is / am / are” — after a consonant"],
  ["예요", "polite “is / am / are” — after a vowel"],
  ["입니다", "formal “is / am / are”"],
  ["이야", "casual “is” — after a consonant"],
  ["에서", "at / in (where an action happens); from"],
  ["으로", "toward; by means of (after a consonant)"],
  ["로", "toward; by means of (after a vowel or ㄹ)"],
  ["하고", "and, with (between nouns)"],
  ["께서", "subject marker (honorific)"],
  ["은", "topic marker — after a consonant"],
  ["는", "topic marker — after a vowel"],
  ["이", "subject marker — after a consonant"],
  ["가", "subject marker — after a vowel"],
  ["을", "object marker — after a consonant"],
  ["를", "object marker — after a vowel"],
  ["에", "to / at / in — destination, location, or time"],
  ["도", "also, too"],
  ["만", "only"],
  ["야", "casual “is” — after a vowel"],
].sort((a, b) => b[0].length - a[0].length);

function lookupWord(raw, dict) {
  const w = String(raw || "").replace(/[^가-힣ㄱ-ㅎㅏ-ㅣ]/g, "");
  if (!w) return null;
  if (dict[w]) return { word: w, ...dict[w] };
  let fallback = null;
  for (const [p, info] of PARTICLES) {
    if (w.length > p.length && w.endsWith(p)) {
      const stem = w.slice(0, -p.length);
      if (dict[stem]) return { word: w, stem, ...dict[stem], particle: { p, info } };
      for (const [p2, info2] of PARTICLES) { // two stacked particles, e.g. 토요일 + 에 + 는
        if (stem.length > p2.length && stem.endsWith(p2) && dict[stem.slice(0, -p2.length)]) {
          const base = stem.slice(0, -p2.length);
          return { word: w, stem: `${base} + ${p2}`, ...dict[base], particle: { p: `${p2} + ${p}`, info: `${info2}; then ${info}` } };
        }
      }
      if (!fallback) fallback = { word: w, stem, en: null, root: "", particle: { p, info } };
    }
  }
  return fallback || { word: w, en: null, root: "" };
}

// ─────────────── Speech ───────────────
let KO_VOICE = null;
function pickKoreanVoice() {
  try {
    const vs = window.speechSynthesis?.getVoices?.() || [];
    // Prefer the best installed Korean voice: Premium > Enhanced > the default Yuna > anything ko-KR.
    const rank = (v) => (/premium|프리미엄/i.test(v.name) ? 3 : /enhanced|향상/i.test(v.name) ? 2 : /yuna|유나/i.test(v.name) ? 1 : 0);
    const ko = vs.filter((v) => (v.lang || "").toLowerCase().replace("_", "-").startsWith("ko"));
    KO_VOICE = ko.slice().sort((a, b) => rank(b) - rank(a))[0] || null;
    return vs.length > 0;
  } catch { return false; }
}
const speakable = (text) => String(text || "").replace(/[^가-힣ㄱ-ㅎㅏ-ㅣ\s.,?!]/g, " ").replace(/\s+/g, " ").trim();
function makeUtterance(text, rate) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ko-KR";
  if (!KO_VOICE) pickKoreanVoice();
  if (KO_VOICE) u.voice = KO_VOICE;
  u.rate = rate;
  return u;
}
function speak(text, rate = 1) {
  try {
    const ss = window.speechSynthesis;
    const clean = speakable(text);
    if (!ss || !clean) return;
    ss.cancel();
    ss.speak(makeUtterance(clean, rate));
  } catch { /* speech unavailable */ }
}
function speakSequence(texts, rate = 1) {
  try {
    const ss = window.speechSynthesis;
    if (!ss) return;
    ss.cancel();
    texts.map(speakable).filter(Boolean).forEach((t) => ss.speak(makeUtterance(t, rate)));
  } catch { /* speech unavailable */ }
}
function useVoiceStatus() {
  const [status, setStatus] = useState(() => ({ supported: typeof window !== "undefined" && "speechSynthesis" in window, korean: false, loaded: false }));
  useEffect(() => {
    if (!("speechSynthesis" in window)) return undefined;
    const update = () => { const loaded = pickKoreanVoice(); setStatus({ supported: true, korean: !!KO_VOICE, loaded, name: KO_VOICE ? KO_VOICE.name : "" }); };
    update();
    window.speechSynthesis.addEventListener?.("voiceschanged", update);
    const t = setTimeout(update, 1500);
    return () => { window.speechSynthesis.removeEventListener?.("voiceschanged", update); clearTimeout(t); };
  }, []);
  return status;
}

// ─────────────── SRS (SM-2 style) ───────────────
const newCard = () => ({ ease: 2.5, interval: 0, reps: 0, lapses: 0, due: Date.now() });
function scheduleCard(card, grade, now = Date.now()) {
  let { ease = 2.5, interval = 0, reps = 0, lapses = 0 } = card || {};
  if (grade === "again") return { ease: Math.max(1.3, ease - 0.2), interval: 0, reps: 0, lapses: lapses + 1, due: now + 60 * 1000 };
  if (grade === "hard") { interval = reps === 0 ? 1 : Math.max(1, Math.round(interval * 1.2)); ease = Math.max(1.3, ease - 0.15); }
  else if (grade === "good") { interval = reps === 0 ? 1 : reps === 1 ? 3 : Math.max(interval + 1, Math.round(interval * ease)); }
  else { interval = reps === 0 ? 4 : Math.max(interval + 1, Math.round(interval * ease * 1.3)); ease += 0.15; }
  return { ease, interval, reps: reps + 1, lapses, due: now + interval * DAY_MS };
}
function fmtDays(d) {
  if (d < 1) return "1m";
  if (d < 30) return `${d}d`;
  if (d < 365) return `${Math.round(d / 30)}mo`;
  return `${(d / 365).toFixed(1)}y`;
}
function fmtDue(due, now) {
  const diff = due - now;
  if (diff <= 0) return "due now";
  const m = Math.round(diff / 60000);
  if (m < 60) return `in ${m}m`;
  const h = Math.round(diff / 3600000);
  if (h < 24) return `in ${h}h`;
  return `in ${Math.round(diff / DAY_MS)}d`;
}

// ─────────────── Persistence & migration ───────────────
const DEFAULT_DRILL = { mode: "conj", targets: ["present", "past", "future", "want"], pos: ["verb", "adj"], irregularOnly: false, input: "choose" };
const DEFAULT_STATE = {
  version: STATE_VERSION, completedLessons: [], xp: 0, streak: { count: 0, lastDate: null },
  srs: {}, customCards: [], mistakes: {}, customUnits: [],
  hanja: { explored: [], combos: [], decoded: [] },
  game: { store: "cafe", mode: "rookie", ears: false, mute: false, shifts: 0, bestWon: 0, bestCombo: 0, totalWon: 0 },
  settings: { romanization: "auto", drill: DEFAULT_DRILL },
};
const num = (v, fb = 0) => (Number.isFinite(v) ? v : fb);
const ROM_MODES = new Set(["off", "auto", "on"]);

// Accepts a v1 or v2 save (or garbage) and always returns a valid v2 state.
function sanitizeState(raw) {
  const s = JSON.parse(JSON.stringify(DEFAULT_STATE));
  if (!isObj(raw)) return s;
  const fromV1 = raw.version === undefined || raw.version === 1;
  if (Array.isArray(raw.completedLessons)) {
    const done = raw.completedLessons.filter((x) => typeof x === "string");
    const mapped = fromV1 ? done.flatMap((id) => LEGACY_LESSON_MAP[id] || []) : [];
    s.completedLessons = uniq([...done, ...mapped]);
  }
  s.xp = Math.max(0, Math.floor(num(raw.xp)));
  if (isObj(raw.streak)) {
    s.streak = {
      count: Math.max(0, Math.floor(num(raw.streak.count))),
      lastDate: typeof raw.streak.lastDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.streak.lastDate) ? raw.streak.lastDate : null,
    };
  }
  if (isObj(raw.srs)) {
    for (const [k, v] of Object.entries(raw.srs)) {
      if (isObj(v) && Number.isFinite(v.due)) {
        s.srs[k] = { ease: Math.max(1.3, num(v.ease, 2.5)), interval: Math.max(0, num(v.interval)), reps: Math.max(0, num(v.reps)), lapses: Math.max(0, num(v.lapses)), due: v.due };
      }
    }
  }
  if (Array.isArray(raw.customCards)) {
    s.customCards = raw.customCards
      .filter((c) => c && typeof c.ko === "string" && typeof c.en === "string")
      .map((c) => ({ id: String(c.id ?? Math.random().toString(36).slice(2)), ko: c.ko, en: c.en, ex: typeof c.ex === "string" ? c.ex : "" }));
  }
  if (isObj(raw.mistakes)) {
    for (const [k, v] of Object.entries(raw.mistakes)) {
      if (v && typeof v.front === "string" && typeof v.back === "string") {
        s.mistakes[k] = { front: v.front, back: v.back, note: typeof v.note === "string" ? v.note : "", audio: typeof v.audio === "string" ? v.audio : "", source: typeof v.source === "string" ? v.source : "" };
      }
    }
  }
  if (isObj(raw.hanja)) {
    const strs = (a, ok) => (Array.isArray(a) ? uniq(a.filter((x) => typeof x === "string" && ok(x))) : []);
    s.hanja = {
      explored: strs(raw.hanja.explored, (x) => !!HANJA_ROOT_BY_ID[x]),
      combos: strs(raw.hanja.combos, (x) => !!HANJA_COMBOS[x]),
      decoded: strs(raw.hanja.decoded, (x) => HANJA_DECODE.some((w) => w.ko === x)),
    };
  }
  if (isObj(raw.game)) {
    const gm = raw.game;
    s.game = {
      store: GAME_STORES[gm.store] ? gm.store : "cafe",
      mode: GAME_MODES[gm.mode] ? gm.mode : "rookie",
      ears: !!gm.ears, mute: !!gm.mute,
      shifts: Math.max(0, Math.floor(num(gm.shifts))), bestWon: Math.max(0, Math.floor(num(gm.bestWon))),
      bestCombo: Math.max(0, Math.floor(num(gm.bestCombo))), totalWon: Math.max(0, Math.floor(num(gm.totalWon))),
    };
  }
  if (Array.isArray(raw.customUnits)) s.customUnits = raw.customUnits.filter((u) => validateUnit(u).length === 0);
  if (isObj(raw.settings)) {
    if (ROM_MODES.has(raw.settings.romanization)) s.settings.romanization = raw.settings.romanization;
    else if (raw.settings.showRomanization === true) s.settings.romanization = "on";
    const d = raw.settings.drill;
    if (isObj(d)) {
      s.settings.drill = {
        mode: d.mode === "particle" ? "particle" : "conj",
        targets: Array.isArray(d.targets) ? d.targets.filter((t) => TARGET_BY_ID[t]) : DEFAULT_DRILL.targets,
        pos: Array.isArray(d.pos) ? d.pos.filter((p) => p === "verb" || p === "adj") : DEFAULT_DRILL.pos,
        irregularOnly: !!d.irregularOnly,
        input: d.input === "type" ? "type" : "choose",
      };
      if (!s.settings.drill.targets.length) s.settings.drill.targets = DEFAULT_DRILL.targets;
      if (!s.settings.drill.pos.length) s.settings.drill.pos = DEFAULT_DRILL.pos;
    }
  }
  return s;
}
function loadState() {
  try {
    const txt = window.localStorage.getItem(STORAGE_KEY);
    const parsed = txt ? JSON.parse(txt) : null;
    return { state: sanitizeState(parsed), ok: true, migrated: !!(parsed && parsed.version !== STATE_VERSION) };
  } catch {
    return { state: sanitizeState(null), ok: false, migrated: false };
  }
}
function bumpStreak(st) {
  const t = todayStr();
  if (st.lastDate === t) return st;
  const diff = st.lastDate ? daysBetween(st.lastDate, t) : null;
  return { count: diff === 1 ? st.count + 1 : 1, lastDate: t };
}
function liveStreak(st) {
  if (!st.lastDate) return 0;
  return daysBetween(st.lastDate, todayStr()) <= 1 ? st.count : 0;
}
function mistakeCardFor(q, lesson) {
  const source = lesson.title;
  if (q.type === "build") return { front: q.prompt, back: q.answer.join(" "), note: q.explanation || "", audio: q.answer.join(" "), source };
  if (q.type === "listen") return { front: q.audio, back: q.answer, note: q.explanation || "", audio: q.audio, source };
  if (q.type === "choice") return { front: q.prompt, back: q.answer, note: q.explanation || "", audio: q.audio || (HANGUL_RE.test(q.answer) ? q.answer : ""), source };
  const back = q.full || `${q.before || ""}${q.answer}${q.after || ""}`.trim();
  return { front: `${q.before || ""}＿＿${q.after || ""}`.trim(), back, note: [q.translation, q.explanation].filter(Boolean).join(" — "), audio: q.full || "", source };
}
function parseCustomLines(text, existing) {
  const added = [];
  const errors = [];
  const seen = new Set(existing.map((c) => c.ko));
  String(text).split(/\r?\n/).forEach((line, i) => {
    const t = line.trim();
    if (!t) return;
    const sep = t.includes("\t") ? "\t" : ",";
    const parts = t.split(sep);
    const ko = (parts[0] || "").trim();
    const en = (parts[1] || "").trim();
    const ex = parts.slice(2).join(sep).trim();
    if (!HANGUL_RE.test(ko)) { errors.push(`Line ${i + 1}: the first field needs Korean text.`); return; }
    if (!en) { errors.push(`Line ${i + 1}: missing the English meaning.`); return; }
    if (seen.has(ko)) { errors.push(`Line ${i + 1}: ${ko} is already a custom card.`); return; }
    seen.add(ko);
    added.push({ id: `${Date.now().toString(36)}${i}${Math.random().toString(36).slice(2, 6)}`, ko, en, ex });
  });
  return { added, errors };
}
function parseUnitsJson(text) {
  let raw;
  try { raw = JSON.parse(text); }
  catch (e) { return { units: [], errors: [`That isn’t valid JSON (${e.message}). Paste the unit exactly as generated, including the outer { } or [ ].`] }; }
  const list = Array.isArray(raw) ? raw : isObj(raw) && Array.isArray(raw.units) ? raw.units : isObj(raw) ? [raw] : null;
  if (!list || !list.length) return { units: [], errors: ["Expected a unit object, an array of units, or { \"units\": [...] }."] };
  const errors = list.flatMap((u, i) => validateUnit(u, list.length > 1 ? `Unit #${i + 1}` : "Unit"));
  const ids = list.map((u) => u && u.id);
  if (new Set(ids).size !== ids.length) errors.push("Two units in this paste share the same id.");
  return { units: errors.length ? [] : list, errors };
}
const UNIT_TEMPLATE = {
  id: "u13", number: 13, title: "Unit title", description: "One-line summary.",
  glossary: [{ ko: "단어", en: "word (dictionary-only)" }],
  lessons: [
    {
      id: "u13-example", title: "Lesson title", subtitle: "Short subtitle",
      grammarNote: { title: "Grammar point", points: ["Mechanism first…"], examples: [{ ko: "예문이에요.", en: "It’s an example sentence." }], pitfalls: ["Common mistake…"] },
      vocab: [{ ko: "단어", en: "word" }],
      questions: [
        { type: "fill", before: "책", after: " 있어요.", choices: ["이", "가"], answer: "이", translation: "There is a book.", full: "책이 있어요.", explanation: "…" },
        { type: "listen", audio: "안녕하세요", choices: ["Hello", "Goodbye"], answer: "Hello", explanation: "…" },
        { type: "build", prompt: "I eat rice.", answer: ["저는", "밥을", "먹어요"], distractors: ["밥이"], explanation: "…" },
      ],
    },
    {
      id: "u13-dialogue", type: "dialogue", title: "Roleplay: …", subtitle: "…", scenario: "…", npc: { name: "직원", role: "clerk" },
      lines: [
        { speaker: "npc", ko: "어서 오세요.", en: "Welcome." },
        { speaker: "you", mode: "choose", task: "Greet them.", en: "Hello.", options: [{ ko: "안녕하세요.", correct: true, why: "…" }, { ko: "안녕히 계세요.", why: "…" }] },
      ],
    },
  ],
};
