
// ─────────────── Home-screen app (PWA) support ───────────────
const isStandalone = () => { try { return !!(window.navigator.standalone || window.matchMedia?.("(display-mode: standalone)").matches); } catch { return false; } };
let SW_RELOAD_ON_CHANGE = false;
// Registers the offline service worker — only in the hosted build (it ships a manifest), never inside claude.ai.
function registerServiceWorker(onWaiting) {
  try {
    const secure = window.location.protocol === "https:" || window.location.hostname === "localhost";
    if (!("serviceWorker" in navigator) || !secure || window.top !== window) return undefined;
    if (!document.querySelector('link[rel="manifest"]')) return undefined;
  } catch { return undefined; }
  let reg = null;
  const watch = (r) => {
    if (r.waiting && navigator.serviceWorker.controller) onWaiting(r.waiting);
    r.addEventListener("updatefound", () => {
      const w = r.installing;
      if (w) w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) onWaiting(w); });
    });
  };
  navigator.serviceWorker.register("./sw.js").then((r) => { reg = r; watch(r); }).catch(() => {});
  const onChange = () => { if (SW_RELOAD_ON_CHANGE) { SW_RELOAD_ON_CHANGE = false; window.location.reload(); } };
  const onVisible = () => { if (document.visibilityState === "visible" && reg) reg.update().catch(() => {}); };
  navigator.serviceWorker.addEventListener("controllerchange", onChange);
  document.addEventListener("visibilitychange", onVisible);
  try { navigator.storage?.persist?.().catch(() => {}); } catch { /* not supported */ }
  return () => { navigator.serviceWorker.removeEventListener("controllerchange", onChange); document.removeEventListener("visibilitychange", onVisible); };
}
function applyServiceWorkerUpdate(worker) {
  SW_RELOAD_ON_CHANGE = true;
  try { worker.postMessage({ type: "SKIP_WAITING" }); } catch { /* ignore */ }
  setTimeout(() => window.location.reload(), 3000);
}

// ─────────────── Contexts & shared UI ───────────────
const DictContext = createContext({ open: () => {} });
const RomContext = createContext(false);
const romShown = (mode, unitNumber) => mode === "on" || (mode === "auto" && Number(unitNumber) <= 2);

function KoreanText({ text, className = "" }) {
  const { open } = useContext(DictContext);
  const showRom = useContext(RomContext);
  if (text == null || text === "") return null;
  const parts = String(text).split(HANGUL_SPLIT);
  return (
    <span className={className}>
      {parts.map((p, i) =>
        HANGUL_RE.test(p) ? (
          <button
            key={i}
            type="button"
            onClick={(e) => { e.stopPropagation(); open(p, e.currentTarget.getBoundingClientRect(), showRom); }}
            className="inline rounded px-0.5 font-medium underline decoration-stone-400 decoration-dotted underline-offset-4 hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            {p}
          </button>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        )
      )}
    </span>
  );
}

function Rom({ text, className = "" }) {
  const show = useContext(RomContext);
  if (!show || !text || !HANGUL_RE.test(text)) return null;
  return <span className={`block text-sm italic text-stone-500 ${className}`}>{romanize(text.replace(/[ㄱ-ㅎㅏ-ㅣ]/g, ""))}</span>;
}

function SpeakButtons({ text, small = false }) {
  if (!text || !HANGUL_RE.test(text)) return null;
  const base = `inline-flex items-center gap-1 rounded-full border border-stone-300 bg-white font-medium text-stone-700 hover:border-blue-700 hover:text-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${small ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"}`;
  return (
    <span className="inline-flex gap-2">
      <button type="button" className={base} onClick={(e) => { e.stopPropagation(); speak(text, 1); }} aria-label={`Play ${text} at normal speed`}>
        <Volume2 size={small ? 14 : 16} /> 1.0×
      </button>
      <button type="button" className={base} onClick={(e) => { e.stopPropagation(); speak(text, 0.7); }} aria-label={`Play ${text} slowly`}>
        <Volume1 size={small ? 14 : 16} /> 0.7×
      </button>
    </span>
  );
}

function DictPopover({ entry, rect, showRom, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    const y0 = window.scrollY;
    const onScroll = () => { if (Math.abs(window.scrollY - y0) > 48) onClose(); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onClose);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onClose);
      window.removeEventListener("scroll", onScroll);
    };
  }, [onClose]);
  const W = 288;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const left = Math.min(Math.max(8, rect.left + rect.width / 2 - W / 2), Math.max(8, vw - W - 8));
  const style = rect.bottom < vh * 0.6 ? { left, top: rect.bottom + 8, width: W } : { left, bottom: vh - rect.top + 8, width: W };
  return (
    <div ref={ref} role="dialog" aria-label={`Dictionary: ${entry.word}`} className="fixed z-50 rounded-2xl border border-stone-200 bg-white p-4 text-left shadow-xl" style={style}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-2xl font-bold text-stone-900">{entry.word}</div>
          {showRom && <div className="text-sm italic text-stone-500">{romanize(entry.word)}</div>}
        </div>
        <button type="button" onClick={onClose} aria-label="Close dictionary" className="rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"><X size={18} /></button>
      </div>
      {entry.stem && entry.particle && <div className="mt-1 text-sm text-stone-500">{entry.stem} + {entry.particle.p}</div>}
      {entry.en
        ? <div className="mt-2 text-base text-stone-800">{entry.en}</div>
        : <div className="mt-2 text-sm text-stone-500">{entry.stem ? `“${entry.stem}” isn’t in this app’s dictionary yet.` : "Not in this app’s dictionary yet."}</div>}
      {entry.root && <div className="mt-1 text-sm text-stone-500">Root: {entry.root}</div>}
      {entry.particle && <div className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-sm text-amber-900"><b>{entry.particle.p}</b> — {entry.particle.info}</div>}
      <div className="mt-3"><SpeakButtons text={entry.word} small /></div>
    </div>
  );
}

function TaegeukMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="#0047A0" />
      <path transform="rotate(-90 16 16)" d="M16 2 A14 14 0 0 1 16 30 A7 7 0 0 1 16 16 A7 7 0 0 0 16 2 Z" fill="#CD2E3A" />
    </svg>
  );
}

function Header({ streak, xp, onOpenData }) {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white bg-opacity-95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <TaegeukMark />
          <div className="leading-tight">
            <div className="text-lg font-black tracking-tight text-stone-900">한국어 공부</div>
            <div className="text-xs text-stone-500">Beginner → TOPIK I</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-red-50 px-3 py-1.5 text-sm font-bold text-red-700" title="Daily streak"><Flame size={16} /> {streak}</div>
          <div className="flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-700" title="Total XP"><Zap size={16} /> {xp}</div>
          <button type="button" onClick={onOpenData} aria-label="Data and backup" className="flex h-10 w-10 items-center justify-center rounded-full text-stone-600 hover:bg-stone-100 hover:text-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700">
            <Database size={19} />
          </button>
        </div>
      </div>
    </header>
  );
}

const TABS = [
  { id: "learn", label: "Learn", Icon: GraduationCap },
  { id: "hangul", label: "Hangul", Icon: Languages },
  { id: "hanja", label: "Hanja", Icon: Puzzle },
  { id: "drills", label: "Drills", Icon: Dumbbell },
  { id: "game", label: "Shop", Icon: Store },
  { id: "review", label: "Review", Icon: Layers },
  { id: "vocab", label: "Settings", Icon: Settings },
];

