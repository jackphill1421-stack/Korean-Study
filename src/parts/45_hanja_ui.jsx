
// ─────────────── Hanja Roots tab (한자어) ───────────────
const H_POS_LABEL = { start: "root at start", middle: "root in middle", end: "root at end" };
const H_POS_CLASS = { start: "bg-blue-100 text-blue-900", middle: "bg-violet-100 text-violet-900", end: "bg-red-100 text-red-900" };
const shuffleArr = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

function HanjaWordGlyphs({ word, rootId, size = "text-3xl" }) {
  const spaced = word.ko.includes(" ");
  return (
    <span className={`inline-flex items-baseline font-black ${size}`} lang="ko">
      {word.parts.map((p, i) => (
        <React.Fragment key={i}>
          {spaced && i > 0 && <span>&nbsp;</span>}
          <span className={`rounded-md px-0.5 ${p.id === rootId ? "bg-red-600 text-white" : "text-stone-900"}`}>{p.syl}</span>
        </React.Fragment>
      ))}
    </span>
  );
}

function HanjaFormula({ word, rootId }) {
  return (
    <div className="mt-2 flex flex-wrap items-start gap-1.5 text-sm">
      {word.parts.map((p, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="pt-1.5 font-black text-stone-400">+</span>}
          <span className={`flex flex-col items-center rounded-xl border-2 px-2 py-1 ${p.id === rootId ? "border-red-600 bg-red-50" : p.native ? "border-emerald-300 bg-emerald-50" : "border-stone-200 bg-white"}`}>
            <span className="text-base font-black text-stone-900">{p.syl}</span>
            <span className="text-xs leading-tight text-stone-500">{p.native ? "native" : p.hj} · {p.meaning.replace(/ \(native\)$/, "")}</span>
          </span>
        </React.Fragment>
      ))}
      <span className="pt-1.5 font-black text-stone-400">=</span>
      <span className="rounded-xl border-2 border-blue-800 bg-blue-50 px-2 py-1.5 text-base font-black text-blue-900">{word.ko}</span>
    </div>
  );
}

