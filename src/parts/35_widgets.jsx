
// ─────────────── Concept Explorer widgets (Unit 0) ───────────────
// Referenced by name from concept-lesson cards: { widget: "mouth-shapes" }. Unknown names render nothing.

const W_BOX = "mt-4 rounded-2xl border border-stone-200 bg-stone-50 p-4";
const W_CHIP = (on) => `rounded-full border-2 px-3 py-1.5 text-sm font-bold ${on ? "border-blue-800 bg-blue-800 text-white" : "border-stone-300 bg-white text-stone-700 hover:border-stone-400"}`;

function PlayBtn({ text, rate = 1, label }) {
  return (
    <button type="button" onClick={() => speak(text, rate)} aria-label={label || `Play ${text}`}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-600 hover:border-blue-700 hover:text-blue-800">
      <Volume2 size={16} />
    </button>
  );
}

function HangulTimeline() {
  const EVENTS = [
    { year: "Before", title: "Writing = Classical Chinese", text: "Korean was written with Chinese characters (한자). Thousands of characters, a different grammar from spoken Korean — literacy was mostly limited to the educated elite." },
    { year: "1443", title: "Hangul is created", text: "King Sejong completes an alphabet of 28 letters designed around how Korean actually sounds." },
    { year: "1446", title: "훈민정음 is published", text: "“The correct sounds for instructing the people.” The commentary by Hall of Worthies (집현전) scholars explains the design of every letter — rare for any writing system." },
    { year: "1504", title: "A setback", text: "King Yeonsangun bans Hangul after anonymous posters written in it criticize him. Officials and scholars keep writing in Classical Chinese for centuries." },
    { year: "1894", title: "An official script", text: "A royal decree makes the Korean script (then called 국문, “national writing”) the basis of official documents." },
    { year: "Today", title: "한글날 — Hangul Day", text: "South Korea celebrates Hangul every October 9. Korean literacy is near-universal." },
  ];
  const [i, setI] = useState(1);
  const e = EVENTS[i];
  return (
    <div className={W_BOX}>
      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Hangul timeline">
        {EVENTS.map((ev, k) => (
          <button key={ev.year} type="button" role="tab" aria-selected={i === k} onClick={() => setI(k)}
            className={`shrink-0 rounded-xl border-2 px-3 py-2 text-sm font-black ${i === k ? "border-red-600 bg-red-600 text-white" : "border-stone-300 bg-white text-stone-700"}`}>
            {ev.year}
          </button>
        ))}
      </div>
      <div className="mt-3 rounded-xl bg-white p-4">
        <div className="text-lg font-black text-stone-900"><KoreanText text={e.title} /></div>
        <p className="mt-1 leading-relaxed text-stone-700"><KoreanText text={e.text} /></p>
      </div>
    </div>
  );
}