function TabBar({ tab, setTab, dueCount }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-stone-200 bg-white" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="mx-auto grid max-w-3xl grid-cols-7">
        {TABS.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button key={id} type="button" onClick={() => setTab(id)} aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center gap-0.5 px-1 py-2.5 text-xs focus:outline-none focus-visible:bg-stone-100 ${active ? "font-bold text-blue-800" : "text-stone-500 hover:text-stone-800"}`}>
              <span className="relative">
                <Icon size={22} />
                {id === "review" && dueCount > 0 && (
                  <span style={{ minWidth: 20 }} className="absolute -right-3 -top-1.5 rounded-full bg-red-600 px-1.5 text-center text-xs font-bold leading-5 text-white">{dueCount > 99 ? "99+" : dueCount}</span>
                )}
              </span>
              <span className="w-full truncate text-center">{label}</span>
              {active && <span className="absolute top-0 h-1 w-10 rounded-b-full bg-red-600" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// ─────────────── Learn tab ───────────────
function LearnTab({ cur, state, dueCount, onOpenLesson, onGoReview, romMode }) {
  const completed = new Set(state.completedLessons);
  const { lessons, units, lessonById } = cur;
  const openUnits = new Set(units.filter((u) => u.open).map((u) => u.id));
  const chain = lessons.filter((l) => !openUnits.has(l.unitId));
  const isUnlocked = (id) => {
    const l = lessonById[id];
    if (l && openUnits.has(l.unitId)) return true;
    const i = chain.findIndex((x) => x.id === id);
    return i === 0 || completed.has(id) || (i > 0 && completed.has(chain[i - 1].id));
  };
  const next = lessons.find((l) => !completed.has(l.id) && isUnlocked(l.id));
  const doneCount = lessons.filter((l) => completed.has(l.id)).length;

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-3xl bg-blue-800 text-white shadow-lg">
        <div className="p-5 sm:p-6">
          <div className="text-sm text-blue-100">{doneCount} of {lessons.length} lessons complete · {units.length} unit{units.length === 1 ? "" : "s"} loaded</div>
          <h1 className="mt-1 text-2xl font-black leading-tight sm:text-3xl">{next ? next.title : "Every loaded lesson done — 잘했어요!"}</h1>
          {next && <p className="mt-1 text-blue-100">Unit {next.unitNumber} · {units[next.unitIndex].title}</p>}
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-blue-900">
            <div className="h-full rounded-full bg-red-500 transition-all" style={{ width: `${(doneCount / Math.max(1, lessons.length)) * 100}%` }} />
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            {next && (
              <button type="button" onClick={() => onOpenLesson(next.id)} className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 font-bold text-blue-900 shadow hover:bg-blue-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-400">
                {doneCount ? "Continue" : "Start learning"} <ChevronRight size={18} />
              </button>
            )}
            {dueCount > 0 && (
              <button type="button" onClick={onGoReview} className="inline-flex items-center gap-2 rounded-2xl border-2 border-white border-opacity-40 px-5 py-3 font-bold text-white hover:bg-white hover:bg-opacity-10 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-400">
                <Layers size={18} /> {dueCount} card{dueCount === 1 ? "" : "s"} due
              </button>
            )}
          </div>
        </div>
      </section>

      {units.map((unit) => {
        const ls = unit.lessons.map((l) => lessonById[l.id]).filter(Boolean);
        const unitDone = ls.filter((l) => completed.has(l.id)).length;
        return (
          <section key={unit.id} className={`rounded-3xl p-5 shadow-sm ${unit.badge ? "border-2 border-red-600 bg-amber-50" : "border border-stone-200 bg-white"}`}>
            {unit.badge && (
              <div className="-mx-5 -mt-5 mb-4 flex items-center gap-2 rounded-t-3xl bg-red-600 px-5 py-2.5 text-sm font-black tracking-wide text-white">
                <Compass size={18} /> {unit.badge}
              </div>
            )}
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase text-red-600">Unit {unit.displayNumber}</span>
                  {unit.open && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">Always open · any order</span>}
                  {unit.source !== "built-in" && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">{unit.source === "override" ? "Imported (replaces built-in)" : "Imported"}</span>}
                  {romMode === "auto" && unit.displayNumber === 3 && <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-bold text-stone-600">Hangul only from here</span>}
                </div>
                <h2 className="mt-0.5 text-xl font-black leading-snug text-stone-900">{unit.title}</h2>
                {unit.description && <p className="mt-1 text-sm text-stone-600">{unit.description}</p>}
              </div>
              <div className="shrink-0 rounded-full bg-stone-100 px-3 py-1 text-sm font-bold text-stone-600">{unitDone}/{ls.length}</div>
            </div>
            <ol className="mt-5">
              {ls.map((l, li) => {
                const done = completed.has(l.id);
                const unlocked = isUnlocked(l.id);
                const current = next && next.id === l.id;
                const dialogue = l.type === "dialogue";
                return (
                  <li key={l.id} className="relative pb-4 last:pb-0">
                    {li < ls.length - 1 && <span className={`absolute left-6 top-12 h-full w-0.5 ${done ? "bg-blue-800" : "bg-stone-200"}`} aria-hidden="true" />}
                    <button type="button" disabled={!unlocked} onClick={() => onOpenLesson(l.id)}
                      className={`relative flex w-full items-center gap-4 rounded-2xl p-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${unlocked ? "hover:bg-stone-50" : "cursor-not-allowed opacity-60"}`}>
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-black ${
                        done ? "bg-blue-800 text-white" : current ? "bg-red-600 text-white ring-4 ring-red-100" : unlocked ? "border-2 border-stone-300 bg-white text-stone-700" : "bg-stone-200 text-stone-500"
                      }`}>
                        {done ? <Check size={22} strokeWidth={3} /> : !unlocked ? <Lock size={18} /> : dialogue ? <MessageCircle size={20} /> : l.type === "concept" && !current ? <Lightbulb size={20} /> : current ? <Star size={20} fill="currentColor" /> : li + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold text-stone-900">{l.title}</span>
                        <span className="block text-sm text-stone-500">{dialogue ? `Dialogue · ${l.subtitle || ""}` : l.type === "concept" ? `Concept explorer · ${l.subtitle || ""}` : l.subtitle}</span>
                      </span>
                      {unlocked && <ChevronRight size={18} className="shrink-0 text-stone-400" />}
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}

// ─────────────── Lesson engine ───────────────
function evaluate(q, resp) {
  if (resp == null) return false;
  if (q.type === "build") {
    const s = resp.join(" ");
    return [q.answer, ...(q.alternatives || [])].some((a) => a.join(" ") === s);
  }
  return resp === q.answer;
}

function GrammarNoteCard({ lesson, unit, onStart }) {
  const g = lesson.grammarNote || { title: lesson.title, points: [], examples: [] };
  return (
    <div className="space-y-5">
      <div>
        <div className="text-xs font-bold uppercase text-red-600">Unit {lesson.unitNumber} · {unit.title}</div>
        <h1 className="mt-1 text-3xl font-black leading-tight text-stone-900">{lesson.title}</h1>
      </div>
      <section className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-amber-800"><BookOpen size={18} /> Grammar tip sheet</div>
        <h2 className="mt-2 text-xl font-bold leading-snug text-stone-900">{g.title}</h2>
        <ul className="mt-3 space-y-3">
          {(g.points || []).map((p, i) => (
            <li key={i} className="flex gap-3 text-base leading-relaxed text-stone-800">
              <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-red-600" />
              <span><KoreanText text={p} /></span>
            </li>
          ))}
        </ul>
      </section>
      {(g.tables || []).map((t, ti) => (
        <section key={ti} className="rounded-3xl border border-stone-200 bg-white p-5">
          <h3 className="text-sm font-bold text-stone-500">{t.title}</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr>{(t.headers || []).map((h, i) => <th key={i} className="border-b-2 border-stone-200 px-2 py-2 align-bottom text-sm font-bold text-stone-600">{h}</th>)}</tr>
              </thead>
              <tbody>
                {(t.rows || []).map((r, ri) => (
                  <tr key={ri} className="border-b border-stone-100">
                    {r.map((c, ci) => <td key={ci} className="px-2 py-2 text-base text-stone-900"><KoreanText text={c} /></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      {(g.examples || []).length > 0 && (
        <section className="rounded-3xl border border-stone-200 bg-white p-5">
          <h3 className="text-sm font-bold text-stone-500">Examples</h3>
          <ul className="mt-3 divide-y divide-stone-100">
            {g.examples.map((ex, i) => {
              const spoken = ex.ko.split("→").pop().trim();
              return (
                <li key={i} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="text-xl text-stone-900"><KoreanText text={ex.ko} /></div>
                    <Rom text={spoken} />
                    <div className="text-sm text-stone-500">{ex.en}</div>
                  </div>
                  <SpeakButtons text={spoken} small />
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {(g.pitfalls || []).length > 0 && (
        <section className="rounded-3xl border border-red-200 bg-red-50 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-red-800"><AlertTriangle size={16} /> Common mistakes</h3>
          <ul className="mt-2 space-y-2">
            {g.pitfalls.map((p, i) => <li key={i} className="text-base leading-relaxed text-stone-800"><KoreanText text={p} /></li>)}
          </ul>
        </section>
      )}
      {(lesson.vocab || []).length > 0 && (
        <section>
          <h3 className="text-sm font-bold text-stone-500">New words ({lesson.vocab.length}) — tap for meaning</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {lesson.vocab.map((v) => (
              <span key={v.ko} className="rounded-2xl border border-stone-200 bg-white px-3 py-1.5 text-base">
                <KoreanText text={v.ko} />
                <Rom text={v.ko} className="text-xs" />
              </span>
            ))}
          </div>
        </section>
      )}
      <button type="button" onClick={onStart} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-800 px-6 py-4 text-lg font-bold text-white shadow hover:bg-blue-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300">
        Start exercises <ChevronRight size={20} />
      </button>
    </div>
  );
}

function BuildQuestion({ q, onChange, locked, label = "Build the Korean" }) {
  const { open } = useContext(DictContext);
  const tiles = useMemo(() => shuffle([...q.answer, ...(q.distractors || [])]), [q]);
  const [picked, setPicked] = useState([]);
  useEffect(() => { onChange(picked.length ? picked.map((i) => tiles[i]) : null); }, [picked]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div>
      <div className="text-sm font-bold text-stone-500">{label}</div>
      <div className="mt-2 text-2xl font-bold leading-snug text-stone-900"><KoreanText text={q.prompt} /></div>
      <div style={{ minHeight: 64 }} className="mt-6 flex flex-wrap items-center gap-2 border-b-2 border-dashed border-stone-300 pb-3" aria-label="Your answer">
        {picked.length === 0 && <span className="text-stone-400">Tap words below in order…</span>}
        {picked.map((ti) => (
          <button key={ti} type="button" disabled={locked} onClick={() => setPicked((p) => p.filter((x) => x !== ti))}
            className="rounded-xl border-2 border-blue-800 bg-blue-50 px-4 py-2.5 text-xl font-medium text-blue-900 shadow-sm hover:bg-blue-100 disabled:cursor-default">
            {tiles[ti]}
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-2.5">
        {tiles.map((w, ti) => {
          const used = picked.includes(ti);
          return (
            <div key={ti} className={`inline-flex overflow-hidden rounded-xl border-2 shadow-sm ${used ? "border-stone-200 bg-stone-100" : "border-stone-300 bg-white"}`}>
              <button type="button" disabled={used || locked} onClick={() => setPicked((p) => [...p, ti])}
                className={`px-4 py-2.5 text-xl font-medium ${used ? "text-transparent" : "text-stone-900 hover:bg-stone-50"}`}>
                {w}
              </button>
              {!used && (
                <button type="button" aria-label={`Look up ${w}`} onClick={(e) => open(w, e.currentTarget.getBoundingClientRect(), false)}
                  className="border-l border-stone-200 px-2 text-stone-400 hover:bg-amber-50 hover:text-amber-700">
                  <Search size={15} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ChoiceButton({ label, selected, state, onClick, disabled }) {
  const tone =
    state === "right" ? "border-emerald-600 bg-emerald-50 text-emerald-900"
    : state === "wrong" ? "border-red-600 bg-red-50 text-red-900"
    : selected ? "border-blue-800 bg-blue-50 text-blue-900"
    : "border-stone-300 bg-white text-stone-900 hover:border-stone-400 hover:bg-stone-50";
  return (
    <button type="button" disabled={disabled} onClick={onClick} aria-pressed={selected} style={{ minHeight: 56 }}
      className={`rounded-2xl border-2 px-4 py-3 text-left text-lg font-medium shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 disabled:cursor-default ${tone}`}>
      {label}
    </button>
  );
}

function ListenQuestion({ q, onChange, result }) {
  const choices = useMemo(() => shuffle(uniq([...(q.choices || []), q.answer])), [q]);
  const [sel, setSel] = useState(null);
  useEffect(() => { const t = setTimeout(() => speak(q.audio, 1), 350); return () => clearTimeout(t); }, [q]);
  const choose = (c) => { setSel(c); onChange(c); };
  return (
    <div>
      <div className="text-sm font-bold text-stone-500">Listen</div>
      <div className="mt-2 text-2xl font-bold text-stone-900">{q.prompt || "What do you hear?"}</div>
      <div className="mt-6 flex items-center gap-4">
        <button type="button" onClick={() => speak(q.audio, 1)} aria-label="Play audio"
          className="flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-800 text-white shadow-lg hover:bg-blue-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300">
          <Volume2 size={36} />
        </button>
        <button type="button" onClick={() => speak(q.audio, 0.7)} aria-label="Play audio slowly"
          className="flex h-14 items-center gap-1.5 rounded-2xl border-2 border-stone-300 bg-white px-4 font-bold text-stone-700 hover:border-blue-700 hover:text-blue-800">
          <Volume1 size={20} /> 0.7×
        </button>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {choices.map((c) => (
          <ChoiceButton key={c} label={c} selected={sel === c} disabled={!!result} onClick={() => choose(c)}
            state={result ? (c === q.answer ? "right" : c === sel ? "wrong" : null) : null} />
        ))}
      </div>
    </div>
  );
}

function FillQuestion({ q, onChange, result }) {
  const choices = useMemo(() => shuffle(uniq([...(q.choices || []), q.answer])), [q]);
  const [sel, setSel] = useState(null);
  const choose = (c) => { setSel(c); onChange(c); };
  const blankTone = result ? (result.correct ? "border-emerald-600 text-emerald-800" : "border-red-600 text-red-700") : sel ? "border-blue-800 text-blue-900" : "border-stone-400 text-stone-300";
  return (
    <div>
      <div className="text-sm font-bold text-stone-500">Fill in the blank</div>
      <div className="mt-3 text-2xl leading-loose text-stone-900">
        <KoreanText text={q.before} />
        <span style={{ minWidth: 64 }} className={`mx-1 inline-block border-b-4 px-2 text-center font-bold ${blankTone}`}>{sel || "?"}</span>
        <KoreanText text={q.after} />
      </div>
      {q.translation && <div className="mt-1 text-base text-stone-500">{q.translation}</div>}
      <div className="mt-6 grid grid-cols-2 gap-3">
        {choices.map((c) => (
          <ChoiceButton key={c} label={c} selected={sel === c} disabled={!!result} onClick={() => choose(c)}
            state={result ? (c === q.answer ? "right" : c === sel ? "wrong" : null) : null} />
        ))}
      </div>
    </div>
  );
}

function FeedbackPanel({ correct, answerLine, audio, explanation, onContinue, continueLabel = "Continue", wrongNote, onRetry }) {
  return (
    <div className={`border-t-4 ${correct ? "border-emerald-500 bg-emerald-50" : "border-red-500 bg-red-50"}`}>
      <div className="mx-auto max-w-3xl overflow-y-auto px-4 py-4" style={{ maxHeight: "55vh" }}>
        <div className={`flex items-center gap-2 text-xl font-black ${correct ? "text-emerald-800" : "text-red-800"}`}>
          {correct ? <Check size={24} strokeWidth={3} /> : <X size={24} strokeWidth={3} />}
          {correct ? "정답! Correct" : "Not quite"}
        </div>
        {answerLine && (
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <div className="text-lg text-stone-900">
              <span className="text-sm text-stone-500">{correct ? "Answer: " : "Correct answer: "}</span><KoreanText text={answerLine} />
              <Rom text={audio} />
            </div>
            {audio && <SpeakButtons text={audio} small />}
          </div>
        )}
        {explanation && <p className="mt-2 text-base leading-relaxed text-stone-700"><KoreanText text={explanation} /></p>}
        {!correct && wrongNote && <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-red-700"><Layers size={15} /> {wrongNote}</p>}
        <div className="mt-4 flex gap-2">
          {onRetry && !correct && (
            <button type="button" onClick={onRetry} autoFocus className="flex-1 rounded-2xl bg-red-600 px-6 py-4 text-lg font-bold text-white shadow hover:bg-red-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300">Try again</button>
          )}
          {(!onRetry || correct) && (
            <button type="button" onClick={onContinue} autoFocus
              className={`flex-1 rounded-2xl px-6 py-4 text-lg font-bold text-white shadow focus:outline-none focus-visible:ring-4 ${correct ? "bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-300" : "bg-red-600 hover:bg-red-700 focus-visible:ring-red-300"}`}>
              {continueLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function questionAnswer(q) {
  if (q.type === "build") { const a = q.answer.join(" "); return { line: a, audio: a }; }
  if (q.type === "listen") return { line: HANGUL_RE.test(q.answer) ? q.audio : `${q.audio} — ${q.answer}`, audio: q.audio };
  if (q.type === "choice") return { line: q.answer, audio: q.audio || (HANGUL_RE.test(q.answer) && !/[a-z]/i.test(q.answer) ? q.answer : "") };
  return { line: q.full || `${q.before || ""}${q.answer}${q.after || ""}`, audio: q.full || "" };
}

function LessonComplete({ summary, onExit, dueCount, onGoReview, children }) {
  const pct = Math.round((summary.firstTry / Math.max(1, summary.total)) * 100);
  return (
    <div className="flex flex-col items-center py-8 text-center">
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-amber-100 text-amber-600"><Trophy size={48} /></div>
      <h1 className="mt-5 text-3xl font-black text-stone-900">{summary.heading || "Lesson complete"}</h1>
      <p className="mt-1 text-stone-600">{summary.title}</p>
      <div className="mt-6 grid w-full max-w-md grid-cols-3 gap-3">
        {[
          { label: "XP earned", value: `+${summary.xp}`, tone: "text-amber-700" },
          { label: "First-try", value: `${pct}%`, tone: "text-blue-800" },
          { label: "New cards", value: summary.newCards, tone: "text-red-600" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-stone-200 bg-white p-4">
            <div className={`text-2xl font-black ${s.tone}`}>{s.value}</div>
            <div className="text-xs text-stone-500">{s.label}</div>
          </div>
        ))}
      </div>
      {children}
      <div className="mt-8 flex w-full max-w-md flex-col gap-3">
        <button type="button" onClick={onExit} className="rounded-2xl bg-blue-800 px-6 py-4 text-lg font-bold text-white shadow hover:bg-blue-900">Back to lessons</button>
        {dueCount > 0 && (
          <button type="button" onClick={onGoReview} className="rounded-2xl border-2 border-stone-300 bg-white px-6 py-4 text-lg font-bold text-stone-800 hover:bg-stone-50">Review {dueCount} card{dueCount === 1 ? "" : "s"} now</button>
        )}
      </div>
    </div>
  );
}

function LessonTopBar({ onExit, progress, max, xp }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <button type="button" onClick={onExit} aria-label="Exit" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-stone-500 hover:bg-stone-200 hover:text-stone-800"><X size={22} /></button>
      <div className="h-3 flex-1 overflow-hidden rounded-full bg-stone-200" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={progress}>
        <div className="h-full rounded-full bg-red-600 transition-all" style={{ width: `${(progress / Math.max(1, max)) * 100}%` }} />
      </div>
      <div className="flex shrink-0 items-center gap-1 text-sm font-bold text-amber-700"><Zap size={16} /> {xp}</div>
    </div>
  );
}

function LessonPlayer({ lesson, unit, onExit, onComplete, onMistake, dueCount, onGoReview }) {
  const qs = lesson.questions;
  const [phase, setPhase] = useState("note");
  const [queue, setQueue] = useState(() => qs.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [response, setResponse] = useState(null);
  const [result, setResult] = useState(null);
  const [wrongSet, setWrongSet] = useState(() => new Set());
  const [doneSet, setDoneSet] = useState(() => new Set());
  const [xp, setXp] = useState(0);
  const [summary, setSummary] = useState(null);
  const topRef = useRef(null);

  const qi = queue[pos];
  const q = qs[qi];

  const check = () => {
    if (!q || response == null) return;
    const correct = evaluate(q, response);
    setResult({ correct });
    if (correct) {
      setDoneSet((s) => new Set(s).add(qi));
      if (!wrongSet.has(qi)) setXp((x) => x + 10);
    } else {
      setWrongSet((s) => new Set(s).add(qi));
      setQueue((qq) => [...qq, qi]);
      onMistake(`m:${q.id}`, mistakeCardFor(q, lesson));
    }
  };
  const next = () => {
    const np = pos + 1;
    if (np >= queue.length) {
      const total = xp + 20;
      const newCards = onComplete(lesson.id, total);
      setSummary({ xp: total, firstTry: qs.length - wrongSet.size, total: qs.length, newCards, title: lesson.title });
      setPhase("done");
    } else {
      setPos(np);
      setResponse(null);
      setResult(null);
    }
    topRef.current?.scrollIntoView({ block: "start" });
  };

  useEffect(() => {
    if (phase !== "quiz") return undefined;
    const onKey = (e) => {
      if (e.key !== "Enter" || ["TEXTAREA", "INPUT"].includes(e.target?.tagName)) return;
      if (!result && response != null) { e.preventDefault(); check(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (phase === "done" && summary) return <LessonComplete summary={summary} onExit={onExit} dueCount={dueCount} onGoReview={onGoReview} />;
  const ans = q ? questionAnswer(q) : null;

  return (
    <div ref={topRef}>
      <LessonTopBar onExit={onExit} progress={phase === "note" ? 0 : doneSet.size} max={qs.length} xp={xp} />
      {phase === "note" && (lesson.type === "concept"
        ? <ConceptDeck lesson={lesson} unit={unit} onStart={() => setPhase("quiz")} />
        : <GrammarNoteCard lesson={lesson} unit={unit} onStart={() => setPhase("quiz")} />)}
      {phase === "quiz" && q && (
        <>
          <div key={`${pos}-${qi}`} className="pb-64" data-qid={q.id}>
            <div className="mb-3 text-xs font-bold text-stone-400">{lesson.type === "concept" ? "Question" : "Exercise"} {Math.min(doneSet.size + 1, qs.length)} of {qs.length}</div>
            {wrongSet.has(qi) && !result && <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700"><RotateCcw size={14} /> Second try</div>}
            {q.type === "build" && <BuildQuestion q={q} onChange={setResponse} locked={!!result} />}
            {q.type === "listen" && <ListenQuestion q={q} onChange={setResponse} result={result} />}
            {q.type === "fill" && <FillQuestion q={q} onChange={setResponse} result={result} />}
            {q.type === "choice" && <ChoiceQuestion q={q} onChange={setResponse} result={result} />}
          </div>
          <div className="fixed bottom-0 left-0 right-0 z-30" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
            {result ? (
              <FeedbackPanel correct={result.correct} answerLine={ans.line} audio={ans.audio} explanation={q.explanation} onContinue={next}
                wrongNote="Added to your SRS Review deck. You’ll see this question again at the end of the lesson." />
            ) : (
              <div className="border-t border-stone-200 bg-white">
                <div className="mx-auto max-w-3xl px-4 py-4">
                  <button type="button" onClick={check} disabled={response == null}
                    className="w-full rounded-2xl bg-blue-800 px-6 py-4 text-lg font-bold text-white shadow hover:bg-blue-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:shadow-none">
                    Check
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ─────────────── Dialogue roleplay ───────────────
const youLineText = (ln) => (ln.mode === "choose" ? (ln.options.find((o) => o.correct) || {}).ko || "" : ln.answer.join(" "));

function Bubble({ side, name, ko, en, showEn }) {
  const npc = side === "npc";
  return (
    <div className={`flex ${npc ? "justify-start" : "justify-end"}`}>
      <div className={`max-w-md rounded-3xl px-4 py-3 shadow-sm ${npc ? "rounded-tl-md border border-stone-200 bg-white" : "rounded-tr-md bg-blue-800 text-white"}`}>
        <div className={`text-xs font-bold ${npc ? "text-red-600" : "text-blue-200"}`}>{name}</div>
        <div className={`mt-0.5 text-xl leading-snug ${npc ? "text-stone-900" : "text-white"}`}>{npc ? <KoreanText text={ko} /> : ko}</div>
        {npc ? <Rom text={ko} /> : null}
        {showEn && en && <div className={`mt-1 text-sm ${npc ? "text-stone-500" : "text-blue-100"}`}>{en}</div>}
        <div className="mt-2 flex gap-2">
          <button type="button" onClick={() => speak(ko, 1)} aria-label="Play line" className={`rounded-full p-1.5 ${npc ? "text-stone-500 hover:bg-stone-100 hover:text-blue-800" : "text-blue-100 hover:bg-blue-700"}`}><Volume2 size={16} /></button>
          <button type="button" onClick={() => speak(ko, 0.7)} aria-label="Play line slowly" className={`rounded-full p-1.5 ${npc ? "text-stone-500 hover:bg-stone-100 hover:text-blue-800" : "text-blue-100 hover:bg-blue-700"}`}><Volume1 size={16} /></button>
        </div>
      </div>
    </div>
  );
}

function DialoguePlayer({ lesson, unit, onExit, onComplete, onMistake, dueCount, onGoReview }) {
  const lines = lesson.lines;
  const totalTurns = lines.filter((l) => l.speaker === "you").length;
  const [phase, setPhase] = useState("intro");
  const [shown, setShown] = useState([]);
  const [idx, setIdx] = useState(0);
  const [sel, setSel] = useState(null);
  const [buildResp, setBuildResp] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const [wrongTurns, setWrongTurns] = useState(() => new Set());
  const [doneTurns, setDoneTurns] = useState(0);
  const [showEn, setShowEn] = useState(false);
  const [summary, setSummary] = useState(null);
  const [pending, setPending] = useState(false);
  const endRef = useRef(null);
  const npcName = lesson.npc?.name || "NPC";

  const advanceFrom = (start, base) => {
    let i = start;
    const add = [];
    while (i < lines.length && lines[i].speaker === "npc") { add.push({ kind: "npc", line: lines[i] }); i += 1; }
    const nextShown = [...base, ...add];
    setShown(nextShown);
    setIdx(i);
    if (add.length) setTimeout(() => speak(add[add.length - 1].line.ko, 1), 250);
    return { i, nextShown };
  };
  const start = () => { setPhase("play"); advanceFrom(0, []); };

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [shown.length, idx, result]);

  const cur = lines[idx];
  const isTurn = phase === "play" && !pending && cur && cur.speaker === "you";
  const options = useMemo(() => (cur && cur.mode === "choose" ? shuffle(cur.options) : []), [cur]);
  const buildQ = useMemo(() => (cur && cur.mode === "build" ? { prompt: cur.task, answer: cur.answer, distractors: cur.distractors || [] } : null), [cur]);

  const check = () => {
    if (!isTurn) return;
    let correct; let why;
    if (cur.mode === "choose") {
      const opt = cur.options.find((o) => o.ko === sel);
      if (!opt) return;
      correct = !!opt.correct; why = opt.why || "";
    } else {
      if (!buildResp) return;
      const s = buildResp.join(" ");
      correct = [cur.answer, ...(cur.alternatives || [])].some((a) => a.join(" ") === s);
      why = cur.explanation || "";
    }
    setResult({ correct, why });
    if (!correct) {
      setWrongTurns((w) => new Set(w).add(cur.id));
      onMistake(`m:${cur.id}`, { front: cur.task, back: youLineText(cur), note: [cur.en, cur.mode === "choose" ? (cur.options.find((o) => o.correct) || {}).why : cur.explanation].filter(Boolean).join(" — "), audio: youLineText(cur), source: lesson.title });
    }
  };
  const retry = () => { setResult(null); setSel(null); setBuildResp(null); setAttempt((a) => a + 1); };
  const cont = () => {
    const text = youLineText(cur);
    speak(text, 1);
    const base = [...shown, { kind: "you", line: cur, text }];
    setResult(null); setSel(null); setBuildResp(null); setAttempt(0);
    setDoneTurns((d) => d + 1);
    setPending(true);
    setShown(base);
    setTimeout(() => {
      setPending(false);
      const { i, nextShown } = advanceFrom(idx + 1, base);
      if (i >= lines.length) finish(nextShown);
    }, 900);
  };
  const finish = (finalShown) => {
    const firstTry = totalTurns - wrongTurns.size;
    const xp = 30 + (wrongTurns.size === 0 ? 10 : 0);
    const newCards = onComplete(lesson.id, xp);
    setSummary({ xp, firstTry, total: totalTurns, newCards, title: lesson.title, heading: "Conversation complete" });
    setShown(finalShown);
    setPhase("done");
  };

  useEffect(() => {
    if (phase !== "play") return undefined;
    const onKey = (e) => {
      if (e.key !== "Enter" || ["TEXTAREA", "INPUT"].includes(e.target?.tagName)) return;
      if (isTurn && !result && (sel || buildResp)) { e.preventDefault(); check(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const transcript = (
    <div className="space-y-3">
      {shown.map((s, i) => s.kind === "npc"
        ? <Bubble key={i} side="npc" name={npcName} ko={s.line.ko} en={s.line.en} showEn={showEn} />
        : <Bubble key={i} side="you" name="You" ko={s.text} en={s.line.en} showEn={showEn} />)}
    </div>
  );

  if (phase === "done" && summary) {
    const all = lines.map((l) => (l.speaker === "npc" ? l.ko : youLineText(l)));
    return (
      <LessonComplete summary={summary} onExit={onExit} dueCount={dueCount} onGoReview={onGoReview}>
        <div className="mt-6 w-full max-w-lg text-left">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-stone-900">Full conversation</h2>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowEn((v) => !v)} className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 hover:border-blue-700">{showEn ? <EyeOff size={14} /> : <Eye size={14} />} English</button>
              <button type="button" onClick={() => speakSequence(all, 0.9)} className="inline-flex items-center gap-1.5 rounded-full bg-blue-800 px-3 py-1.5 text-sm font-bold text-white hover:bg-blue-900"><Play size={14} /> Play all</button>
            </div>
          </div>
          {transcript}
        </div>
      </LessonComplete>
    );
  }

  return (
    <div>
      <LessonTopBar onExit={onExit} progress={doneTurns} max={totalTurns} xp={doneTurns * 10} />
      <div className="text-xs font-bold uppercase text-red-600">Unit {lesson.unitNumber} · Dialogue roleplay</div>
      <h1 className="mt-1 text-2xl font-black leading-tight text-stone-900">{lesson.title}</h1>
      {phase === "intro" ? (
        <div className="mt-5 space-y-5">
          <section className="rounded-3xl border border-stone-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-stone-500"><MessageCircle size={16} /> The situation</div>
            <p className="mt-2 text-lg leading-relaxed text-stone-800"><KoreanText text={lesson.scenario} /></p>
            <p className="mt-3 text-sm text-stone-500">You’ll talk with <b className="text-stone-800">{npcName}</b>{lesson.npc?.role ? ` (${lesson.npc.role})` : ""}. Their lines play aloud — tap any word for its meaning. On your turns, build or choose the natural reply.</p>
          </section>
          <button type="button" onClick={start} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-800 px-6 py-4 text-lg font-bold text-white shadow hover:bg-blue-900">
            <Play size={20} /> Start conversation
          </button>
        </div>
      ) : (
        <div className="mt-4 pb-96">
          <div className="mb-4 flex justify-end">
            <button type="button" onClick={() => setShowEn((v) => !v)} aria-pressed={showEn} className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 hover:border-blue-700">
              {showEn ? <EyeOff size={14} /> : <Eye size={14} />} {showEn ? "Hide English" : "Show English"}
            </button>
          </div>
          {transcript}
          <div ref={endRef} />
        </div>
      )}
      {isTurn && (
        <div className="fixed bottom-0 left-0 right-0 z-30" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          {result ? (
            <FeedbackPanel correct={result.correct} answerLine={result.correct ? youLineText(cur) : ""} audio={result.correct ? youLineText(cur) : ""}
              explanation={result.why} onContinue={cont} onRetry={retry} wrongNote="Saved to your SRS Review deck." />
          ) : (
            <div className="border-t border-stone-200 bg-white shadow-2xl">
              <div className="mx-auto max-w-3xl overflow-y-auto px-4 py-4" style={{ maxHeight: "60vh" }} data-line={cur.id}>
                <div className="text-xs font-bold uppercase text-blue-800">Your turn · {doneTurns + 1} of {totalTurns}</div>
                {cur.mode === "choose" ? (
                  <>
                    <div className="mt-1 text-lg font-bold text-stone-900">{cur.task}</div>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {options.map((o) => (
                        <ChoiceButton key={o.ko} label={o.ko} selected={sel === o.ko} onClick={() => setSel(o.ko)} />
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="mt-1" key={attempt}>
                    <BuildQuestion q={buildQ} onChange={setBuildResp} locked={false} label="Build your reply" />
                  </div>
                )}
                <button type="button" onClick={check} disabled={cur.mode === "choose" ? !sel : !buildResp}
                  className="mt-4 w-full rounded-2xl bg-blue-800 px-6 py-4 text-lg font-bold text-white shadow hover:bg-blue-900 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:shadow-none">
                  Say it
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────── Hangul Lab ───────────────
function DrawingPad({ guide }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const strokesRef = useRef([]);
  const currentRef = useRef(null);
  const [size, setSize] = useState(300);
  const [showGuide, setShowGuide] = useState(true);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const measure = () => setSize(Math.max(200, Math.min(340, Math.floor(el.clientWidth))));
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { strokesRef.current = []; currentRef.current = null; setCount(0); }, [guide]);

  const redraw = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    if (c.width !== Math.round(size * dpr)) { c.width = Math.round(size * dpr); c.height = Math.round(size * dpr); }
    const ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#fffdf7";
    ctx.fillRect(0, 0, size, size);
    ctx.save();
    ctx.strokeStyle = "#e8c4bf";
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(size / 2, 0); ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2); ctx.lineTo(size, size / 2);
    ctx.moveTo(0, 0); ctx.lineTo(size, size);
    ctx.moveTo(size, 0); ctx.lineTo(0, size);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "rgba(205,46,58,0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, size - 2, size - 2);
    if (showGuide && guide) {
      ctx.fillStyle = "rgba(28,25,23,0.11)";
      ctx.font = `500 ${Math.round(size * 0.7)}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(guide, size / 2, size / 2 + size * 0.03);
    }
    const lw = Math.max(6, size * 0.035);
    ctx.strokeStyle = "#1c1917";
    ctx.fillStyle = "#1c1917";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = lw;
    const all = currentRef.current ? [...strokesRef.current, currentRef.current] : strokesRef.current;
    for (const s of all) {
      if (s.length === 1) { ctx.beginPath(); ctx.arc(s[0].x * size, s[0].y * size, lw / 2, 0, Math.PI * 2); ctx.fill(); continue; }
      ctx.beginPath();
      ctx.moveTo(s[0].x * size, s[0].y * size);
      for (let i = 1; i < s.length; i++) ctx.lineTo(s[i].x * size, s[i].y * size);
      ctx.stroke();
    }
  }, [size, showGuide, guide]);

  useEffect(() => { redraw(); }, [redraw, count]);
  useEffect(() => { document.fonts?.ready?.then(() => redraw()).catch(() => {}); }, [redraw]);

  const pt = (e) => { const r = canvasRef.current.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
  const down = (e) => { e.preventDefault(); try { canvasRef.current.setPointerCapture(e.pointerId); } catch { /* ignore */ } currentRef.current = [pt(e)]; redraw(); };
  const move = (e) => { if (!currentRef.current) return; e.preventDefault(); currentRef.current.push(pt(e)); redraw(); };
  const up = () => { if (!currentRef.current) return; strokesRef.current.push(currentRef.current); currentRef.current = null; setCount(strokesRef.current.length); };
  const undo = () => { strokesRef.current.pop(); setCount(strokesRef.current.length); };
  const clear = () => { strokesRef.current = []; setCount(0); };

  const tool = "inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 hover:border-blue-700 hover:text-blue-800 disabled:opacity-40";
  return (
    <div>
      <div ref={wrapRef} className="w-full" style={{ maxWidth: 340 }}>
        <canvas ref={canvasRef} style={{ width: size, height: size, touchAction: "none" }} className="block rounded-2xl shadow-inner"
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} aria-label={`Drawing pad for ${guide}`} role="img" />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className={tool} onClick={undo} disabled={count === 0}><Undo2 size={15} /> Undo</button>
        <button type="button" className={tool} onClick={clear} disabled={count === 0}><Eraser size={15} /> Clear</button>
        <button type="button" className={tool} onClick={() => setShowGuide((g) => !g)} aria-pressed={showGuide}>{showGuide ? <EyeOff size={15} /> : <Eye size={15} />} {showGuide ? "Hide guide" : "Show guide"}</button>
        <span className="text-sm text-stone-500">{count} stroke{count === 1 ? "" : "s"}</span>
      </div>
      <p className="mt-2 text-xs text-stone-500">Stroke order: top to bottom, left to right. Horizontal strokes before the vertical that crosses them.</p>
    </div>
  );
}

function HangulLab({ showRom, onToggleRom, voice }) {
  const [section, setSection] = useState("consonants");
  const [selected, setSelected] = useState(HANGUL_DATA.consonants[0]);
  const detailRef = useRef(null);
  const items = HANGUL_DATA[section];
  const changeSection = (s) => { setSection(s); setSelected(HANGUL_DATA[s][0]); };
  const choose = (item) => {
    setSelected(item);
    speak(item.example, 1);
    if (window.innerWidth < 768) detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const groups = section === "consonants"
    ? [["basic", "Basic consonants"], ["tense", "Tense (doubled) consonants"]]
    : section === "vowels" ? [["basic", "Basic vowels"], ["compound", "Compound vowels"]] : [[null, "The 7 final sounds"]];
  const isBatchim = section === "batchim";
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-stone-900">Hangul Lab</h1>
          <p className="text-sm text-stone-600">Tap a letter to hear it. Trace it on the pad.</p>
        </div>
        <button type="button" onClick={onToggleRom} aria-pressed={showRom}
          className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-bold ${showRom ? "border-blue-800 bg-blue-50 text-blue-900" : "border-stone-300 bg-white text-stone-700"}`}>
          {showRom ? <Eye size={16} /> : <EyeOff size={16} />} Romanization {showRom ? "on" : "off"}
        </button>
      </div>
      {voice.supported && voice.loaded && !voice.korean && (
        <div className="flex gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <Info size={18} className="mt-0.5 shrink-0" />
          <span>No Korean voice was found on this device, so audio may sound wrong. Add a Korean voice in your device’s text-to-speech settings (on iPhone: Settings → Accessibility → Spoken Content → Voices).</span>
        </div>
      )}
      {!voice.supported && (
        <div className="flex gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"><Info size={18} className="mt-0.5 shrink-0" /><span>This browser doesn’t support speech synthesis, so audio buttons won’t play.</span></div>
      )}
      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-stone-200 p-1" role="tablist">
        {[["consonants", "Consonants"], ["vowels", "Vowels"], ["batchim", "Batchim"]].map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={section === id} onClick={() => changeSection(id)}
            className={`rounded-xl py-2.5 text-sm font-bold ${section === id ? "bg-white text-blue-900 shadow" : "text-stone-600 hover:text-stone-900"}`}>{label}</button>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <section ref={detailRef} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm md:order-2" style={{ scrollMarginTop: 80 }}>
          <div className="flex items-start gap-4">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-blue-800 text-6xl font-bold text-white">{selected.char}</div>
            <div className="min-w-0">
              {isBatchim ? (
                <>
                  <div className="text-xl font-black text-stone-900">Final sound {selected.label}</div>
                  {showRom && <div className="text-sm font-medium text-blue-800">{selected.rom}</div>}
                  <div className="mt-1 text-sm text-stone-600">Written as: <span className="font-bold text-stone-900">{selected.written}</span></div>
                </>
              ) : (
                <>
                  <div className="text-xl font-black text-stone-900">{selected.name}</div>
                  {showRom && <div className="text-sm font-medium text-blue-800">{selected.rom}</div>}
                </>
              )}
              <p className="mt-2 text-sm leading-relaxed text-stone-700">{selected.note}</p>
            </div>
          </div>
          <div className="mt-4 divide-y divide-stone-100 rounded-2xl bg-stone-50 px-4">
            <div className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div><span className="text-2xl font-bold text-stone-900">{selected.example}</span>
                <span className="ml-2 text-sm text-stone-500">{isBatchim ? selected.exampleEn : "syllable"}</span>
                {showRom && <span className="ml-2 text-sm italic text-stone-500">{romanize(selected.example)}</span>}
              </div>
              <SpeakButtons text={selected.example} small />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div><span className="text-2xl font-bold text-stone-900">{selected.word}</span>
                <span className="ml-2 text-sm text-stone-500">{selected.wordEn}{selected.said ? ` · said ${selected.said}` : ""}</span>
                {showRom && <span className="ml-2 text-sm italic text-stone-500">{romanize(selected.word)}</span>}
              </div>
              <SpeakButtons text={selected.word} small />
            </div>
          </div>
          <div className="mt-5">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-stone-500"><Sparkles size={15} /> Practice pad</div>
            <DrawingPad guide={isBatchim ? selected.example : selected.char} />
          </div>
        </section>
        <div className="space-y-5 md:order-1">
          {groups.map(([g, title]) => (
            <section key={title}>
              <h2 className="mb-2 text-sm font-bold text-stone-500">{title}</h2>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 md:grid-cols-4">
                {items.filter((it) => g == null || it.group === g).map((it) => {
                  const active = selected.char === it.char && selected.example === it.example;
                  return (
                    <button key={`${it.char}-${it.example}`} type="button" onClick={() => choose(it)} aria-pressed={active}
                      className={`flex flex-col items-center rounded-2xl border-2 py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${active ? "border-red-600 bg-red-50" : "border-stone-200 bg-white hover:border-stone-400"}`}>
                      <span className="text-3xl font-bold text-stone-900">{it.char}</span>
                      <span className="mt-0.5 text-xs text-stone-500">{isBatchim ? it.label : it.name}</span>
                      {showRom && <span className="text-xs font-medium text-blue-800">{it.rom}</span>}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────── Drill sandbox ───────────────
function makeConjItem(drill, lastId) {
  const words = DRILL_WORDS.filter((w) => drill.pos.includes(w.pos) && (!drill.irregularOnly || w.cls));
  const pairs = words.flatMap((w) => drill.targets.filter((t) => targetApplies(w, t)).map((t) => [w, t]));
  if (!pairs.length) return null;
  let pair = pick(pairs);
  if (pairs.length > 1 && `conj:${pair[0].dict}:${pair[1]}` === lastId) pair = pick(pairs);
  const [w, t] = pair;
  const res = conjugate(w, t);
  return {
    id: `conj:${w.dict}:${t}`, kind: "conj", word: w.dict, wordEn: w.en, pos: w.pos, target: t, cls: w.cls,
    answers: res.forms, steps: [`${w.dict} → stem ${stemOf(w)} (drop 다).`, ...res.steps],
    options: shuffle([res.forms[0], ...conjDistractors(w, t, res.forms)]),
  };
}

function Chip({ on, onClick, children }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={`rounded-full border-2 px-3 py-1.5 text-sm font-bold ${on ? "border-blue-800 bg-blue-800 text-white" : "border-stone-300 bg-white text-stone-700 hover:border-stone-400"}`}>
      {children}
    </button>
  );
}

function DrillTab({ drill, setDrill, onResult }) {
  const [item, setItem] = useState(null);
  const [typed, setTyped] = useState("");
  const [sel, setSel] = useState(null);
  const [result, setResult] = useState(null);
  const [score, setScore] = useState({ right: 0, total: 0, run: 0, best: 0 });
  const inputRef = useRef(null);

  const nextItem = useCallback(() => {
    setItem((prev) => (drill.mode === "particle" ? makeParticleItem() : makeConjItem(drill, prev?.id)));
    setTyped(""); setSel(null); setResult(null);
  }, [drill]);
  useEffect(() => { nextItem(); }, [drill.mode, drill.targets.join(","), drill.pos.join(","), drill.irregularOnly]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (drill.input === "type" && item && !result) inputRef.current?.focus({ preventScroll: true }); }, [item, result, drill.input]);

  const submit = () => {
    if (!item || result) return;
    const resp = drill.input === "type" ? typed : sel;
    if (!resp || !String(resp).trim()) return;
    const correct = item.answers.some((a) => normKo(a) === normKo(resp));
    setResult({ correct, resp });
    setScore((s) => { const run = correct ? s.run + 1 : 0; return { right: s.right + (correct ? 1 : 0), total: s.total + 1, run, best: Math.max(s.best, run) }; });
    const label = item.kind === "conj" ? `${item.word} → ${TARGET_BY_ID[item.target].label} (${TARGET_BY_ID[item.target].hint})` : `${item.tpl.replace("___", `[${item.word} + ?]`)}`;
    const back = item.kind === "conj" ? item.answers.join(" / ") : item.tpl.replace("___", item.answers[0]);
    onResult(correct, `d:${item.id}`, { front: label, back, note: item.steps.join(" "), audio: item.kind === "conj" ? item.answers[0] : back, source: item.kind === "conj" ? "Conjugation drill" : "Particle drill" });
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Enter") return;
      if (result) { e.preventDefault(); nextItem(); }
      else if (e.target?.tagName !== "INPUT" && drill.input === "choose" && sel) { e.preventDefault(); submit(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const toggleTarget = (id) => {
    const has = drill.targets.includes(id);
    const targets = has ? drill.targets.filter((t) => t !== id) : [...drill.targets, id];
    if (targets.length) setDrill({ targets });
  };
  const togglePos = (p) => {
    const has = drill.pos.includes(p);
    const pos = has ? drill.pos.filter((x) => x !== p) : [...drill.pos, p];
    if (pos.length) setDrill({ pos });
  };
  const pct = score.total ? Math.round((score.right / score.total) * 100) : 0;
  const tg = item?.kind === "conj" ? TARGET_BY_ID[item.target] : null;
  const pf = item?.kind === "particle" ? PARTICLE_FUNC_BY_ID[item.func] : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-stone-900">Drill Sandbox</h1>
          <p className="text-sm text-stone-600">Conjugate verbs and pick particles until the rules are automatic.</p>
        </div>
        <div className="flex gap-2 text-sm font-bold">
          <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-800">{score.right}/{score.total} · {pct}%</span>
          <span className="rounded-full bg-red-50 px-3 py-1.5 text-red-700"><Flame size={14} className="-mt-0.5 inline" /> {score.run}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-stone-200 p-1" role="tablist">
        {[["conj", "Conjugation"], ["particle", "Particles"]].map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={drill.mode === id} onClick={() => setDrill({ mode: id })}
            className={`rounded-xl py-2.5 text-sm font-bold ${drill.mode === id ? "bg-white text-blue-900 shadow" : "text-stone-600 hover:text-stone-900"}`}>{label}</button>
        ))}
      </div>

      <details className="rounded-2xl border border-stone-200 bg-white p-4">
        <summary className="cursor-pointer text-sm font-bold text-stone-700">Customize drill</summary>
        <div className="mt-4 space-y-4">
          {drill.mode === "conj" && (
            <>
              <div>
                <div className="mb-2 text-xs font-bold uppercase text-stone-500">Endings</div>
                <div className="flex flex-wrap gap-2">
                  {DRILL_TARGETS.map((t) => <Chip key={t.id} on={drill.targets.includes(t.id)} onClick={() => toggleTarget(t.id)}>{t.label} <span className="font-normal opacity-80">{t.hint}</span></Chip>)}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-bold uppercase text-stone-500">Words</span>
                <Chip on={drill.pos.includes("verb")} onClick={() => togglePos("verb")}>Verbs</Chip>
                <Chip on={drill.pos.includes("adj")} onClick={() => togglePos("adj")}>Adjectives</Chip>
                <Chip on={drill.irregularOnly} onClick={() => setDrill({ irregularOnly: !drill.irregularOnly })}>Irregulars only</Chip>
              </div>
            </>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-bold uppercase text-stone-500">Answer by</span>
            <Chip on={drill.input === "choose"} onClick={() => setDrill({ input: "choose" })}>Choosing</Chip>
            <Chip on={drill.input === "type"} onClick={() => setDrill({ input: "type" })}>Typing</Chip>
          </div>
          {drill.input === "type" && <p className="text-xs text-stone-500">Typing needs a Korean keyboard (on iPhone: Settings → General → Keyboard → Keyboards → Add → Korean).</p>}
        </div>
      </details>

      {!item ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-6 text-center text-stone-600">No words match these settings. Turn on more endings or word types.</div>
      ) : (
        <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
          {item.kind === "conj" ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-800">{tg.label}</span>
                <span className="text-sm text-stone-500">{tg.hint}</span>
              </div>
              <div className="mt-5 flex flex-wrap items-end gap-3">
                <div className="text-5xl font-black text-stone-900"><KoreanText text={item.word} /></div>
                <SpeakButtons text={item.word} small />
              </div>
              <div className="mt-1 text-stone-600">{item.wordEn} · {item.pos === "verb" ? "verb" : "adjective"}</div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-800">{pf ? pf.label : "Subject"}</span>
                <span className="text-sm text-stone-500">{pf ? pf.hint : ""}</span>
              </div>
              <div className="mt-5 text-3xl font-bold leading-relaxed text-stone-900">
                <KoreanText text={item.tpl.split("___")[0]} />
                <span style={{ minWidth: 80 }} className="mx-1 inline-block border-b-4 border-stone-400 px-2 text-center text-stone-400">{item.word}+?</span>
                <KoreanText text={item.tpl.split("___")[1]} />
              </div>
              <div className="mt-1 text-stone-600">{item.sentenceEn}</div>
            </>
          )}

          <div className="mt-6">
            {drill.input === "type" ? (
              <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex gap-2">
                <label htmlFor="drill-input" className="sr-only">Your answer</label>
                <input id="drill-input" ref={inputRef} value={typed} onChange={(e) => setTyped(e.target.value)} disabled={!!result} lang="ko"
                  autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} placeholder={item.kind === "conj" ? "Type the conjugated form" : `Type ${item.word} + particle`}
                  className="min-w-0 flex-1 rounded-2xl border-2 border-stone-300 bg-stone-50 px-4 py-3 text-xl focus:border-blue-700 focus:bg-white focus:outline-none" />
                <button type="submit" disabled={!typed.trim() || !!result} className="rounded-2xl bg-blue-800 px-5 font-bold text-white hover:bg-blue-900 disabled:bg-stone-300">Check</button>
              </form>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {item.options.map((o) => (
                    <ChoiceButton key={o} label={o} selected={sel === o} disabled={!!result} onClick={() => setSel(o)}
                      state={result ? (item.answers.includes(o) ? "right" : o === sel ? "wrong" : null) : null} />
                  ))}
                </div>
                {!result && <button type="button" onClick={submit} disabled={!sel} className="mt-3 w-full rounded-2xl bg-blue-800 px-6 py-4 text-lg font-bold text-white hover:bg-blue-900 disabled:bg-stone-300">Check</button>}
              </>
            )}
          </div>

          {result && (
            <div className={`mt-5 rounded-2xl border-2 p-4 ${result.correct ? "border-emerald-500 bg-emerald-50" : "border-red-500 bg-red-50"}`}>
              <div className={`flex items-center gap-2 text-lg font-black ${result.correct ? "text-emerald-800" : "text-red-800"}`}>
                {result.correct ? <Check size={20} strokeWidth={3} /> : <X size={20} strokeWidth={3} />}
                {result.correct ? "정답!" : `Not quite${drill.input === "type" ? ` — you wrote ${result.resp}` : ""}`}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="text-2xl font-bold text-stone-900">{item.answers.join(" / ")}</span>
                <SpeakButtons text={item.answers[0]} small />
                {item.cls && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">{CLASS_LABEL[item.cls]}</span>}
              </div>
              <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-stone-700">
                {item.steps.map((s, i) => <li key={i}><KoreanText text={s} /></li>)}
              </ol>
              {!result.correct && <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-red-700"><Layers size={14} /> Saved to your SRS Review deck.</p>}
              <button type="button" onClick={nextItem} autoFocus className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-800 px-6 py-3 text-lg font-bold text-white hover:bg-blue-900">
                <Shuffle size={18} /> Next
              </button>
            </div>
          )}
        </section>
      )}
      <p className="text-center text-xs text-stone-400">+5 XP per correct answer · best run this session: {score.best}</p>
    </div>
  );
}

// ─────────────── SRS Review ───────────────
const GRADES = [
  { id: "again", label: "Again", key: "1", tone: "bg-red-600 hover:bg-red-700" },
  { id: "hard", label: "Hard", key: "2", tone: "bg-amber-500 hover:bg-amber-600" },
  { id: "good", label: "Good", key: "3", tone: "bg-blue-800 hover:bg-blue-900" },
  { id: "easy", label: "Easy", key: "4", tone: "bg-emerald-600 hover:bg-emerald-700" },
];
const KIND_LABEL = { vocab: "Vocab", custom: "Custom", mistake: "Mistake" };
const KIND_TONE = { vocab: "bg-blue-50 text-blue-800", custom: "bg-amber-50 text-amber-800", mistake: "bg-red-50 text-red-700" };

function ReviewTab({ srs, cardMap, dueIds, deckIds, onGrade, now, onGoLearn }) {
  const [queue, setQueue] = useState(() => dueIds);
  const [revealed, setRevealed] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const currentId = queue[0];
  const card = currentId ? cardMap[currentId] : null;

  useEffect(() => { if (currentId && (!cardMap[currentId] || !srs[currentId])) setQueue((q) => q.slice(1)); }, [currentId, cardMap, srs]);
  const grade = useCallback((g) => {
    if (!currentId) return;
    onGrade(currentId, g);
    setQueue((q) => { const rest = q.slice(1); return g === "again" ? [...rest, currentId] : rest; });
    setRevealed(false);
    setReviewed((n) => n + 1);
  }, [currentId, onGrade]);
  useEffect(() => {
    const onKey = (e) => {
      if (["INPUT", "TEXTAREA"].includes(e.target?.tagName) || !card) return;
      if (!revealed && (e.key === " " || e.key === "Enter")) { e.preventDefault(); setRevealed(true); return; }
      if (revealed) { const g = GRADES.find((x) => x.key === e.key); if (g) { e.preventDefault(); grade(g.id); } }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, revealed, grade]);

  const extraDue = dueIds.filter((id) => !queue.includes(id));
  const nextDue = deckIds.length ? Math.min(...deckIds.map((id) => srs[id].due)) : null;
  const header = (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-black text-stone-900">SRS Review</h1>
        <p className="text-sm text-stone-600">{deckIds.length} card{deckIds.length === 1 ? "" : "s"} in your deck · {reviewed} reviewed this session</p>
      </div>
      <div className="rounded-full bg-red-50 px-3 py-1.5 text-sm font-bold text-red-700">{queue.length} left</div>
    </div>
  );
  if (!card) {
    return (
      <div className="space-y-5">
        {header}
        <div className="flex flex-col items-center rounded-3xl border border-stone-200 bg-white px-6 py-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><Check size={32} strokeWidth={3} /></div>
          <h2 className="mt-4 text-xl font-black text-stone-900">{deckIds.length ? "All caught up" : "Your deck is empty"}</h2>
          <p className="mt-1 max-w-sm text-stone-600">{deckIds.length ? `Next card ${nextDue ? fmtDue(nextDue, now) : "—"}. Five minutes a day keeps the streak alive.` : "Finish a lesson to add its words here. Mistakes from lessons, dialogues, and drills land here too."}</p>
          {extraDue.length > 0 && <button type="button" onClick={() => setQueue(dueIds)} className="mt-5 rounded-2xl bg-blue-800 px-5 py-3 font-bold text-white hover:bg-blue-900">Review {extraDue.length} more due</button>}
          {!deckIds.length && <button type="button" onClick={onGoLearn} className="mt-5 rounded-2xl bg-blue-800 px-5 py-3 font-bold text-white hover:bg-blue-900">Go to lessons</button>}
        </div>
      </div>
    );
  }
  const frontIsLong = card.front.length > 14;
  return (
    <div className="space-y-5">
      {header}
      <div className="rounded-3xl border border-stone-200 bg-white shadow-sm">
        <button type="button" onClick={() => setRevealed(true)} disabled={revealed} className="block w-full rounded-t-3xl px-6 pb-6 pt-5 text-center focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 disabled:cursor-default">
          <div className="flex items-center justify-between text-xs">
            <span className={`rounded-full px-2.5 py-1 font-bold ${KIND_TONE[card.kind]}`}>{KIND_LABEL[card.kind]}</span>
            <span className="truncate pl-2 text-stone-400">{card.source}</span>
          </div>
          <div className={`mt-8 font-bold text-stone-900 ${frontIsLong ? "text-2xl leading-snug" : "text-5xl"}`}>{card.front}</div>
          {!revealed && <div className="mt-8 text-sm font-medium text-stone-400">Tap or press space to reveal</div>}
        </button>
        <div className="flex justify-center pb-4"><SpeakButtons text={card.kind === "vocab" || card.kind === "custom" ? card.front : ""} small /></div>
        {revealed && (
          <div className="border-t border-dashed border-stone-200 px-6 py-5 text-center">
            <div className="text-2xl font-bold text-blue-900"><KoreanText text={card.back} /></div>
            {card.audio && card.audio !== card.front && <div className="mt-2"><SpeakButtons text={card.audio} small /></div>}
            {card.example && <div className="mt-3 text-base text-stone-700"><KoreanText text={card.example} /></div>}
            {card.note && <div className="mx-auto mt-3 max-w-lg text-left text-sm leading-relaxed text-stone-500"><KoreanText text={card.note} /></div>}
          </div>
        )}
      </div>
      {revealed ? (
        <div className="grid grid-cols-4 gap-2">
          {GRADES.map((g) => (
            <button key={g.id} type="button" onClick={() => grade(g.id)} className={`flex flex-col items-center rounded-2xl px-1 py-3 font-bold text-white shadow focus:outline-none focus-visible:ring-4 focus-visible:ring-stone-300 ${g.tone}`}>
              <span>{g.label}</span>
              <span className="text-xs font-medium opacity-90">{fmtDays(scheduleCard(srs[currentId], g.id).interval)}</span>
            </button>
          ))}
        </div>
      ) : (
        <button type="button" onClick={() => setRevealed(true)} className="w-full rounded-2xl bg-blue-800 px-6 py-4 text-lg font-bold text-white shadow hover:bg-blue-900">Show answer</button>
      )}
      <p className="text-center text-xs text-stone-400">Keyboard: space to reveal · 1 Again · 2 Hard · 3 Good · 4 Easy</p>
    </div>
  );
}

// ─────────────── Settings tab ───────────────
function Segmented({ value, options, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-1 rounded-2xl bg-stone-200 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map(([v, l]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
          className={`rounded-xl px-2 py-2 text-sm font-bold ${value === v ? "bg-white text-blue-900 shadow" : "text-stone-600 hover:text-stone-900"}`}>{l}</button>
      ))}
    </div>
  );
}

function VocabSettingsTab({ state, cur, cardMap, deckIds, onAddCustom, onRemove, onSetRom, onOpenData, onOpenUnits, onRemoveUnit, now, voice }) {
  const [text, setText] = useState("");
  const [msg, setMsg] = useState(null);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const submit = () => { const res = onAddCustom(text); if (res.added.length) setText(""); setMsg(res); };
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deckIds.map((id) => ({ id, card: cardMap[id], s: state.srs[id] }))
      .filter((r) => r.card && (!q || r.card.front.toLowerCase().includes(q) || r.card.back.toLowerCase().includes(q)))
      .sort((a, b) => a.s.due - b.s.due);
  }, [deckIds, cardMap, state.srs, query]);
  const copyTemplate = async () => {
    try { await navigator.clipboard.writeText(JSON.stringify(UNIT_TEMPLATE, null, 2)); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    catch { setCopied(false); onOpenUnits(); }
  };
  const completedCount = state.completedLessons.filter((id) => cur.lessonById[id]).length;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-stone-900">Vocab & Settings</h1>

      <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900"><FileJson size={20} /> Curriculum units</h2>
        <p className="mt-1 text-sm text-stone-600">{cur.units.length} units · {cur.lessons.length} lessons loaded. Add new units by pasting their JSON here — they’re saved in this browser and included in your progress backup.</p>
        <ul className="mt-3 divide-y divide-stone-100">
          {cur.units.map((u) => (
            <li key={u.id} className="flex items-center gap-3 py-2.5">
              <span className="w-8 shrink-0 text-center text-sm font-black text-red-600">{u.displayNumber}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-bold text-stone-900">{u.title}</div>
                <div className="text-xs text-stone-500">{u.lessons.length} lessons · {u.source === "built-in" ? "built in" : u.source === "override" ? "imported, replaces built-in" : "imported"}</div>
              </div>
              {u.source !== "built-in" && <button type="button" onClick={() => onRemoveUnit(u.id)} aria-label={`Remove ${u.title}`} className="rounded-full p-2 text-stone-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>}
            </li>
          ))}
        </ul>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button type="button" onClick={onOpenUnits} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-800 px-4 py-3 font-bold text-white hover:bg-blue-900"><Upload size={17} /> Paste / Import Curriculum Unit JSON</button>
          <button type="button" onClick={copyTemplate} className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-stone-300 bg-white px-4 py-3 font-bold text-stone-800 hover:border-blue-700"><Copy size={17} /> {copied ? "Template copied" : "Copy unit template"}</button>
        </div>
      </section>

      <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900"><Settings size={20} /> Settings</h2>
        <div className="mt-4 space-y-5">
          <div>
            <div className="font-medium text-stone-900">Romanization</div>
            <div className="mb-2 text-sm text-stone-500">Auto-fade shows romanization in Units 1–2 and the Hangul Lab, then hides it from Unit 3 on so you read real Hangul. Romanization is approximate — trust the audio.</div>
            <Segmented label="Romanization" value={state.settings.romanization} onChange={onSetRom} options={[["off", "Off"], ["auto", "Auto-fade"], ["on", "Always"]]} />
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-stone-100 pt-4">
            <div>
              <div className="font-medium text-stone-900">Korean voice</div>
              <div className="text-sm text-stone-500">{!voice.supported ? "Speech isn’t supported in this browser." : voice.korean ? `Using the Korean voice “${voice.name}”.` : voice.loaded ? "No Korean voice found — add one in your device’s text-to-speech settings." : "Checking…"}</div>
            </div>
            <SpeakButtons text="안녕하세요" small />
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-stone-100 pt-4">
            <div>
              <div className="font-medium text-stone-900">Data & Backup</div>
              <div className="text-sm text-stone-500">{completedCount} lesson{completedCount === 1 ? "" : "s"} · {state.xp} XP · {deckIds.length} cards. Back up regularly — browser storage can be cleared.</div>
            </div>
            <button type="button" onClick={onOpenData} className="inline-flex shrink-0 items-center gap-2 rounded-2xl border-2 border-stone-300 bg-white px-4 py-2.5 font-bold text-stone-800 hover:border-blue-700 hover:text-blue-800"><Database size={16} /> Open</button>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900"><Plus size={20} /> Add custom flashcards</h2>
        <p className="mt-1 text-sm text-stone-600">One card per line: <span className="font-mono text-stone-800">Korean, English, Example</span>. The example is optional. Tab-separated lines (from Anki) work too.</p>
        <label htmlFor="custom-cards" className="sr-only">Custom flashcards</label>
        <textarea id="custom-cards" value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder={"사과, apple, 사과를 먹어요.\n학교, school\n도서관, library, 도서관에 가요."}
          className="mt-3 w-full rounded-2xl border-2 border-stone-300 bg-stone-50 p-3 text-base focus:border-blue-700 focus:bg-white focus:outline-none" />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" onClick={submit} disabled={!text.trim()} className="rounded-2xl bg-blue-800 px-5 py-3 font-bold text-white hover:bg-blue-900 disabled:bg-stone-300">Add to deck</button>
          {msg && (
            <div className="text-sm">
              {msg.added.length > 0 && <span className="font-medium text-emerald-700">Added {msg.added.length} card{msg.added.length === 1 ? "" : "s"}. </span>}
              {msg.errors.length > 0 && <span className="text-red-700">Skipped {msg.errors.length}.</span>}
            </div>
          )}
        </div>
        {msg?.errors?.length > 0 && <ul className="mt-2 list-disc pl-5 text-sm text-red-700">{msg.errors.map((e) => <li key={e}>{e}</li>)}</ul>}
      </section>

      <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900"><Layers size={20} /> Your deck <span className="text-stone-400">({deckIds.length})</span></h2>
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search cards" aria-label="Search cards"
              className="w-48 rounded-full border-2 border-stone-300 bg-white py-2 pl-9 pr-3 text-base focus:border-blue-700 focus:outline-none" />
          </div>
        </div>
        {rows.length === 0 ? (
          <p className="mt-4 text-sm text-stone-500">{deckIds.length ? "No cards match that search." : "No cards yet. Finish a lesson or add custom cards above."}</p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-100">
            {rows.slice(0, 150).map(({ id, card, s }) => (
              <li key={id} className="flex items-center gap-3 py-2.5">
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${KIND_TONE[card.kind]}`}>{KIND_LABEL[card.kind]}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold text-stone-900">{card.front}</div>
                  <div className="truncate text-sm text-stone-500">{card.back}</div>
                </div>
                <span className={`shrink-0 text-xs font-medium ${s.due <= now ? "text-red-600" : "text-stone-400"}`}>{fmtDue(s.due, now)}</span>
                {card.kind !== "vocab" ? (
                  <button type="button" onClick={() => onRemove(id)} aria-label={`Remove ${card.front}`} className="shrink-0 rounded-full p-2 text-stone-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
                ) : <span className="w-8 shrink-0" />}
              </li>
            ))}
          </ul>
        )}
        {rows.length > 150 && <p className="mt-2 text-xs text-stone-500">Showing the first 150 of {rows.length}. Search to narrow it down.</p>}
      </section>
      <p className="text-center text-xs text-stone-400">Korean Study · version {APP_VERSION}{isStandalone() ? " · home-screen app" : ""}</p>
    </div>
  );
}

// ─────────────── Modals ───────────────
function ModalShell({ title, icon, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black bg-opacity-40 sm:items-center sm:p-4" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl" style={{ maxHeight: "90vh" }}>
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xl font-black text-stone-900">{icon} {title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 text-stone-500 hover:bg-stone-100"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
const modalBtn = "inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-stone-300 bg-white px-4 py-3 font-bold text-stone-800 hover:border-blue-700 hover:text-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 disabled:opacity-50";

function UnitImportModal({ onClose, onImport, existingIds }) {
  const [paste, setPaste] = useState("");
  const [msg, setMsg] = useState(null);
  const fileRef = useRef(null);
  const doImport = (txt) => {
    const { units, errors } = parseUnitsJson(txt);
    if (errors.length) { setMsg({ ok: false, errors }); return; }
    onImport(units);
    setPaste("");
    setMsg({
      ok: true,
      lines: units.map((u) => {
        const dlg = u.lessons.filter((l) => l.type === "dialogue").length;
        const note = existingIds.builtIn.has(u.id) ? " — replaces the built-in version" : existingIds.custom.has(u.id) ? " — updated" : "";
        return `Unit ${u.number ?? "?"}: ${u.title} (${u.lessons.length - dlg} lessons${dlg ? `, ${dlg} dialogue` : ""})${note}`;
      }),
    });
  };
  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => doImport(String(r.result));
    r.onerror = () => setMsg({ ok: false, errors: ["Couldn’t read that file."] });
    r.readAsText(f);
    e.target.value = "";
  };
  return (
    <ModalShell title="Import Curriculum Units" icon={<FileJson size={20} />} onClose={onClose}>
      <p className="mt-1 text-sm text-stone-600">Paste one unit object, an array of units, or <span className="font-mono">{"{ \"units\": [...] }"}</span>. Units are checked before saving. A unit whose id matches an existing one replaces it.</p>
      {msg && (msg.ok ? (
        <div className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900" role="status"><b>Imported.</b><ul className="mt-1 list-disc pl-5">{msg.lines.map((l) => <li key={l}>{l}</li>)}</ul></div>
      ) : (
        <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-900" role="status"><b>Not imported — fix these first:</b><ul className="mt-1 list-disc pl-5">{msg.errors.slice(0, 12).map((l) => <li key={l}>{l}</li>)}</ul>{msg.errors.length > 12 && <div className="mt-1">…and {msg.errors.length - 12} more.</div>}</div>
      ))}
      <label htmlFor="unit-json" className="sr-only">Unit JSON</label>
      <textarea id="unit-json" value={paste} onChange={(e) => setPaste(e.target.value)} rows={8} placeholder='{ "id": "u13", "number": 13, "title": "…", "lessons": [ … ] }'
        className="mt-4 w-full rounded-2xl border-2 border-stone-300 bg-stone-50 p-3 font-mono text-xs focus:border-blue-700 focus:bg-white focus:outline-none" />
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button type="button" className={modalBtn} onClick={() => doImport(paste)} disabled={!paste.trim()}><Check size={17} /> Import pasted</button>
        <button type="button" className={modalBtn} onClick={() => fileRef.current?.click()}><Upload size={17} /> Upload .json</button>
      </div>
      <input ref={fileRef} type="file" accept="application/json,.json,text/plain" className="hidden" onChange={onFile} />
    </ModalShell>
  );
}

function DataModal({ state, onClose, onImport, onReset, onOpenUnits }) {
  const json = useMemo(() => JSON.stringify(state, null, 2), [state]);
  const [msg, setMsg] = useState(null);
  const [paste, setPaste] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [showRaw, setShowRaw] = useState(false);
  const fileRef = useRef(null);
  const rawRef = useRef(null);
  useEffect(() => { if (!confirmReset) return undefined; const t = setTimeout(() => setConfirmReset(false), 4000); return () => clearTimeout(t); }, [confirmReset]);
  useEffect(() => { if (showRaw) rawRef.current?.select(); }, [showRaw]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(json); setMsg({ ok: true, text: "Progress JSON copied. Paste it somewhere safe (a note, an email to yourself)." }); }
    catch { setShowRaw(true); setMsg({ ok: false, text: "Clipboard access is blocked here. The JSON is shown below and selected — copy it manually." }); }
  };
  const download = async () => {
    const filename = `korean-progress-${todayStr()}.json`;
    try {
      const host = typeof window !== "undefined" ? window.claude : null;
      if (host && typeof host.use === "function") {
        const dl = await host.use("downloads").catch(() => null);
        if (dl) { await dl.save({ filename, data: json }); setMsg({ ok: true, text: `Saved ${filename}.` }); return; }
      }
      if (isStandalone() && navigator.canShare) {
        const file = new File([json], filename, { type: "application/json" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: "Korean Study backup" });
          setMsg({ ok: true, text: "Shared. Pick “Save to Files” (iCloud Drive) to keep the backup somewhere safe." });
          return;
        }
      }
      const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      setMsg({ ok: true, text: "Download started. If no file appeared, this viewer blocks downloads — use Copy instead." });
    } catch (e) {
      setMsg(e?.code === "declined" || e?.name === "AbortError" ? { ok: false, text: "Download cancelled." } : { ok: false, text: "Downloads aren’t available here — use Copy instead." });
    }
  };
  const doImport = (txt) => {
    try {
      const raw = JSON.parse(txt);
      if (!isObj(raw)) throw new Error("that isn’t a progress object");
      if (raw.version !== undefined && raw.version !== 1 && raw.version !== 2) throw new Error(`unsupported version ${raw.version}`);
      if (Array.isArray(raw.lessons)) throw new Error("that looks like a curriculum unit — use “Import curriculum units” instead");
      const s = onImport(raw);
      setPaste("");
      setMsg({ ok: true, text: `Imported: ${s.completedLessons.filter((id) => !LEGACY_V1_LESSON_IDS.has(id)).length} lessons, ${s.xp} XP, ${Object.keys(s.srs).length} cards, ${s.customUnits.length} imported units.${raw.version === 2 ? "" : " Upgraded from the version-1 format."}` });
    } catch (e) {
      setMsg({ ok: false, text: `Import failed: ${e.message}` });
    }
  };
  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => doImport(String(r.result));
    r.onerror = () => setMsg({ ok: false, text: "Couldn’t read that file." });
    r.readAsText(f);
    e.target.value = "";
  };
  const reset = () => {
    if (!confirmReset) { setConfirmReset(true); return; }
    onReset(); setConfirmReset(false); setMsg({ ok: true, text: "All progress has been reset." });
  };
  return (
    <ModalShell title="Data & Backup" icon={<Database size={20} />} onClose={onClose}>
      <p className="mt-1 text-sm text-stone-600">Progress is saved in this browser under <span className="font-mono">{STORAGE_KEY}</span>. It doesn’t sync between devices — move it with the JSON below. Imported curriculum units are included.</p>
      {msg && <div className={`mt-4 rounded-2xl px-4 py-3 text-sm font-medium ${msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`} role="status">{msg.text}</div>}
      <section className="mt-5">
        <h3 className="text-sm font-bold text-stone-500">Export progress</h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" className={modalBtn} onClick={copy}><Copy size={17} /> Copy JSON</button>
          <button type="button" className={modalBtn} onClick={download}><Download size={17} /> Download</button>
        </div>
        {showRaw && <textarea ref={rawRef} readOnly value={json} rows={6} aria-label="Progress JSON" className="mt-2 w-full rounded-2xl border-2 border-stone-300 bg-stone-50 p-3 font-mono text-xs" />}
      </section>
      <section className="mt-5">
        <h3 className="text-sm font-bold text-stone-500">Import progress</h3>
        <label htmlFor="import-json" className="sr-only">Paste progress JSON</label>
        <textarea id="import-json" value={paste} onChange={(e) => setPaste(e.target.value)} rows={4} placeholder="Paste your progress JSON here"
          className="mt-2 w-full rounded-2xl border-2 border-stone-300 bg-stone-50 p-3 font-mono text-xs focus:border-blue-700 focus:bg-white focus:outline-none" />
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" className={modalBtn} onClick={() => doImport(paste)} disabled={!paste.trim()}><Check size={17} /> Import pasted</button>
          <button type="button" className={modalBtn} onClick={() => fileRef.current?.click()}><Upload size={17} /> Upload file</button>
        </div>
        <input ref={fileRef} type="file" accept="application/json,.json,text/plain" className="hidden" onChange={onFile} />
        <p className="mt-2 text-xs text-stone-500">Importing replaces everything currently saved in this browser. Version-1 backups are upgraded automatically.</p>
      </section>
      <section className="mt-5">
        <h3 className="text-sm font-bold text-stone-500">Curriculum</h3>
        <button type="button" className={`${modalBtn} mt-2 w-full`} onClick={onOpenUnits}><FileJson size={17} /> Paste / Import Curriculum Unit JSON</button>
      </section>
      <section className="mt-5 border-t border-stone-100 pt-5">
        <h3 className="text-sm font-bold text-stone-500">Danger zone</h3>
        <button type="button" onClick={reset}
          className={`mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${confirmReset ? "bg-red-600 text-white hover:bg-red-700" : "border-2 border-red-200 bg-white text-red-700 hover:bg-red-50"}`}>
          <RotateCcw size={17} /> {confirmReset ? "Tap again to erase everything" : "Reset all data"}
        </button>
      </section>
    </ModalShell>
  );
}

// ─────────────── Error boundary (keeps your data safe if something breaks) ───────────────
class SafetyNet extends React.Component {
  constructor(props) { super(props); this.state = { error: null, copied: false }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { try { console.error(error); } catch { /* ignore */ } }
  render() {
    if (!this.state.error) return this.props.children;
    const raw = (() => { try { return window.localStorage.getItem(STORAGE_KEY) || ""; } catch { return ""; } })();
    const copy = async () => { try { await navigator.clipboard.writeText(raw); this.setState({ copied: true }); } catch { /* ignore */ } };
    const dropUnits = () => {
      try { const s = JSON.parse(raw); s.customUnits = []; window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch { /* ignore */ }
      this.setState({ error: null });
    };
    return (
      <div className="min-h-screen bg-stone-50 p-6" style={{ fontFamily: FONT, wordBreak: "keep-all", overflowWrap: "anywhere" }}>
        <div className="mx-auto max-w-lg rounded-3xl border border-red-200 bg-white p-6 shadow">
          <h1 className="flex items-center gap-2 text-xl font-black text-red-800"><AlertTriangle size={22} /> Something went wrong</h1>
          <p className="mt-2 text-stone-700">Your saved progress is untouched. Copy it first, then try again. If you just imported a curriculum unit, removing imported units usually fixes this.</p>
          <p className="mt-2 font-mono text-xs text-stone-500">{String(this.state.error?.message || this.state.error)}</p>
          <div className="mt-4 grid gap-2">
            <button type="button" onClick={copy} className="rounded-2xl border-2 border-stone-300 px-4 py-3 font-bold">{this.state.copied ? "Copied" : "Copy my saved data"}</button>
            {raw && <textarea readOnly value={raw} rows={4} aria-label="Saved data" className="rounded-2xl border-2 border-stone-300 bg-stone-50 p-2 font-mono text-xs" />}
            <button type="button" onClick={dropUnits} className="rounded-2xl border-2 border-stone-300 px-4 py-3 font-bold">Remove imported units and retry</button>
            <button type="button" onClick={() => this.setState({ error: null })} className="rounded-2xl bg-blue-800 px-4 py-3 font-bold text-white">Try again</button>
          </div>
        </div>
      </div>
    );
  }
}

// ─────────────── App ───────────────
function KoreanStudyAppInner() {
  const initRef = useRef(null);
  if (!initRef.current) initRef.current = loadState();
  const [state, setState] = useState(initRef.current.state);
  const [storageOk, setStorageOk] = useState(initRef.current.ok);
  const [migrated, setMigrated] = useState(initRef.current.migrated);
  const [tab, setTab] = useState("learn");
  const [activeLesson, setActiveLesson] = useState(null);
  const [modal, setModal] = useState(null); // "data" | "units"
  const [dictState, setDictState] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const voice = useVoiceStatus();

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); setStorageOk(true); }
    catch { setStorageOk(false); }
  }, [state]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (document.getElementById("noto-sans-kr-font")) return;
    const l = document.createElement("link");
    l.id = "noto-sans-kr-font"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&display=swap";
    document.head.appendChild(l);
  }, []);

  const cur = useMemo(() => buildCurriculum(state.customUnits), [state.customUnits]);
  const cardMap = useMemo(() => {
    const m = { ...cur.cards };
    state.customCards.forEach((c) => { m[`c:${c.id}`] = { id: `c:${c.id}`, kind: "custom", front: c.ko, back: c.en, example: c.ex, note: "", audio: c.ko, source: "Custom" }; });
    Object.entries(state.mistakes).forEach(([id, mk]) => { m[id] = { id, kind: "mistake", ...mk }; });
    return m;
  }, [cur, state.customCards, state.mistakes]);
  const dict = useMemo(() => {
    const d = { ...cur.dict };
    state.customCards.forEach((c) => { if (!d[c.ko]) d[c.ko] = { en: c.en, root: "" }; });
    return d;
  }, [cur, state.customCards]);
  const deckIds = useMemo(() => Object.keys(state.srs).filter((id) => cardMap[id]), [state.srs, cardMap]);
  const dueIds = useMemo(() => deckIds.filter((id) => state.srs[id].due <= now).sort((a, b) => state.srs[a].due - state.srs[b].due), [deckIds, state.srs, now]);

  const openDict = useCallback((word, rect, showRom) => {
    const entry = lookupWord(word, dict);
    if (entry) setDictState({ entry, rect, showRom: !!showRom });
  }, [dict]);
  const closeDict = useCallback(() => setDictState(null), []);

  const completeLesson = (lessonId, xpEarned) => {
    const lesson = cur.lessonById[lessonId];
    const newIds = uniq((lesson?.vocab || []).map((v) => `v:${v.ko}`).filter((id) => !state.srs[id]));
    setState((s) => {
      const srs = { ...s.srs };
      newIds.forEach((id) => { if (!srs[id]) srs[id] = newCard(); });
      return { ...s, completedLessons: s.completedLessons.includes(lessonId) ? s.completedLessons : [...s.completedLessons, lessonId], xp: s.xp + xpEarned, srs, streak: bumpStreak(s.streak) };
    });
    setNow(Date.now());
    return newIds.length;
  };
  const addMistake = useCallback((id, card) => {
    setState((s) => ({ ...s, mistakes: { ...s.mistakes, [id]: card }, srs: { ...s.srs, [id]: s.srs[id] ? { ...s.srs[id], due: Date.now() } : newCard() } }));
  }, []);
  const drillResult = useCallback((correct, id, card) => {
    if (correct) setState((s) => ({ ...s, xp: s.xp + 5, streak: bumpStreak(s.streak) }));
    else addMistake(id, card);
  }, [addMistake]);
  const gradeCard = useCallback((id, grade) => {
    setState((s) => (s.srs[id] ? { ...s, srs: { ...s.srs, [id]: scheduleCard(s.srs[id], grade) }, xp: s.xp + 2, streak: bumpStreak(s.streak) } : s));
  }, []);
  const addCustom = (text) => {
    const res = parseCustomLines(text, state.customCards);
    if (res.added.length) {
      setState((s) => {
        const srs = { ...s.srs };
        res.added.forEach((c) => { srs[`c:${c.id}`] = newCard(); });
        return { ...s, customCards: [...s.customCards, ...res.added], srs };
      });
      setNow(Date.now());
    }
    return res;
  };
  const removeCard = (id) => {
    setState((s) => {
      const srs = { ...s.srs };
      delete srs[id];
      if (id.startsWith("c:")) return { ...s, srs, customCards: s.customCards.filter((c) => `c:${c.id}` !== id) };
      if (s.mistakes[id]) { const mistakes = { ...s.mistakes }; delete mistakes[id]; return { ...s, srs, mistakes }; }
      return { ...s, srs };
    });
  };
  const exploreRoot = useCallback((id) => setState((s) => (s.hanja.explored.includes(id) ? s : { ...s, hanja: { ...s.hanja, explored: [...s.hanja.explored, id] } })), []);
  const foundCombo = (key) => {
    if (state.hanja.combos.includes(key)) return false;
    setState((s) => (s.hanja.combos.includes(key) ? s : { ...s, xp: s.xp + 2, streak: bumpStreak(s.streak), hanja: { ...s.hanja, combos: [...s.hanja.combos, key] } }));
    return true;
  };
  const decodeResult = useCallback((ko, correct, xp) => {
    if (!correct) return;
    setState((s) => ({ ...s, xp: s.xp + xp, streak: bumpStreak(s.streak), hanja: { ...s.hanja, decoded: s.hanja.decoded.includes(ko) ? s.hanja.decoded : [...s.hanja.decoded, ko] } }));
  }, []);
  const wordInDeck = useCallback((ko) => state.customCards.some((c) => c.ko === ko) || !!state.srs[`v:${ko}`], [state.customCards, state.srs]);
  const addHanjaWord = (w) => {
    if (wordInDeck(w.ko)) return;
    const id = `h${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    setState((s) => ({ ...s, customCards: [...s.customCards, { id, ko: w.ko, en: w.en, ex: `${w.ex} — ${w.exEn}` }], srs: { ...s.srs, [`c:${id}`]: newCard() } }));
    setNow(Date.now());
  };
  const [gameActive, setGameActive] = useState(false);
  const [swWaiting, setSwWaiting] = useState(null);
  useEffect(() => registerServiceWorker(setSwWaiting), []);
  const setGamePrefs = useCallback((patch) => setState((s) => ({ ...s, game: { ...s.game, ...patch } })), []);
  const shiftEnd = useCallback((r) => {
    setState((s) => ({
      ...s, xp: s.xp + r.xp, streak: r.xp > 0 ? bumpStreak(s.streak) : s.streak,
      game: { ...s.game, shifts: s.game.shifts + 1, bestWon: Math.max(s.game.bestWon, r.won), bestCombo: Math.max(s.game.bestCombo, r.maxCombo), totalWon: s.game.totalWon + r.won },
    }));
  }, []);
  const gameCardAdded = useCallback((id) => !!state.mistakes[id], [state.mistakes]);
  const setRom = (mode) => setState((s) => ({ ...s, settings: { ...s.settings, romanization: mode } }));
  const setDrill = useCallback((patch) => setState((s) => ({ ...s, settings: { ...s.settings, drill: { ...s.settings.drill, ...patch } } })), []);
  const importState = (raw) => { const s = sanitizeState(raw); setState(s); setNow(Date.now()); setActiveLesson(null); return s; };
  const resetState = () => { setState(sanitizeState(null)); setActiveLesson(null); };
  const importUnits = (units) => setState((s) => {
    const map = new Map(s.customUnits.map((u) => [u.id, u]));
    units.forEach((u) => map.set(u.id, u));
    return { ...s, customUnits: [...map.values()] };
  });
  const removeUnit = (id) => setState((s) => ({ ...s, customUnits: s.customUnits.filter((u) => u.id !== id) }));

  const goReview = () => { setActiveLesson(null); setTab("review"); };
  const streak = liveStreak(state.streak);
  const romMode = state.settings.romanization;
  const lesson = activeLesson ? cur.lessonById[activeLesson] : null;
  const unitIds = useMemo(() => ({ builtIn: new Set(CURRICULUM_DATA.map((u) => u.id)), custom: new Set(state.customUnits.map((u) => u.id)) }), [state.customUnits]);

  return (
    <DictContext.Provider value={{ open: openDict }}>
      <div className="min-h-screen bg-stone-50 text-stone-900 antialiased" style={{ fontFamily: FONT, wordBreak: "keep-all", overflowWrap: "anywhere" }}>
        {!(gameActive && tab === "game") && <Header streak={streak} xp={state.xp} onOpenData={() => setModal("data")} />}
        {swWaiting && !(gameActive && tab === "game") && (
          <div className="sticky top-0 z-40 border-b border-emerald-200 bg-emerald-50">
            <div className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-2 text-sm text-emerald-900">
              <Sparkles size={16} className="shrink-0" />
              <span className="flex-1"><b>새 버전 · Update ready.</b> Your progress stays put.</span>
              <button type="button" onClick={() => applyServiceWorkerUpdate(swWaiting)} className="rounded-full bg-emerald-600 px-3 py-1 font-bold text-white hover:bg-emerald-700">Update now</button>
            </div>
          </div>
        )}
        {!storageOk && (
          <div className="border-b border-amber-200 bg-amber-50">
            <div className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-2 text-sm text-amber-900"><Info size={16} className="shrink-0" /> This browser won’t let the app save progress. Use Data & Backup to copy it out before you leave.</div>
          </div>
        )}
        {migrated && !activeLesson && (
          <div className="border-b border-blue-200 bg-blue-50">
            <div className="mx-auto flex max-w-3xl items-start gap-2 px-4 py-2 text-sm text-blue-900">
              <Sparkles size={16} className="mt-0.5 shrink-0" />
              <span className="flex-1">Upgraded to the new curriculum. Your XP, streak, review cards, and mistakes carried over, and matching lessons stay complete.</span>
              <button type="button" onClick={() => setMigrated(false)} aria-label="Dismiss" className="rounded-full p-0.5 hover:bg-blue-100"><X size={16} /></button>
            </div>
          </div>
        )}
        <main className={`mx-auto px-4 pt-5 ${gameActive && tab === "game" ? "max-w-5xl pb-6" : "max-w-3xl"} ${activeLesson ? "pb-10" : gameActive && tab === "game" ? "" : "pb-32"}`}>
          {lesson ? (
            <RomContext.Provider value={romShown(romMode, lesson.unitNumber)}>
              {lesson.type === "dialogue" ? (
                <DialoguePlayer key={lesson.id} lesson={lesson} unit={cur.units[lesson.unitIndex]} onExit={() => setActiveLesson(null)} onComplete={completeLesson} onMistake={addMistake} dueCount={dueIds.length} onGoReview={goReview} />
              ) : (
                <LessonPlayer key={lesson.id} lesson={lesson} unit={cur.units[lesson.unitIndex]} onExit={() => setActiveLesson(null)} onComplete={completeLesson} onMistake={addMistake} dueCount={dueIds.length} onGoReview={goReview} />
              )}
            </RomContext.Provider>
          ) : tab === "learn" ? (
            <LearnTab cur={cur} state={state} dueCount={dueIds.length} onOpenLesson={setActiveLesson} onGoReview={goReview} romMode={romMode} />
          ) : tab === "hangul" ? (
            <RomContext.Provider value={romMode !== "off"}>
              <HangulLab showRom={romMode !== "off"} onToggleRom={() => setRom(romMode === "off" ? "auto" : "off")} voice={voice} />
            </RomContext.Provider>
          ) : tab === "hanja" ? (
            <RomContext.Provider value={romMode === "on"}>
              <HanjaTab hanja={state.hanja} onExplore={exploreRoot} onCombo={foundCombo} onDecode={decodeResult} inDeck={wordInDeck} onAddWord={addHanjaWord} />
            </RomContext.Provider>
          ) : tab === "game" ? (
            <GameTab prefs={state.game} stats={state.game} setPrefs={setGamePrefs} onShiftEnd={shiftEnd} onAddCard={addMistake} cardAdded={gameCardAdded} onActiveChange={setGameActive} />
          ) : tab === "drills" ? (
            <RomContext.Provider value={romMode === "on"}>
              <DrillTab drill={state.settings.drill} setDrill={setDrill} onResult={drillResult} />
            </RomContext.Provider>
          ) : tab === "review" ? (
            <ReviewTab srs={state.srs} cardMap={cardMap} dueIds={dueIds} deckIds={deckIds} onGrade={gradeCard} now={now} onGoLearn={() => setTab("learn")} />
          ) : (
            <VocabSettingsTab state={state} cur={cur} cardMap={cardMap} deckIds={deckIds} onAddCustom={addCustom} onRemove={removeCard} onSetRom={setRom}
              onOpenData={() => setModal("data")} onOpenUnits={() => setModal("units")} onRemoveUnit={removeUnit} now={now} voice={voice} />
          )}
        </main>
        {!activeLesson && !(gameActive && tab === "game") && <TabBar tab={tab} setTab={setTab} dueCount={dueIds.length} />}
        {modal === "data" && <DataModal state={state} onClose={() => setModal(null)} onImport={importState} onReset={resetState} onOpenUnits={() => setModal("units")} />}
        {modal === "units" && <UnitImportModal onClose={() => setModal(null)} onImport={importUnits} existingIds={unitIds} />}
        {dictState && <DictPopover entry={dictState.entry} rect={dictState.rect} showRom={dictState.showRom} onClose={closeDict} />}
      </div>
    </DictContext.Provider>
  );
}

export default function KoreanStudyApp() {
  return <SafetyNet><KoreanStudyAppInner /></SafetyNet>;
}