function SrsAddButton({ word, inDeck, onAdd }) {
  const added = inDeck(word.ko);
  return (
    <button type="button" disabled={added} onClick={() => onAdd(word)}
      className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-bold ${added ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-blue-800 bg-white text-blue-800 hover:bg-blue-50"}`}>
      {added ? <><Check size={14} /> In review deck</> : <><Plus size={14} /> Add to SRS deck</>}
    </button>
  );
}

function HanjaExample({ word }) {
  const ex = word.ex;
  const keys = [word.ko, word.ko.replace(/다$/, ""), word.ko.slice(0, 2)].filter((k) => k.length > 1);
  const key = keys.find((k) => ex.includes(k));
  if (!key) return <div className="text-base text-stone-900" lang="ko">{ex}</div>;
  const i = ex.indexOf(key);
  return (
    <div className="text-base text-stone-900" lang="ko">
      {ex.slice(0, i)}<mark className="rounded bg-amber-200 px-0.5 font-bold text-stone-900">{key}</mark>{ex.slice(i + key.length)}
    </div>
  );
}

function HanjaWordCard({ word, rootId, inDeck, onAdd }) {
  const pos = rootId ? hanjaRootPos(word, rootId) : null;
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <HanjaWordGlyphs word={word} rootId={rootId} />
          <PlayBtn text={word.ko} />
        </div>
        {pos && <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${H_POS_CLASS[pos]}`}>{H_POS_LABEL[pos]}</span>}
      </div>
      <div className="mt-1 text-base font-bold text-stone-800">{word.en} <span className="ml-1 text-xs font-normal text-stone-400">{word.hj}</span></div>
      <HanjaFormula word={word} rootId={rootId} />
      <div className="mt-3 rounded-xl bg-stone-50 p-3">
        <HanjaExample word={word} />
        <div className="text-sm text-stone-500">{word.exEn}</div>
        <div className="mt-2"><SpeakButtons text={word.ex} small /></div>
      </div>
      <div className="mt-3"><SrsAddButton word={word} inDeck={inDeck} onAdd={onAdd} /></div>
    </div>
  );
}

function HanjaConstellation({ root, focus, onFocus }) {
  const W = 340, H = 230, cx = W / 2, cy = H / 2;
  const n = root.words.length;
  const nodes = root.words.map((w, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return { w, x: cx + Math.cos(a) * 128, y: cy + Math.sin(a) * 82, pos: hanjaRootPos(w, root.id) };
  });
  const col = { start: "#1e40af", middle: "#6d28d9", end: "#dc2626" };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full rounded-2xl border border-stone-200 bg-stone-50" role="img" aria-label={`Word tree for ${root.syl}`}>
      {nodes.map((nd, i) => <line key={`l${i}`} x1={cx} y1={cy} x2={nd.x} y2={nd.y} stroke={col[nd.pos]} strokeWidth={focus === i ? 3 : 1.5} strokeOpacity={0.55} />)}
      <circle cx={cx} cy={cy} r={30} fill="#dc2626" />
      <text x={cx} y={cy + 9} textAnchor="middle" fontSize="26" fontWeight="900" fill="#fff">{root.syl}</text>
      {nodes.map((nd, i) => {
        const wpx = Math.max(52, nd.w.ko.length * 17 + 18);
        return (
          <g key={i} onClick={() => onFocus(i)} style={{ cursor: "pointer" }} role="button" aria-label={`${nd.w.ko}: ${nd.w.en}`}>
            <rect x={nd.x - wpx / 2} y={nd.y - 15} width={wpx} height={30} rx={15} fill={focus === i ? col[nd.pos] : "#fff"} stroke={col[nd.pos]} strokeWidth={2} />
            <text x={nd.x} y={nd.y + 6} textAnchor="middle" fontSize="16" fontWeight="800" fill={focus === i ? "#fff" : "#1c1917"}>{nd.w.ko}</text>
          </g>
        );
      })}
    </svg>
  );
}

function HanjaTreeModal({ root, onClose, onOpenRoot, inDeck, onAdd, onCombine }) {
  const [focus, setFocus] = useState(null);
  const refs = useRef([]);
  useEffect(() => { setFocus(null); }, [root.id]);
  const pick = (i) => { setFocus(i); const el = refs.current[i]; if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "nearest" }); };
  return (
    <ModalShell title={`${root.syl} · ${root.meaning}`} icon={<Puzzle size={20} className="text-red-600" />} onClose={onClose}>
      <div className="mt-2 flex items-center gap-3">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-600 text-4xl font-black text-white">{root.syl}</div>
        <div className="flex-1">
          <div className="text-sm text-stone-500">{root.cat} · {root.words.length} words</div>
          <div className="text-sm text-stone-500">Hanja (reference only): <span className="text-base text-stone-700">{root.hj}</span></div>
          <div className="mt-1"><PlayBtn text={root.syl} /></div>
        </div>
      </div>
      {(root.note || root.sounds.length > 0) && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <div className="flex items-start gap-2"><AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <div>
              {root.note && <div lang="ko">{root.note}</div>}
              {root.sounds.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="font-bold">Same sound, different root:</span>
                  {root.sounds.map((id) => { const o = HANJA_ROOT_BY_ID[id]; return (
                    <button key={id} type="button" onClick={() => onOpenRoot(id)} className="rounded-full border border-amber-400 bg-white px-2.5 py-0.5 font-bold hover:bg-amber-100">{o.syl} {o.hj} · {o.meaning}</button>
                  ); })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <HanjaConstellation root={root} focus={focus} onFocus={pick} />
      <div className="mt-2 flex flex-wrap gap-2 text-xs">
        {["start", "middle", "end"].map((p) => <span key={p} className={`rounded-full px-2 py-0.5 font-bold ${H_POS_CLASS[p]}`}>{H_POS_LABEL[p]}</span>)}
      </div>
      <div className="mt-4 space-y-3">
        {root.words.map((w, i) => (
          <div key={w.ko} ref={(el) => (refs.current[i] = el)} className={focus === i ? "rounded-2xl ring-2 ring-blue-700" : ""}>
            <HanjaWordCard word={w} rootId={root.id} inDeck={inDeck} onAdd={onAdd} />
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onCombine(root.id)} className={`${modalBtn} mt-4 w-full`}><Shuffle size={18} /> Try {root.syl} in the Root Combiner</button>
    </ModalShell>
  );
}

function HanjaExplore({ explored, onOpen }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const ql = q.trim().toLowerCase();
  const list = HANJA_ROOTS.filter((r) => (cat === "All" || r.cat === cat) && (!ql ||
    r.syl.includes(ql) || r.hj.includes(q.trim()) || r.meaning.toLowerCase().includes(ql) ||
    r.words.some((w) => w.ko.includes(q.trim()) || w.en.toLowerCase().includes(ql))));
  return (
    <div>
      <label className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-stone-200 bg-white px-3 py-2 focus-within:border-blue-700">
        <Search size={18} className="text-stone-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a syllable, meaning, or word (학, water, 병원)" className="w-full bg-transparent text-base outline-none" aria-label="Search roots" />
        {q && <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="text-stone-400"><X size={16} /></button>}
      </label>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {["All", ...HANJA_CATEGORIES].map((c) => <button key={c} type="button" onClick={() => setCat(c)} className={`${W_CHIP(cat === c)} shrink-0`}>{c}</button>)}
      </div>
      {list.length === 0 && <div className="mt-6 text-center text-stone-500">No root matches “{q}”.</div>}
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {list.map((r) => {
          const seen = explored.includes(r.id);
          return (
            <button key={r.id} type="button" onClick={() => onOpen(r.id)}
              className={`relative rounded-2xl border-2 bg-white p-3 text-left hover:border-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${seen ? "border-emerald-300" : "border-stone-200"}`}>
              {seen && <span className="absolute right-2 top-2 text-emerald-600" title="Explored"><Check size={16} /></span>}
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black text-stone-900">{r.syl}</span>
                <span className="text-sm text-stone-400" title="Hanja — reference only">{r.hj}</span>
              </div>
              <div className="mt-1 text-sm font-bold leading-tight text-stone-800">{r.meaning}</div>
              <div className="mt-1 flex flex-wrap items-center gap-1 text-xs text-stone-500">
                <span>{r.words.length} words</span>
                {r.sounds.length > 0 && <span className="rounded-full bg-amber-100 px-1.5 font-bold text-amber-800">sound-alike</span>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function HanjaCombiner({ found, onFound, initialA, inDeck, onAdd }) {
  const [a, setA] = useState(initialA || null);
  const [b, setB] = useState(null);
  const [slot, setSlot] = useState(initialA ? "b" : "a");
  const [group, setGroup] = useState("root");
  const [q, setQ] = useState("");
  const [result, setResult] = useState(null);
  const [hint, setHint] = useState(null);
  const total = Object.keys(HANJA_COMBOS).length;

  const evaluate = (na, nb) => {
    setHint(null);
    if (!na || !nb) { setResult(null); return; }
    const key = `${na}+${nb}`;
    const w = HANJA_COMBOS[key];
    if (w) { const isNew = onFound(key); setResult({ kind: "hit", word: w, isNew }); return; }
    if (HANJA_COMBOS[`${nb}+${na}`]) { setResult({ kind: "swap" }); return; }
    setResult({ kind: "miss" });
  };
  const place = (id) => {
    if (slot === "a") { setA(id); setSlot("b"); evaluate(id, b); }
    else { setB(id); evaluate(a, id); }
  };
  const swap = () => { setA(b); setB(a); evaluate(b, a); };
  const clear = () => { setA(null); setB(null); setSlot("a"); setResult(null); setHint(null); };
  const giveHint = () => {
    const id = a || b;
    const keys = Object.keys(HANJA_COMBOS).filter((k) => k.split("+").includes(id) && !found.includes(k));
    if (!keys.length) { setHint("You’ve found every combination with this piece."); return; }
    const k = keys[Math.floor(Math.random() * keys.length)];
    const [x, y] = k.split("+");
    const other = HANJA_PIECES[x === id ? y : x];
    setHint(`Try ${HANJA_PIECES[id].syl} with ${other.syl}${other.hj ? ` (${other.hj})` : ""} — ${other.meaning}. It goes ${x === id ? "after" : "before"} ${HANJA_PIECES[id].syl}.`);
  };

  const ql = q.trim().toLowerCase();
  const bank = Object.values(HANJA_PIECES)
    .filter((p) => p.kind === group && (!ql || p.syl.includes(q.trim()) || p.meaning.toLowerCase().includes(ql)))
    .sort((x, y) => (group === "root" ? 0 : x.syl.localeCompare(y.syl, "ko")));
  const Slot = ({ id, which }) => {
    const p = id ? HANJA_PIECES[id] : null;
    const active = slot === which;
    return (
      <button type="button" onClick={() => setSlot(which)} aria-label={`Slot ${which.toUpperCase()}${p ? `: ${p.syl}` : ""}`}
        className={`flex h-24 w-24 flex-col items-center justify-center rounded-2xl border-2 ${active ? "border-blue-800 bg-blue-50" : "border-dashed border-stone-300 bg-white"}`}>
        {p ? <><span className="text-3xl font-black">{p.syl}</span><span className="px-1 text-center text-xs leading-tight text-stone-500">{p.meaning}</span></> : <span className="text-sm font-bold text-stone-400">{which === "a" ? "Root A" : "Root B"}</span>}
      </button>
    );
  };
  const discovered = found.map((k) => HANJA_COMBOS[k]).filter(Boolean);
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-bold text-stone-700">{found.length} / {total} combinations discovered</span>
        <span className="text-stone-500">+2 XP per new word</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-200"><div className="h-full bg-emerald-500" style={{ width: `${(100 * found.length) / total}%` }} /></div>

      <div className="mt-4 flex items-center justify-center gap-3">
        <Slot id={a} which="a" />
        <span className="text-2xl font-black text-stone-400">+</span>
        <Slot id={b} which="b" />
        <span className="text-2xl font-black text-stone-400">=</span>
        <div className="flex h-24 min-w-0 flex-1 items-center justify-center rounded-2xl border-2 border-stone-200 bg-white px-2 text-center" style={{ maxWidth: 160 }}>
          {result?.kind === "hit" ? <span className="text-3xl font-black text-blue-900">{result.word.ko}</span> : <span className="text-3xl font-black text-stone-300">?</span>}
        </div>
      </div>
      <div className="mt-3 flex justify-center gap-2">
        <button type="button" onClick={swap} disabled={!a && !b} className={`${modalBtn} py-2 text-sm`}><ArrowLeftRight size={16} /> Swap</button>
        <button type="button" onClick={clear} className={`${modalBtn} py-2 text-sm`}><RotateCcw size={16} /> Clear</button>
        <button type="button" onClick={giveHint} disabled={!a && !b} className={`${modalBtn} py-2 text-sm`}><Lightbulb size={16} /> Hint</button>
      </div>
      {hint && <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{hint}</div>}
      {result?.kind === "hit" && (
        <div className="mt-4">
          {result.isNew && <div className="mb-2 flex items-center gap-2 font-black text-emerald-700"><Sparkles size={18} /> New word unlocked! +2 XP</div>}
          <HanjaWordCard word={result.word} rootId={null} inDeck={inDeck} onAdd={onAdd} />
        </div>
      )}
      {result?.kind === "swap" && <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900"><b>Close!</b> Those two do make a word, but in the other order. Order changes meaning in compounds (the head comes last), so tap <b>Swap</b>.</div>}
      {result?.kind === "miss" && <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-3 text-sm text-stone-700">No word in this bank for that pair. Not every pair is a real word. Try a hint.</div>}

      <div className="mt-5 flex gap-2">
        {[["root", "Roots"], ["partner", "Partner syllables"], ["native", "Native Korean"]].map(([g, l]) => (
          <button key={g} type="button" onClick={() => setGroup(g)} className={W_CHIP(group === g)}>{l}</button>
        ))}
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter pieces (syllable or meaning)" aria-label="Filter pieces"
        className="mt-3 w-full rounded-xl border-2 border-stone-200 bg-white px-3 py-2 outline-none focus:border-blue-700" />
      <div className="mt-2 text-xs text-stone-500">Filling <b>{slot === "a" ? "Root A" : "Root B"}</b>. Tap a slot to switch.</div>
      <div className="mt-2 flex flex-wrap gap-2 overflow-y-auto pb-2" style={{ maxHeight: 260 }}>
        {bank.map((p) => (
          <button key={p.id} type="button" onClick={() => place(p.id)} title={p.meaning}
            className={`flex flex-col items-start rounded-xl border-2 px-2.5 py-1 text-left hover:border-blue-700 ${a === p.id || b === p.id ? "border-blue-800 bg-blue-50" : p.kind === "root" ? "border-red-200 bg-white" : p.kind === "native" ? "border-emerald-200 bg-white" : "border-stone-200 bg-white"}`}>
            <span className="text-lg font-black leading-tight">{p.syl} {p.hj && <span className="text-xs font-normal text-stone-400">{p.hj}</span>}</span>
            <span className="text-xs leading-tight text-stone-500">{p.meaning}</span>
          </button>
        ))}
      </div>
      {discovered.length > 0 && (
        <div className="mt-5">
          <div className="text-sm font-bold text-stone-700">Your discoveries</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {discovered.map((w) => (
              <button key={w.ko} type="button" onClick={() => speak(w.ko)} className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-900" title={w.en}>{w.ko} · <span className="font-normal">{w.en}</span></button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function makeDecodeQ(explored, decoded, lastKo) {
  const ok = HANJA_DECODE.filter((w) => w.parts.filter((p) => p.isRoot).every((p) => explored.includes(p.id)) && w.ko !== lastKo);
  if (!ok.length) return null;
  const fresh = ok.filter((w) => !decoded.includes(w.ko));
  const rich = fresh.filter((w) => w.parts.filter((p) => p.isRoot).length >= 2);
  const pool = rich.length ? rich : fresh.length ? fresh : ok;
  const word = pool[Math.floor(Math.random() * pool.length)];
  const others = uniq([...HANJA_DECODE, ...HANJA_ROOTS.flatMap((r) => r.words)].map((w) => w.en)).filter((e) => e !== word.en);
  return { word, choices: shuffleArr([word.en, ...shuffleArr(others).slice(0, 3)]), picked: null, hint: false };
}

function HanjaDecode({ explored, decoded, onResult, inDeck, onAdd, onGoExplore }) {
  const [q, setQ] = useState(() => makeDecodeQ(explored, decoded, null));
  if (!q) {
    const need = HANJA_DECODE.map((w) => ({ w, missing: uniq(w.parts.filter((p) => p.isRoot && !explored.includes(p.id)).map((p) => p.id)) }))
      .sort((x, y) => x.missing.length - y.missing.length)[0];
    return (
      <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5 text-center">
        <Compass size={32} className="mx-auto text-blue-800" />
        <div className="mt-2 text-lg font-black">Explore some roots first</div>
        <p className="mt-1 text-stone-600">Decode quizzes use only roots you’ve opened, so you’re reasoning from parts you’ve actually seen. Open {need.missing.map((id) => `${HANJA_ROOT_BY_ID[id].syl} (${HANJA_ROOT_BY_ID[id].meaning})`).join(" and ")} to unlock your first compound.</p>
        <button type="button" onClick={onGoExplore} className={`${modalBtn} mt-4`}><Search size={18} /> Go to Explore</button>
      </div>
    );
  }
  const { word, choices, picked, hint } = q;
  const answered = picked !== null;
  const correct = picked === word.en;
  const choose = (c) => {
    if (answered) return;
    setQ({ ...q, picked: c });
    onResult(word.ko, c === word.en, hint ? 3 : 5);
  };
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-bold text-stone-700">{decoded.length} / {HANJA_DECODE.length} compounds decoded</span>
        <span className="text-stone-500">+5 XP (+3 with hint)</span>
      </div>
      <div className="mt-3 rounded-3xl border border-stone-200 bg-white p-5">
        <div className="text-sm font-bold uppercase tracking-wide text-stone-500">What does this word mean?</div>
        <div className="mt-3 flex flex-wrap items-end justify-center gap-2">
          {word.parts.map((p, i) => (
            <div key={i} className="flex flex-col items-center">
              <span className={`rounded-xl px-2 py-1 text-4xl font-black ${p.isRoot ? "bg-red-600 text-white" : "bg-amber-100 text-amber-900"}`}>{p.syl}</span>
              <span className="mt-1 text-center text-xs leading-tight text-stone-500" style={{ maxWidth: 96 }}>
                {p.isRoot ? (hint || answered ? p.meaning : "root you know") : `${p.meaning} (new)`}
              </span>
            </div>
          ))}
          <PlayBtn text={word.ko} />
        </div>
        {!hint && !answered && (
          <div className="mt-3 text-center">
            <button type="button" onClick={() => setQ({ ...q, hint: true })} className="inline-flex items-center gap-1 text-sm font-bold text-blue-800 hover:underline"><Lightbulb size={14} /> Show root meanings (−2 XP)</button>
          </div>
        )}
        <div className="mt-4 grid gap-2">
          {choices.map((c) => {
            const isAns = c === word.en;
            const cls = !answered ? "border-stone-300 bg-white hover:border-blue-700" : isAns ? "border-emerald-500 bg-emerald-50 text-emerald-900" : c === picked ? "border-red-500 bg-red-50 text-red-900" : "border-stone-200 bg-white text-stone-400";
            return <button key={c} type="button" onClick={() => choose(c)} disabled={answered} className={`rounded-2xl border-2 px-4 py-3 text-left font-bold ${cls}`}>{c}</button>;
          })}
        </div>
      </div>
      {answered && (
        <div className="mt-4">
          <div className={`mb-2 flex items-center gap-2 font-black ${correct ? "text-emerald-700" : "text-red-700"}`}>
            {correct ? <><Check size={18} /> Decoded! +{hint ? 3 : 5} XP</> : <><X size={18} /> Not quite. Read the parts again:</>}
          </div>
          <HanjaWordCard word={word} rootId={null} inDeck={inDeck} onAdd={onAdd} />
          <button type="button" onClick={() => setQ(makeDecodeQ(explored, decoded, word.ko) || makeDecodeQ(explored, decoded, null))} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-800 px-4 py-3 font-black text-white hover:bg-blue-900">Next compound <ChevronRight size={18} /></button>
        </div>
      )}
    </div>
  );
}

function HanjaTab({ hanja, onExplore, onCombo, onDecode, inDeck, onAddWord }) {
  const [mode, setMode] = useState("explore");
  const [openId, setOpenId] = useState(null);
  const [combineFrom, setCombineFrom] = useState(null);
  const open = (id) => { setOpenId(id); onExplore(id); };
  const root = openId ? HANJA_ROOT_BY_ID[openId] : null;
  return (
    <div>
      <h1 className="text-2xl font-black text-stone-900">Hanja Roots <span className="text-stone-400">한자어</span></h1>
      <p className="mt-1 text-stone-600">Around 60% of Korean vocabulary is built from a few thousand Sino-Korean syllables. Learn one syllable’s meaning and you can partly read every word that contains it.</p>
      <div className="mt-3 flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">
        <Info size={16} className="mt-0.5 shrink-0" />
        <span>The Chinese characters (Hanja) are shown small, for <b>reference only</b>. Learn the Hangul syllable and its meaning. You never need to read or write Hanja.</span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[["Roots explored", hanja.explored.length, HANJA_ROOTS.length], ["Combos found", hanja.combos.length, Object.keys(HANJA_COMBOS).length], ["Decoded", hanja.decoded.length, HANJA_DECODE.length]].map(([l, v, t]) => (
          <div key={l} className="rounded-2xl border border-stone-200 bg-white p-2.5">
            <div className="text-xl font-black text-stone-900">{v}<span className="text-sm text-stone-400">/{t}</span></div>
            <div className="text-xs text-stone-500">{l}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-1 rounded-2xl bg-stone-200 p-1" role="tablist">
        {[["explore", "Explore", Search], ["combine", "Combine", Shuffle], ["decode", "Decode", Lightbulb]].map(([id, l, Ic]) => (
          <button key={id} type="button" role="tab" aria-selected={mode === id} onClick={() => setMode(id)}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-bold ${mode === id ? "bg-white text-blue-800 shadow" : "text-stone-600"}`}>
            <Ic size={16} /> {l}
          </button>
        ))}
      </div>
      {mode === "explore" && <HanjaExplore explored={hanja.explored} onOpen={open} />}
      {mode === "combine" && <HanjaCombiner key={combineFrom || "none"} found={hanja.combos} onFound={onCombo} initialA={combineFrom} inDeck={inDeck} onAdd={onAddWord} />}
      {mode === "decode" && <HanjaDecode explored={hanja.explored} decoded={hanja.decoded} onResult={onDecode} inDeck={inDeck} onAdd={onAddWord} onGoExplore={() => setMode("explore")} />}
      {root && (
        <HanjaTreeModal root={root} onClose={() => setOpenId(null)} onOpenRoot={open} inDeck={inDeck} onAdd={onAddWord}
          onCombine={(id) => { setCombineFrom(id); setOpenId(null); setMode("combine"); }} />
      )}
    </div>
  );
}