// Side view of the mouth, facing left. Each consonant poses the tongue/lips and highlights the articulator.
const MOUTH_POSES = {
  "ㄱ": { spot: [186, 86], tongue: "M60 116 Q76 110 98 110 Q140 104 164 92 Q186 80 202 102 Q212 140 208 206 L178 206 Q166 160 126 142 Q86 132 60 122 Z", lipsClosed: false, organ: "Back of the tongue", how: "The back of your tongue rises to touch the soft palate and blocks the air — the ㄱ shape traces that bent tongue.", chain: [["ㄱ", "가"], ["ㅋ", "카"]] },
  "ㄴ": { spot: [70, 92], tongue: "M64 98 Q68 90 78 96 Q98 108 132 104 Q172 104 192 126 Q206 152 206 206 L176 206 Q162 160 122 140 Q86 128 62 114 Z", lipsClosed: false, organ: "Tongue tip", how: "The tip of your tongue touches the ridge just behind your upper teeth — ㄴ is the tip going up, then the tongue running back.", chain: [["ㄴ", "나"], ["ㄷ", "다"], ["ㅌ", "타"]] },
  "ㅁ": { spot: [36, 104], tongue: "M60 116 Q74 106 96 106 Q140 100 176 112 Q202 132 206 206 L176 206 Q162 160 122 142 Q84 132 60 122 Z", lipsClosed: true, organ: "Lips", how: "Your lips close completely and the sound goes out through your nose — ㅁ is the shape of the closed mouth.", chain: [["ㅁ", "마"], ["ㅂ", "바"], ["ㅍ", "파"]] },
  "ㅅ": { spot: [54, 100], tongue: "M56 106 Q62 100 74 102 Q102 108 140 104 Q182 110 198 132 Q206 162 206 206 L176 206 Q162 160 122 142 Q82 130 56 114 Z", lipsClosed: false, organ: "Teeth", how: "Air hisses through a narrow gap between the tongue and the teeth — ㅅ is the shape of a tooth.", chain: [["ㅅ", "사"], ["ㅈ", "자"], ["ㅊ", "차"]] },
  "ㅇ": { spot: [214, 158], tongue: "M60 118 Q74 110 96 110 Q140 106 172 116 Q196 132 200 206 L172 206 Q160 162 122 144 Q84 134 60 124 Z", lipsClosed: false, organ: "Throat", how: "The throat is open — ㅇ is the round opening of the throat. It’s silent at the start of a syllable and “ng” at the end.", chain: [["ㅇ", "아"], ["ㅎ", "하"]] },
};
function MouthShapes() {
  const [c, setC] = useState("ㄱ");
  const p = MOUTH_POSES[c];
  return (
    <div className={W_BOX}>
      <div className="flex flex-wrap gap-2">
        {Object.keys(MOUTH_POSES).map((k) => (
          <button key={k} type="button" onClick={() => { setC(k); speak(MOUTH_POSES[k].chain[0][1], 0.8); }} aria-pressed={c === k}
            className={`h-12 w-12 rounded-xl border-2 text-2xl font-black ${c === k ? "border-red-600 bg-red-600 text-white" : "border-stone-300 bg-white text-stone-800"}`}>{k}</button>
        ))}
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <svg viewBox="0 0 250 210" className="w-full rounded-xl bg-white" role="img" aria-label={`Side view of the mouth making ${c}: ${p.organ}`}>
          <path d="M30 20 Q24 60 30 86" fill="none" stroke="#d6d3d1" strokeWidth="2" />
          <path d="M40 206 Q28 160 34 118" fill="none" stroke="#d6d3d1" strokeWidth="2" />
          <path d={p.lipsClosed ? "M30 88 Q22 96 30 104 L44 104 L44 90 Z" : "M30 86 Q22 92 32 98 L46 98 L46 88 Z"} fill="#fca5a5" stroke="#b91c1c" strokeWidth="1.5" />
          <path d={p.lipsClosed ? "M30 104 Q22 112 34 118 L46 116 L44 104 Z" : "M32 110 Q22 116 34 122 L48 120 L48 110 Z"} fill="#fca5a5" stroke="#b91c1c" strokeWidth="1.5" />
          <rect x="48" y="88" width="8" height="12" rx="2" fill="#fafaf9" stroke="#78716c" />
          <rect x="49" y="106" width="8" height="10" rx="2" fill="#fafaf9" stroke="#78716c" />
          <path d="M56 90 Q64 84 72 90 Q112 66 164 74 Q192 80 204 100 Q206 108 200 114" fill="none" stroke="#57534e" strokeWidth="3" strokeLinecap="round" />
          <path d="M228 84 L228 206" stroke="#57534e" strokeWidth="3" strokeLinecap="round" />
          <path d="M57 116 Q110 156 170 162 Q188 170 192 206" fill="none" stroke="#a8a29e" strokeWidth="2" />
          <path d={p.tongue} fill="#f9a8d4" stroke="#be185d" strokeWidth="1.5" />
          <circle cx={p.spot[0]} cy={p.spot[1]} r="17" fill="rgba(220,38,38,0.18)" stroke="#dc2626" strokeWidth="2" strokeDasharray="4 3" />
          <text x={p.spot[0] > 200 ? p.spot[0] - 34 : p.spot[0] + 4} y={p.spot[0] > 200 ? p.spot[1] + 10 : p.spot[1] - 26} textAnchor="middle" fontSize="30" fontWeight="900" fill="#dc2626" style={{ fontFamily: FONT }}>{c}</text>
          <text x="140" y="62" textAnchor="middle" fontSize="10" fill="#78716c">roof of mouth</text>
          <text x="236" y="76" textAnchor="end" fontSize="10" fill="#78716c">throat</text>
          <text x="24" y="140" fontSize="10" fill="#78716c">lips</text>
        </svg>
        <div>
          <div className="flex items-center gap-3">
            <span className="text-6xl font-black text-red-600">{c}</span>
            <div>
              <div className="text-sm font-bold uppercase text-stone-500">{p.organ}</div>
              <PlayBtn text={p.chain[0][1]} label={`Play ${p.chain[0][1]}`} />
            </div>
          </div>
          <p className="mt-2 leading-relaxed text-stone-700">{p.how}</p>
          <div className="mt-3 text-xs font-bold uppercase text-stone-500">Add strokes → add force</div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {p.chain.map(([j, syl], k) => (
              <React.Fragment key={j}>
                {k > 0 && <ChevronRight size={16} className="text-stone-400" />}
                <button type="button" onClick={() => speak(syl, 0.8)} className="rounded-lg border-2 border-stone-300 bg-white px-2.5 py-1 text-xl font-bold text-stone-900 hover:border-blue-700" aria-label={`Play ${syl}`}>{j}</button>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function VowelBuilder() {
  const [base, setBase] = useState("ㅣ");
  const [pos, setPos] = useState("right");
  const [y, setY] = useState(false);
  const positions = base === "ㅣ" ? [["right", "Right"], ["left", "Left"]] : [["above", "Above"], ["below", "Below"]];
  const effPos = positions.some(([p]) => p === pos) ? pos : positions[0][0];
  const MAP = { "ㅣright": ["ㅏ", "ㅑ"], "ㅣleft": ["ㅓ", "ㅕ"], "ㅡabove": ["ㅗ", "ㅛ"], "ㅡbelow": ["ㅜ", "ㅠ"] };
  const v = MAP[base + effPos][y ? 1 : 0];
  const bright = effPos === "right" || effPos === "above";
  const syl = compose(11, JAMO_V.indexOf(v));
  const dots = y ? [-12, 12] : [0];
  return (
    <div className={W_BOX}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3">
          <div>
            <div className="mb-1 text-xs font-bold uppercase text-stone-500">1 · Base line</div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={W_CHIP(base === "ㅣ")} onClick={() => { setBase("ㅣ"); setPos("right"); }}>ㅣ Humanity</button>
              <button type="button" className={W_CHIP(base === "ㅡ")} onClick={() => { setBase("ㅡ"); setPos("above"); }}>ㅡ Earth</button>
            </div>
          </div>
          <div>
            <div className="mb-1 text-xs font-bold uppercase text-stone-500">2 · Where does Heaven (•) go?</div>
            <div className="flex flex-wrap gap-2">
              {positions.map(([p, l]) => <button key={p} type="button" className={W_CHIP(effPos === p)} onClick={() => setPos(p)}>{l}</button>)}
            </div>
          </div>
          <div>
            <div className="mb-1 text-xs font-bold uppercase text-stone-500">3 · Add a y-sound?</div>
            <button type="button" className={W_CHIP(y)} onClick={() => setY((v2) => !v2)} aria-pressed={y}>Second dot {y ? "on" : "off"}</button>
          </div>
        </div>
        <div className="flex items-center justify-around rounded-xl bg-white p-3">
          <svg viewBox="0 0 120 120" className="h-28 w-28" role="img" aria-label="Original symbols">
            {base === "ㅣ" ? <line x1="60" y1="18" x2="60" y2="102" stroke="#1c1917" strokeWidth="8" strokeLinecap="round" /> : <line x1="18" y1="60" x2="102" y2="60" stroke="#1c1917" strokeWidth="8" strokeLinecap="round" />}
            {dots.map((d) => {
              const [cx, cy] = base === "ㅣ" ? [effPos === "right" ? 86 : 34, 60 + d] : [60 + d, effPos === "above" ? 34 : 86];
              return <circle key={d} cx={cx} cy={cy} r="8" fill="#dc2626" />;
            })}
          </svg>
          <ChevronRight className="text-stone-400" />
          <div className="text-center">
            <div className="text-7xl font-black text-blue-900">{v}</div>
            <div className={`mt-1 text-xs font-bold ${bright ? "text-amber-700" : "text-blue-800"}`}>{bright ? "bright (yang)" : "dark (yin)"}</div>
            <div className="mt-2 flex items-center justify-center gap-2"><span className="text-xl font-bold">{syl}</span><PlayBtn text={syl} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SyllableBuilder() {
  const INITS = ["ㅎ", "ㄱ", "ㄴ", "ㅁ", "ㅂ", "ㅅ", "ㅇ"];
  const VOWELS = ["ㅏ", "ㅓ", "ㅣ", "ㅗ", "ㅜ", "ㅡ"];
  const FINALS = ["", "ㄴ", "ㄱ", "ㄹ", "ㅁ", "ㅇ"];
  const [ini, setIni] = useState("ㅎ");
  const [vow, setVow] = useState("ㅏ");
  const [fin, setFin] = useState("ㄴ");
  const block = compose(JAMO_L.indexOf(ini), JAMO_V.indexOf(vow), JAMO_T.indexOf(fin));
  const tall = ["ㅏ", "ㅓ", "ㅣ"].includes(vow);
  const slot = (j, label) => (
    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-stone-300 bg-white p-1" style={{ minHeight: 48 }}>
      <span className="text-2xl font-black text-stone-900">{j || "·"}</span>
      <span className="text-xs text-stone-400">{label}</span>
    </div>
  );
  const row = (label, opts, val, set) => (
    <div>
      <div className="mb-1 text-xs font-bold uppercase text-stone-500">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {opts.map((o) => <button key={o || "none"} type="button" onClick={() => set(o)} aria-pressed={val === o} className={`h-10 rounded-lg border-2 px-2.5 text-lg font-bold ${val === o ? "border-blue-800 bg-blue-800 text-white" : "border-stone-300 bg-white"}`} style={{ minWidth: 40 }}>{o || "none"}</button>)}
      </div>
    </div>
  );
  return (
    <div className={W_BOX}>
      <div className="space-y-3">
        {row("First consonant", INITS, ini, setIni)}
        {row("Vowel", VOWELS, vow, setVow)}
        {row("Final consonant (받침)", FINALS, fin, setFin)}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-3">
          <div className="text-xs font-bold uppercase text-stone-500">English-style (in a row)</div>
          <div className="mt-2 flex gap-1.5">{[ini, vow, fin].filter(Boolean).map((j, k) => <span key={k} className="rounded-lg bg-stone-100 px-2.5 py-1 text-2xl font-bold">{j}</span>)}</div>
        </div>
        <div className="rounded-xl bg-white p-3">
          <div className="text-xs font-bold uppercase text-stone-500">Korean slots ({tall ? "tall vowel → right" : "flat vowel → below"})</div>
          <div className="mt-2 grid gap-1" style={{ gridTemplateColumns: tall ? "1fr 1fr" : "1fr" }}>
            {tall ? <>{slot(ini, "first")}{slot(vow, "vowel")}</> : <>{slot(ini, "first")}{slot(vow, "vowel")}</>}
            {fin && <div style={{ gridColumn: tall ? "span 2" : "auto" }}>{slot(fin, "final")}</div>}
          </div>
        </div>
        <div className="flex flex-col items-center justify-center rounded-xl bg-blue-800 p-3 text-white">
          <div className="text-6xl font-black">{block}</div>
          <div className="mt-1 text-sm italic text-blue-100">{romanize(block)}</div>
          <button type="button" onClick={() => speak(block, 0.8)} className="mt-2 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm font-bold text-blue-900"><Volume2 size={14} /> Hear it</button>
        </div>
      </div>
    </div>
  );
}

const ROLE_TONE = { subj: "border-blue-700 bg-blue-50 text-blue-900", obj: "border-amber-600 bg-amber-50 text-amber-900", verb: "border-red-600 bg-red-50 text-red-900", place: "border-emerald-600 bg-emerald-50 text-emerald-900", time: "border-stone-500 bg-stone-100 text-stone-800" };
const SOV_EXAMPLES = [
  {
    label: "I drank coffee.",
    en: [{ t: "I", role: "subj" }, { t: "drank", role: "verb" }, { t: "coffee", role: "obj" }],
    ko: [{ t: "I", tag: "topic", k: "저는", role: "subj" }, { t: "coffee", tag: "object", k: "커피를", role: "obj" }, { t: "drink", tag: "past + polite", k: "마셨어요", role: "verb" }],
  },
  {
    label: "My friend reads books at the library.",
    en: [{ t: "My friend", role: "subj" }, { t: "reads", role: "verb" }, { t: "books", role: "obj" }, { t: "at the library", role: "place" }],
    ko: [{ t: "my friend", tag: "topic", k: "제 친구는", role: "subj" }, { t: "library", tag: "at (action)", k: "도서관에서", role: "place" }, { t: "book", tag: "object", k: "책을", role: "obj" }, { t: "read", tag: "present + polite", k: "읽어요", role: "verb" }],
  },
  {
    label: "I will go to Korea next year.",
    en: [{ t: "I", role: "subj" }, { t: "will go", role: "verb" }, { t: "to Korea", role: "place" }, { t: "next year", role: "time" }],
    ko: [{ t: "I", tag: "topic", k: "저는", role: "subj" }, { t: "next year", tag: "time", k: "내년에", role: "time" }, { t: "Korea", tag: "to", k: "한국에", role: "place" }, { t: "go", tag: "future + polite", k: "갈 거예요", role: "verb" }],
  },
];
function SovToggle() {
  const [ex, setEx] = useState(0);
  const [korean, setKorean] = useState(false);
  const [order, setOrder] = useState(null);
  const e = SOV_EXAMPLES[ex];
  const koBlocks = order ? order.map((i) => e.ko[i]) : e.ko;
  const sentence = koBlocks.map((b) => b.k).join(" ") + ".";
  const shuffleMiddle = () => {
    const n = e.ko.length - 1;
    let idx = shuffle([...Array(n).keys()]);
    if (idx.every((v, k) => v === k) && n > 1) idx = [...idx.slice(1), idx[0]];
    setOrder([...idx, n]);
  };
  return (
    <div className={W_BOX}>
      <div className="flex flex-wrap gap-2">
        {SOV_EXAMPLES.map((x, k) => <button key={x.label} type="button" className={W_CHIP(ex === k)} onClick={() => { setEx(k); setOrder(null); }}>{x.label}</button>)}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-stone-200 p-1">
        <button type="button" onClick={() => { setKorean(false); setOrder(null); }} className={`rounded-lg py-2 text-sm font-bold ${!korean ? "bg-white text-blue-900 shadow" : "text-stone-600"}`}>English order (SVO)</button>
        <button type="button" onClick={() => setKorean(true)} className={`rounded-lg py-2 text-sm font-bold ${korean ? "bg-white text-blue-900 shadow" : "text-stone-600"}`}>Korean order (SOV)</button>
      </div>
      <div className="mt-3 flex flex-wrap items-stretch gap-2">
        {(korean ? koBlocks : e.en).map((b, k) => (
          <div key={`${korean}-${b.t}-${k}`} className={`rounded-xl border-2 px-3 py-2 ${ROLE_TONE[b.role]}`}>
            <div className="text-base font-black">{b.t}</div>
            {korean && <div className="text-xs font-bold opacity-80">+ {b.tag}</div>}
            {korean && <div className="mt-1 text-lg font-bold text-stone-900">{b.k}</div>}
          </div>
        ))}
      </div>
      {korean && (
        <div className="mt-3 rounded-xl bg-white p-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xl font-bold text-stone-900"><KoreanText text={sentence} /></span>
            <PlayBtn text={sentence} />
          </div>
          <div className="mt-1 text-sm text-stone-500">{order ? "Shuffled — still understandable, because every noun carries its role tag (it just sounds less neutral). The verb never moves." : "Verb last; tense and politeness ride on its ending."}</div>
          <button type="button" onClick={shuffleMiddle} className="mt-2 inline-flex items-center gap-1.5 rounded-full border-2 border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 hover:border-blue-700"><Shuffle size={14} /> Shuffle everything except the verb</button>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
        {[["subj", "subject / topic"], ["obj", "object"], ["place", "place"], ["time", "time"], ["verb", "verb"]].map(([r, l]) => <span key={r} className={`rounded-full border px-2 py-0.5 ${ROLE_TONE[r]}`}>{l}</span>)}
      </div>
    </div>
  );
}

function ParticleTags() {
  const TAGS = [
    { p: "는", label: "+ topic", form: "커피는", meaning: "As for coffee… (setting the topic)", ex: "커피는 좋아요.", exEn: "As for coffee, it’s good." },
    { p: "가", label: "+ subject", form: "커피가", meaning: "Coffee (is the one that…) — new information", ex: "커피가 있어요.", exEn: "There is coffee." },
    { p: "를", label: "+ object", form: "커피를", meaning: "Coffee (is what gets acted on)", ex: "커피를 마셔요.", exEn: "I drink coffee." },
    { p: "도", label: "+ also", form: "커피도", meaning: "Coffee too", ex: "커피도 마셔요.", exEn: "I drink coffee too." },
    { p: "만", label: "+ only", form: "커피만", meaning: "Only coffee", ex: "커피만 마셔요.", exEn: "I only drink coffee." },
  ];
  const [i, setI] = useState(2);
  const t = TAGS[i];
  return (
    <div className={W_BOX}>
      <div className="flex flex-wrap gap-2">
        {TAGS.map((x, k) => <button key={x.p} type="button" className={W_CHIP(i === k)} onClick={() => setI(k)}>{x.label} <span className="font-normal">{x.p}</span></button>)}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-white p-4">
        <span className="rounded-xl border-2 border-amber-600 bg-amber-50 px-3 py-2 text-2xl font-black">커피</span>
        <Plus size={18} className="text-stone-400" />
        <span className="rounded-xl border-2 border-blue-800 bg-blue-50 px-3 py-2 text-2xl font-black text-blue-900">{t.p}</span>
        <ChevronRight size={18} className="text-stone-400" />
        <span className="text-3xl font-black text-stone-900">{t.form}</span>
      </div>
      <p className="mt-2 font-medium text-stone-800">{t.meaning}</p>
      <div className="mt-1 flex items-center gap-2 text-stone-600"><KoreanText text={t.ex} /> — {t.exEn} <PlayBtn text={t.ex} /></div>
    </div>
  );
}

function LegoStack() {
  const [hon, setHon] = useState(true);
  const [past, setPast] = useState(true);
  const [end, setEnd] = useState("polite");
  const FORMS = {
    "---polite": ["가요", "go (polite) — same form for I/you/he/they"], "---casual": ["가", "go (casual)"], "---formal": ["갑니다", "go (formal)"],
    "-p-polite": ["갔어요", "went (polite)"], "-p-casual": ["갔어", "went (casual)"], "-p-formal": ["갔습니다", "went (formal)"],
    "h--polite": ["가세요", "(someone respected) goes (polite)"], "h--casual": ["가셔", "(someone respected) goes (casual)"], "h--formal": ["가십니다", "(someone respected) goes (formal)"],
    "hp-polite": ["가셨어요", "(someone respected) went (polite)"], "hp-casual": ["가셨어", "(someone respected) went (casual)"], "hp-formal": ["가셨습니다", "(someone respected) went (formal)"],
  };
  const [form, gloss] = FORMS[`${hon ? "h" : "-"}${past ? "p" : "-"}-${end}`] || ["가요", ""];
  const endBrick = { polite: ["어요", "polite"], casual: ["어", "casual"], formal: ["습니다", "formal"] }[end];
  const Brick = ({ k, label, on, tone, onClick }) => (
    <button type="button" onClick={onClick} disabled={!onClick} aria-pressed={onClick ? on : undefined}
      className={`flex flex-col items-center rounded-xl border-b-4 px-3 py-2 ${on ? tone : "border-stone-300 bg-stone-100 text-stone-400 line-through"} ${onClick ? "" : "cursor-default"}`}>
      <span className="text-2xl font-black">{k}</span><span className="text-xs font-bold">{label}</span>
    </button>
  );
  return (
    <div className={W_BOX}>
      <div className="flex flex-wrap items-center gap-2">
        <Brick k="가" label="stem: go" on tone="border-stone-700 bg-stone-800 text-white" />
        <Plus size={16} className="text-stone-400" />
        <Brick k="시" label="respect" on={hon} tone="border-purple-800 bg-purple-100 text-purple-900" onClick={() => setHon((v) => !v)} />
        <Plus size={16} className="text-stone-400" />
        <Brick k="었" label="past" on={past} tone="border-amber-700 bg-amber-100 text-amber-900" onClick={() => setPast((v) => !v)} />
        <Plus size={16} className="text-stone-400" />
        <Brick k={endBrick[0]} label={endBrick[1]} on tone="border-blue-900 bg-blue-100 text-blue-900" />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {[["polite", "어요 polite"], ["casual", "어 casual"], ["formal", "습니다 formal"]].map(([v, l]) => <button key={v} type="button" className={W_CHIP(end === v)} onClick={() => setEnd(v)}>{l}</button>)}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-white p-4">
        <span className="text-4xl font-black text-blue-900">{form}</span>
        <PlayBtn text={form} />
        <span className="text-stone-600">{gloss}</span>
      </div>
      <p className="mt-2 text-xs text-stone-500">Tap 시 and 었 to snap them on or off; pick the ending below. Where bricks meet they blend (가 + 시 + 었 → 가셨), but the order never changes.</p>
    </div>
  );
}

function SpeechCompass() {
  const PEOPLE = [
    { who: "Close friend, same age", level: "반말", tone: "bg-amber-100 text-amber-900", ko: "나 학교 가.", note: "Only after you’ve agreed to speak casually." },
    { who: "Younger sibling or a child", level: "반말", tone: "bg-amber-100 text-amber-900", ko: "나 학교 가.", note: "Natural with people clearly younger and close to you." },
    { who: "Coworker, stranger, shop staff", level: "해요체", tone: "bg-blue-100 text-blue-900", ko: "저 학교에 가요.", note: "The safe everyday default." },
    { who: "Your friend’s parent, a teacher", level: "해요체", tone: "bg-blue-100 text-blue-900", ko: "저 학교에 가요.", note: "Polite and warm. (Many families speak 반말 at home with their own grandparents — that’s family-specific.)" },
    { who: "Job interview, presentation, the news", level: "합니다체", tone: "bg-red-100 text-red-900", ko: "저는 학교에 갑니다.", note: "Crisp, official, formal." },
  ];
  const [i, setI] = useState(2);
  const p = PEOPLE[i];
  return (
    <div className={W_BOX}>
      <div className="text-xs font-bold uppercase text-stone-500">You want to say “I’m going to school.” Who’s listening?</div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {PEOPLE.map((x, k) => <button key={x.who} type="button" onClick={() => setI(k)} aria-pressed={i === k} className={`rounded-xl border-2 px-3 py-2 text-left text-sm font-bold ${i === k ? "border-blue-800 bg-white text-blue-900" : "border-stone-200 bg-white text-stone-700"}`}>{x.who}</button>)}
      </div>
      <div className="mt-3 rounded-xl bg-white p-4">
        <span className={`rounded-full px-3 py-1 text-sm font-black ${p.tone}`}>{p.level}</span>
        <div className="mt-3 flex items-center gap-3"><span className="text-2xl font-bold text-stone-900"><KoreanText text={p.ko} /></span><PlayBtn text={p.ko} /></div>
        <Rom text={p.ko} />
        <p className="mt-2 text-sm text-stone-600">{p.note}</p>
      </div>
    </div>
  );
}

function LevelLadder() {
  const LEVELS = [
    { name: "합니다체", en: "Formal polite", ex: "갑니다", where: "News, business, the military, presentations, first impressions in formal settings.", meter: 3, tone: "bg-red-600" },
    { name: "해요체", en: "Standard polite", ex: "가요", where: "Your daily default — strangers, coworkers, shop staff, elders. Safe and warm.", meter: 2, tone: "bg-blue-800" },
    { name: "반말", en: "Casual / intimate", ex: "가", where: "Close friends your age, younger siblings, children. Using it too early is a faux pas — wait to be invited.", meter: 1, tone: "bg-amber-500" },
  ];
  return (
    <div className={W_BOX}>
      <div className="space-y-2">
        {LEVELS.map((l) => (
          <div key={l.name} className="flex items-center gap-3 rounded-xl bg-white p-3">
            <div className="flex w-14 shrink-0 flex-col gap-1">{[3, 2, 1].map((m) => <span key={m} className={`h-2 rounded-full ${m <= l.meter ? l.tone : "bg-stone-200"}`} />)}</div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-2"><span className="text-lg font-black text-stone-900">{l.name}</span><span className="text-sm font-bold text-stone-500">{l.en}</span></div>
              <p className="text-sm text-stone-600">{l.where}</p>
            </div>
            <div className="flex shrink-0 flex-col items-center"><span className="text-2xl font-black text-stone-900">{l.ex}</span><PlayBtn text={l.ex} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function HonorificAxis() {
  const [listener, setListener] = useState("friend");
  const [subject, setSubject] = useState("grandma");
  const T = {
    "friend-me": ["나 시장에 가.", "I’m going to the market.", "casual to the listener · no honorific (it’s you)"],
    "friend-grandma": ["할머니 시장에 가셔.", "Grandma’s going to the market.", "casual to the listener · honorific -시- for Grandma"],
    "stranger-me": ["저 시장에 가요.", "I’m going to the market.", "polite to the listener · no honorific (never for yourself)"],
    "stranger-grandma": ["할머니께서 시장에 가세요.", "My grandmother is going to the market.", "polite to the listener · honorific -시- (and 께서) for Grandma"],
  };
  const [ko, en, why] = T[`${listener}-${subject}`];
  const Toggle = ({ label, opts, val, set }) => (
    <div>
      <div className="mb-1 text-xs font-bold uppercase text-stone-500">{label}</div>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-stone-200 p-1">
        {opts.map(([v, l]) => <button key={v} type="button" onClick={() => set(v)} aria-pressed={val === v} className={`rounded-lg px-2 py-2 text-sm font-bold ${val === v ? "bg-white text-blue-900 shadow" : "text-stone-600"}`}>{l}</button>)}
      </div>
    </div>
  );
  return (
    <div className={W_BOX}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle label="Dial 1 · Talking TO (speech level)" opts={[["friend", "Close friend"], ["stranger", "A stranger"]]} val={listener} set={setListener} />
        <Toggle label="Dial 2 · Talking ABOUT (honorific)" opts={[["me", "Myself"], ["grandma", "My grandmother"]]} val={subject} set={setSubject} />
      </div>
      <div className="mt-3 rounded-xl bg-white p-4">
        <div className="flex items-center gap-3"><span className="text-2xl font-bold text-stone-900"><KoreanText text={ko} /></span><PlayBtn text={ko} /></div>
        <Rom text={ko} />
        <div className="mt-1 text-stone-600">{en}</div>
        <div className="mt-2 text-sm font-bold text-blue-800">{why}</div>
      </div>
    </div>
  );
}

function VocabLayers() {
  const LAYERS = [
    { name: "Sino-Korean", share: "≈ 60%", width: 58, tone: "bg-blue-800", text: "Built from Chinese-character roots. Dominates academic, medical, legal, and technical words — and compounds.", ex: [["학생", "student"], ["시간", "time"], ["의사", "doctor"], ["전화", "telephone"], ["감사", "gratitude"]] },
    { name: "Native Korean", share: "≈ 25–35%", width: 30, tone: "bg-red-600", text: "The everyday core: body, nature, feelings, basic verbs, native numbers. Most frequent in daily speech.", ex: [["하나 둘 셋", "one two three"], ["눈", "eye; snow"], ["손", "hand"], ["하늘", "sky"], ["사랑", "love"]] },
    { name: "Loanwords", share: "≈ 5%", width: 6, tone: "bg-amber-500", text: "Mostly from English, respelled to fit Korean sounds. Modern objects, tech, food.", ex: [["커피", "coffee"], ["버스", "bus"], ["컴퓨터", "computer"], ["핸드폰", "cell phone"]] },
  ];
  const [i, setI] = useState(0);
  const l = LAYERS[i];
  return (
    <div className={W_BOX}>
      <div className="space-y-2">
        {LAYERS.map((x, k) => (
          <button key={x.name} type="button" onClick={() => setI(k)} aria-pressed={i === k} className={`block w-full rounded-xl border-2 bg-white p-2 text-left ${i === k ? "border-blue-800" : "border-transparent"}`}>
            <div className="flex items-center justify-between text-sm font-bold"><span>{x.name}</span><span className="text-stone-500">{x.share}</span></div>
            <div className="mt-1 h-3 overflow-hidden rounded-full bg-stone-200"><div className={`h-full rounded-full ${x.tone}`} style={{ width: `${x.width}%` }} /></div>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-stone-500">Approximate shares of dictionary entries; estimates vary by source, and the remainder are mixed-origin words.</p>
      <div className="mt-3 rounded-xl bg-white p-4">
        <p className="text-stone-700">{l.text}</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {l.ex.map(([k, e]) => <li key={k} className="flex items-center gap-2 rounded-xl border border-stone-200 px-2.5 py-1.5"><span className="text-lg font-bold"><KoreanText text={k} /></span><span className="text-sm text-stone-500">{e}</span><PlayBtn text={k} /></li>)}
        </ul>
      </div>
    </div>
  );
}

function RootExplorer() {
  const ROOTS = [
    { r: "학", h: "學", m: "study, learning", words: [["학생", "student", "study + person"], ["학교", "school", "study + school"], ["학원", "private academy", "study + institute"], ["대학", "university", "big + study"], ["과학", "science", "subject + study"], ["수학", "math", "number + study"]] },
    { r: "생", h: "生", m: "life, birth; person", words: [["학생", "student", "study + person"], ["생일", "birthday", "birth + day"], ["선생님", "teacher", "before + born + honorific"], ["생활", "daily life", "life + living"], ["인생", "one’s life", "person + life"]] },
    { r: "국", h: "國", m: "country", words: [["한국", "Korea", "Han + country"], ["미국", "USA", "beautiful + country"], ["중국", "China", "middle + country"], ["외국", "foreign country", "outside + country"], ["국가", "nation, state", "country + house"]] },
    { r: "인", h: "人", m: "person", words: [["한국인", "a Korean", "Korea + person"], ["외국인", "foreigner", "foreign country + person"], ["인구", "population", "person + mouth"], ["인기", "popularity", "person + energy"], ["미인", "a beauty", "beautiful + person"]] },
    { r: "의", h: "醫", m: "medicine, healing", words: [["의사", "doctor", "medicine + master"], ["의학", "medical science", "medicine + study"], ["의대", "medical school", "medicine + college"], ["한의사", "doctor of Korean medicine", "Korean + medicine + master"], ["의료", "medical care", "medicine + treatment"]] },
    { r: "심", h: "心", m: "heart, mind", words: [["심장", "the heart (organ)", "heart + organ"], ["심리", "psychology", "mind + principle"], ["중심", "center", "middle + heart"], ["안심", "relief, peace of mind", "peace + mind"], ["진심", "sincerity", "true + heart"]] },
  ];
  const [i, setI] = useState(0);
  const R = ROOTS[i];
  const mark = (word) => word.split("").map((ch, k) => <span key={k} className={ch === R.r ? "rounded bg-red-100 px-0.5 text-red-700" : ""}>{ch}</span>);
  return (
    <div className={W_BOX}>
      <div className="flex flex-wrap gap-2">
        {ROOTS.map((x, k) => <button key={x.r} type="button" onClick={() => setI(k)} aria-pressed={i === k} className={`rounded-xl border-2 px-3 py-1.5 text-left ${i === k ? "border-red-600 bg-red-600 text-white" : "border-stone-300 bg-white text-stone-800"}`}><span className="text-xl font-black">{x.r}</span> <span className="text-xs opacity-80">{x.h}</span></button>)}
      </div>
      <div className="mt-3 rounded-xl bg-white p-4">
        <div className="flex items-baseline gap-2"><span className="text-4xl font-black text-red-600">{R.r}</span><span className="text-xl text-stone-400">{R.h}</span><span className="font-bold text-stone-700">= {R.m}</span></div>
        <ul className="mt-3 divide-y divide-stone-100">
          {R.words.map(([w, en, parts]) => (
            <li key={w} className="flex items-center gap-3 py-2">
              <span className="w-24 shrink-0 text-2xl font-bold text-stone-900">{mark(w)}</span>
              <span className="min-w-0 flex-1"><span className="block font-medium text-stone-800">{en}</span><span className="block text-xs text-stone-500">{parts}</span></span>
              <PlayBtn text={w} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Loanwords() {
  const WORDS = [
    { ko: "커피", src: "coffee", real: "coffee", ff: false },
    { ko: "컴퓨터", src: "computer", real: "computer", ff: false },
    { ko: "버스", src: "bus", real: "bus", ff: false },
    { ko: "화이팅", src: "“fighting”", real: "“You’ve got this!” — cheering someone on", ff: true },
    { ko: "아르바이트", src: "German “Arbeit” (work)", real: "a part-time job (often shortened to 알바)", ff: true },
    { ko: "핸드폰", src: "“hand phone”", real: "a cell phone", ff: true },
    { ko: "서비스", src: "“service”", real: "something extra, free (e.g., a free side dish)", ff: true },
    { ko: "아이쇼핑", src: "“eye shopping”", real: "window shopping", ff: true },
  ];
  const [open, setOpen] = useState(() => new Set());
  const flip = (k) => setOpen((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n; });
  return (
    <div className={W_BOX}>
      <div className="grid gap-2 sm:grid-cols-2">
        {WORDS.map((w) => {
          const on = open.has(w.ko);
          return (
            <button key={w.ko} type="button" onClick={() => { flip(w.ko); speak(w.ko, 0.9); }} aria-expanded={on}
              className={`rounded-xl border-2 p-3 text-left ${on ? "border-blue-800 bg-white" : "border-stone-200 bg-white hover:border-stone-400"}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-2xl font-bold text-stone-900">{w.ko}</span>
                {w.ff && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700">false friend</span>}
              </div>
              {on ? (
                <div className="mt-1 text-sm"><span className="text-stone-500">from {w.src} → </span><span className="font-bold text-stone-900">{w.real}</span></div>
              ) : <div className="mt-1 text-sm text-stone-400">Tap to reveal</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SoundTriads() {
  const ROWS = [["ㄱ", "가", "ㄲ", "까", "ㅋ", "카"], ["ㄷ", "다", "ㄸ", "따", "ㅌ", "타"], ["ㅂ", "바", "ㅃ", "빠", "ㅍ", "파"], ["ㅈ", "자", "ㅉ", "짜", "ㅊ", "차"], ["ㅅ", "사", "ㅆ", "싸", null, null]];
  const cell = (j, syl) => j ? (
    <button type="button" onClick={() => speak(syl, 0.8)} aria-label={`Play ${syl}`} className="flex w-full flex-col items-center rounded-xl border-2 border-stone-200 bg-white py-2 hover:border-blue-700">
      <span className="text-2xl font-black text-stone-900">{syl}</span><span className="text-xs text-stone-400">{j}</span>
    </button>
  ) : <div className="flex items-center justify-center rounded-xl bg-stone-100 text-xs text-stone-400">—</div>;
  return (
    <div className={W_BOX}>
      <div className="grid grid-cols-4 gap-2 text-center text-xs font-bold uppercase text-stone-500">
        <span />
        <span>Plain<br /><span className="font-normal normal-case">light breath</span></span>
        <span>Tense<br /><span className="font-normal normal-case">tight, no air</span></span>
        <span>Aspirated<br /><span className="font-normal normal-case">puff of air</span></span>
      </div>
      <div className="mt-2 space-y-2">
        {ROWS.map((r) => (
          <div key={r[0]} className="grid grid-cols-4 gap-2">
            <button type="button" onClick={() => speakSequence([r[1], r[3], r[5]].filter(Boolean), 0.75)} className="flex items-center justify-center gap-1 rounded-xl bg-blue-800 text-xs font-bold text-white hover:bg-blue-900" aria-label={`Play all three for ${r[0]}`}><Play size={12} /> all</button>
            {cell(r[0], r[1])}{cell(r[2], r[3])}{cell(r[4], r[5])}
          </div>
        ))}
      </div>
    </div>
  );
}

function ProDrop() {
  const CASES = [
    { ctx: "You’re texting your friend at lunchtime", dropped: "너", gloss: "you", en: "Did you eat?" },
    { ctx: "You were just talking about your little brother", dropped: "걔", gloss: "he (that kid)", en: "Did he eat?" },
    { ctx: "Your partner just mentioned the kids", dropped: "애들", gloss: "the kids", en: "Did they eat?" },
    { ctx: "A friend greets you in the afternoon", dropped: "밥", gloss: "rice / a meal", en: "Have you eaten? (≈ “How are you?”)" },
  ];
  const [i, setI] = useState(0);
  const c = CASES[i];
  return (
    <div className={W_BOX}>
      <div className="grid gap-2 sm:grid-cols-2">
        {CASES.map((x, k) => <button key={x.ctx} type="button" onClick={() => setI(k)} aria-pressed={i === k} className={`rounded-xl border-2 px-3 py-2 text-left text-sm font-bold ${i === k ? "border-blue-800 bg-white text-blue-900" : "border-stone-200 bg-white text-stone-700"}`}>{x.ctx}</button>)}
      </div>
      <div className="mt-3 rounded-xl bg-white p-4">
        <div className="flex flex-wrap items-center gap-2 text-3xl font-black">
          <span className="rounded-lg border-2 border-dashed border-stone-300 px-2 text-stone-300 line-through">{c.dropped}</span>
          <span className="text-stone-900">먹었어?</span>
          <PlayBtn text="먹었어?" />
        </div>
        <div className="mt-2 text-sm text-stone-500">Unspoken: <b className="text-stone-700">{c.dropped}</b> ({c.gloss})</div>
        <div className="mt-1 text-lg font-bold text-blue-900">{c.en}</div>
      </div>
    </div>
  );
}

function NoList() {
  const ITEMS = [
    { title: "No articles (a, an, the)", ex: "책 = a book, the book, or books — context decides.", ko: "책을 읽어요." },
    { title: "No grammatical gender", ex: "No masculine/feminine nouns (no el/la, der/die). 책, 의자, and 커피 all behave the same.", ko: "의자가 있어요." },
    { title: "No verb changes for I/you/he/we/they", ex: "저는 가요 · 친구는 가요 · 우리는 가요 — the same 가요 every time.", ko: "우리는 가요." },
    { title: "No required plurals", ex: "학생 can mean “student” or “students.” Add 들 (학생들) only when you want to stress “more than one.”", ko: "학생들이 있어요." },
  ];
  const [open, setOpen] = useState(0);
  return (
    <div className={W_BOX}>
      <div className="space-y-2">
        {ITEMS.map((it, k) => (
          <div key={it.title} className="rounded-xl bg-white">
            <button type="button" onClick={() => setOpen(open === k ? -1 : k)} aria-expanded={open === k} className="flex w-full items-center gap-3 p-3 text-left">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><X size={16} strokeWidth={3} /></span>
              <span className="flex-1 font-bold text-stone-900">{it.title}</span>
              <ChevronRight size={18} className={`text-stone-400 transition-transform ${open === k ? "rotate-90" : ""}`} />
            </button>
            {open === k && (
              <div className="px-3 pb-3 pl-14">
                <p className="text-stone-700"><KoreanText text={it.ex} /></p>
                <div className="mt-1 flex items-center gap-2"><span className="font-bold"><KoreanText text={it.ko} /></span><PlayBtn text={it.ko} /></div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const WIDGETS = {
  "hangul-timeline": HangulTimeline,
  "mouth-shapes": MouthShapes,
  "vowel-builder": VowelBuilder,
  "syllable-builder": SyllableBuilder,
  "sov-toggle": SovToggle,
  "particle-tags": ParticleTags,
  "lego-stack": LegoStack,
  "speech-compass": SpeechCompass,
  "level-ladder": LevelLadder,
  "honorific-axis": HonorificAxis,
  "vocab-layers": VocabLayers,
  "root-explorer": RootExplorer,
  loanwords: Loanwords,
  "sound-triads": SoundTriads,
  "pro-drop": ProDrop,
  "no-list": NoList,
};

function ConceptDeck({ lesson, unit, onStart }) {
  const cards = lesson.cards || [];
  const [i, setI] = useState(0);
  const topRef = useRef(null);
  const c = cards[i];
  const go = (n) => { setI(n); topRef.current?.scrollIntoView({ block: "start" }); };
  const Widget = c && c.widget ? WIDGETS[c.widget] : null;
  return (
    <div ref={topRef} className="space-y-4" style={{ scrollMarginTop: 80 }}>
      <div>
        <div className="text-xs font-bold uppercase text-red-600">Unit {lesson.unitNumber} · {unit.title}</div>
        <h1 className="mt-1 text-3xl font-black leading-tight text-stone-900">{lesson.title}</h1>
        <div className="mt-3 flex gap-1.5" aria-label={`Card ${i + 1} of ${cards.length}`}>
          {cards.map((_, k) => <button key={k} type="button" onClick={() => go(k)} aria-label={`Card ${k + 1}`} className={`h-2 flex-1 rounded-full ${k <= i ? "bg-red-600" : "bg-stone-200"}`} />)}
        </div>
      </div>
      {c && (
        <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold text-blue-800"><Lightbulb size={16} /> Concept {i + 1} of {cards.length}</div>
          <h2 className="mt-1 text-2xl font-black leading-snug text-stone-900">{c.title}</h2>
          <div className="mt-2 space-y-3">
            {(c.body || []).map((p, k) => <p key={k} className="text-base leading-relaxed text-stone-800"><KoreanText text={p} /></p>)}
          </div>
          {Widget && <Widget />}
          {c.takeaway && (
            <div className="mt-4 flex gap-2 rounded-2xl bg-amber-50 p-3 text-amber-900">
              <Sparkles size={18} className="mt-0.5 shrink-0" />
              <p className="font-medium"><KoreanText text={c.takeaway} /></p>
            </div>
          )}
        </section>
      )}
      <div className="flex gap-2">
        {i > 0 && <button type="button" onClick={() => go(i - 1)} className="inline-flex items-center gap-1 rounded-2xl border-2 border-stone-300 bg-white px-4 py-4 font-bold text-stone-700 hover:border-stone-400"><ChevronLeft size={18} /> Back</button>}
        {i < cards.length - 1 ? (
          <button type="button" onClick={() => go(i + 1)} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-blue-800 px-6 py-4 text-lg font-bold text-white shadow hover:bg-blue-900">Next concept <ChevronRight size={20} /></button>
        ) : (
          <button type="button" onClick={onStart} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-red-600 px-6 py-4 text-lg font-bold text-white shadow hover:bg-red-700"><Compass size={20} /> Mental Model Check</button>
        )}
      </div>
    </div>
  );
}

function ChoiceQuestion({ q, onChange, result }) {
  const choices = useMemo(() => shuffle(uniq([...(q.choices || []), q.answer])), [q]);
  const [sel, setSel] = useState(null);
  const choose = (c) => { setSel(c); onChange(c); };
  return (
    <div>
      <div className="flex items-center gap-2 text-sm font-bold text-stone-500"><Compass size={16} /> Mental Model Check</div>
      <div className="mt-2 text-2xl font-bold leading-snug text-stone-900"><KoreanText text={q.prompt} /></div>
      {q.visual && <div className="mt-3 rounded-2xl bg-stone-100 p-3 text-2xl font-bold text-stone-800"><KoreanText text={q.visual} /></div>}
      <div className="mt-6 grid grid-cols-1 gap-3">
        {choices.map((c) => (
          <ChoiceButton key={c} label={c} selected={sel === c} disabled={!!result} onClick={() => choose(c)}
            state={result ? (c === q.answer ? "right" : c === sel ? "wrong" : null) : null} />
        ))}
      </div>
    </div>
  );
}
