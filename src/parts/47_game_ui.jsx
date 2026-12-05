
// ─────────────── Shop tab: 카페 & 편의점 알바 ───────────────
// iOS only lets speech start from a tap: speak a silent utterance inside the Start tap.
function unlockSpeech() {
  try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; u.lang = "ko-KR"; window.speechSynthesis?.speak(u); } catch { /* speech unavailable */ }
}
const gameHash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const fmtClock = (t) => { const s = Math.max(0, Math.ceil(t)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const BADGE_TONE = {
  polite: "bg-sky-100 text-sky-900", formal: "bg-indigo-100 text-indigo-900",
  elder: "bg-rose-100 text-rose-900", casual: "bg-amber-100 text-amber-900",
};

function GameLobby({ prefs, setPrefs, stats, onStart }) {
  const [howOpen, setHowOpen] = useState(false);
  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-3xl shadow-lg" style={{ height: 200, background: prefs.store === "cafe" ? "#3A2418" : "#F1FAF6" }}>
        <GameScene store={prefs.store}><g transform="translate(178,72)" className="kg-bob"><GameCustomer arch={prefs.store === "cafe" ? "student" : "teen"} mood="happy" /></g></GameScene>
        <div className="absolute left-4 top-4 rounded-2xl bg-white bg-opacity-90 px-4 py-3 shadow">
          <div className="text-xs font-bold uppercase tracking-wide text-red-600">Mini-game · 알바</div>
          <h1 className="text-xl font-black leading-tight text-stone-900">카페 &amp; 편의점 알바</h1>
          <div className="text-sm text-stone-600">Café &amp; Convenience Store Rush</div>
        </div>
      </div>
      <p className="text-stone-700">Work a shift behind the counter. Listen to each customer, build their order on the tray, then answer them at the right politeness level. Counters, 아이스/따뜻한, 매장/포장, and honorifics all count.</p>

      <section>
        <h2 className="text-sm font-black uppercase tracking-wide text-stone-500">Where are you working?</h2>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {Object.entries(GAME_STORES).map(([id, s]) => (
            <button key={id} type="button" onClick={() => setPrefs({ store: id })} aria-pressed={prefs.store === id}
              className={`overflow-hidden rounded-2xl border-2 text-left shadow-sm ${prefs.store === id ? "border-blue-800 ring-4 ring-blue-100" : "border-stone-200 hover:border-stone-400"}`}>
              <div className="relative h-20" style={{ background: id === "cafe" ? "#3A2418" : "#F1FAF6" }}><GameScene store={id} steam={false} /></div>
              <div className="bg-white px-3 py-2">
                <div className="font-black text-stone-900">{s.ko}</div>
                <div className="text-xs text-stone-500">{s.en}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-black uppercase tracking-wide text-stone-500">Shift mode</h2>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {Object.entries(GAME_MODES).map(([id, m]) => (
            <button key={id} type="button" onClick={() => setPrefs({ mode: id })} aria-pressed={prefs.mode === id}
              className={`rounded-2xl border-2 bg-white px-3 py-3 text-left ${prefs.mode === id ? "border-blue-800 ring-4 ring-blue-100" : "border-stone-200 hover:border-stone-400"}`}>
              <div className="font-black text-stone-900">{m.en}</div>
              <div className="text-sm text-stone-500">{m.ko}</div>
              <div className="mt-1 text-xs text-stone-600">{id === "rookie" ? `${m.seconds}s shift · patient customers` : `${m.seconds}s · impatient customers · bigger orders · ×1.5 pay`}</div>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <label className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3">
          <span><span className="flex items-center gap-2 font-bold text-stone-900"><Ear size={18} /> Listening challenge</span><span className="block text-sm text-stone-500">Hide each customer’s text until you tap it. +50% XP for orders you serve by ear.</span></span>
          <input type="checkbox" checked={!!prefs.ears} onChange={(e) => setPrefs({ ears: e.target.checked })} className="h-5 w-5" />
        </label>
        <label className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3">
          <span className="flex items-center gap-2 font-bold text-stone-900">{prefs.mute ? <VolumeX size={18} /> : <Volume2 size={18} />} Sound effects</span>
          <input type="checkbox" checked={!prefs.mute} onChange={(e) => setPrefs({ mute: !e.target.checked })} className="h-5 w-5" />
        </label>
      </section>

      <section>
        <h2 className="text-sm font-black uppercase tracking-wide text-stone-500">Regulars — read the room</h2>
        <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {Object.entries(GAME_ARCHES).map(([id, a]) => (
            <div key={id} className="flex flex-col items-center rounded-2xl border border-stone-200 bg-white p-2 text-center">
              <CustomerPortrait arch={id} size={48} />
              <div className="mt-1 text-sm font-black text-stone-900">{a.ko}</div>
              <span className={`mt-1 rounded-full px-2 py-0.5 text-xs font-bold ${BADGE_TONE[a.clerk]}`}>{a.badge}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-stone-500">Your friend (단골 친구) shows up as a bonus round: answer in 반말, and mistakes don’t break your combo.</p>
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white">
        <button type="button" onClick={() => setHowOpen((v) => !v)} className="flex w-full items-center justify-between px-4 py-3 font-bold text-stone-900">
          How a shift works <ChevronRight size={18} className={howOpen ? "rotate-90" : ""} />
        </button>
        {howOpen && (
          <ol className="list-decimal space-y-1 px-8 pb-4 text-sm text-stone-700">
            <li>A customer orders out loud (replay at 1.0× or 0.7×).</li>
            <li>Tap items to put them on the tray. Use the right amount — listen for the counter: 한 잔, 두 개, 세 병, 한 줄, 한 조각.</li>
            <li>Set 아이스/따뜻한, 매장/포장, and extras (봉투, 영수증, 빨대, 데우기) only if they asked.</li>
            <li>Pick what to say back at the right speech level, then tap <b>계산 완료</b>.</li>
            <li>Perfect orders build a combo (×2 → ×3 → ×5). Hints keep the combo but earn half.</li>
          </ol>
        )}
      </section>

      {stats.shifts > 0 && (
        <div className="grid grid-cols-3 gap-2 text-center">
          {[["Shifts", stats.shifts], ["Best shift", wonFmt(stats.bestWon)], ["Best combo", stats.bestCombo]].map(([l, v]) => (
            <div key={l} className="rounded-2xl border border-stone-200 bg-white p-2.5"><div className="text-base font-black text-stone-900">{v}</div><div className="text-xs text-stone-500">{l}</div></div>
          ))}
        </div>
      )}

      <button type="button" onClick={() => { GameSfx.unlock(); unlockSpeech(); onStart(); }}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-4 text-lg font-black text-white shadow-lg hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300">
        <Play size={20} fill="currentColor" /> 출근하기 · Start shift
      </button>
    </div>
  );
}

function GameReceipt({ result, onAgain, onDone, onAddCard, cardAdded }) {
  const now = new Date();
  const acc = result.graded ? Math.round((100 * result.perfect) / result.graded) : 0;
  const rows = [
    ["주문 처리", "Orders served", String(result.served)],
    ["정확도", "Accuracy", result.graded ? `${acc}%` : "—"],
    ["최대 콤보", "Max combo", `${result.maxCombo} in a row`],
    ["번 돈", "Won earned", wonFmt(result.won)],
    ["획득 XP", "XP added", `+${result.xp}`],
  ];
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black bg-opacity-50 sm:items-center sm:p-4">
      <div role="dialog" aria-modal="true" aria-label="End of shift receipt" className="kg-up w-full max-w-md overflow-y-auto rounded-t-3xl bg-stone-100 p-4 sm:rounded-3xl" style={{ maxHeight: "92vh" }}>
        <div className="mx-auto max-w-sm bg-white px-5 py-6 font-mono text-stone-800 shadow-md" style={{ clipPath: "polygon(0 0,100% 0,100% calc(100% - 8px),95% 100%,90% calc(100% - 8px),85% 100%,80% calc(100% - 8px),75% 100%,70% calc(100% - 8px),65% 100%,60% calc(100% - 8px),55% 100%,50% calc(100% - 8px),45% 100%,40% calc(100% - 8px),35% 100%,30% calc(100% - 8px),25% 100%,20% calc(100% - 8px),15% 100%,10% calc(100% - 8px),5% 100%,0 calc(100% - 8px))" }}>
          <div className="text-center">
            <Receipt size={22} className="mx-auto text-stone-500" />
            <div className="mt-1 text-lg font-black" style={{ fontFamily: FONT }}>알바 정산 영수증</div>
            <div className="text-xs text-stone-500">Shift receipt</div>
            <div className="mt-1 text-sm" style={{ fontFamily: FONT }}>{GAME_STORES[result.store].ko} · {GAME_MODES[result.mode].en}</div>
            <div className="text-xs text-stone-500">{todayStr(now)} {String(now.getHours()).padStart(2, "0")}:{String(now.getMinutes()).padStart(2, "0")}</div>
          </div>
          <div className="my-3 border-t-2 border-dashed border-stone-300" />
          {rows.map(([ko, en, v]) => (
            <div key={en} className="flex items-baseline justify-between gap-2 py-0.5 text-sm">
              <span><span style={{ fontFamily: FONT }} className="font-bold">{ko}</span> <span className="text-xs text-stone-500">{en}</span></span>
              <span className="font-bold">{v}</span>
            </div>
          ))}
          <div className="my-3 border-t-2 border-dashed border-stone-300" />
          <div className="text-sm font-black" style={{ fontFamily: FONT }}>놓친 표현 <span className="text-xs font-normal text-stone-500">Missed phrases</span></div>
          {result.mistakes.length === 0 ? (
            <div className="mt-2 text-sm" style={{ fontFamily: FONT }}>실수 없음! No mistakes this shift. 🎉</div>
          ) : (
            <ul className="mt-2 space-y-3" style={{ fontFamily: FONT }}>
              {result.mistakes.map((m) => {
                const added = cardAdded(m.id);
                return (
                  <li key={m.id} className="rounded-xl bg-stone-50 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-base font-bold text-stone-900" lang="ko">{m.ko}</div>
                      <PlayBtn text={m.ko} />
                    </div>
                    <div className="text-sm text-stone-600">{capFirst(m.en)}</div>
                    <div className="mt-1 text-xs leading-relaxed text-stone-700">{m.note}</div>
                    <button type="button" disabled={added} onClick={() => onAddCard(m.id, { front: m.ko, back: capFirst(m.en), note: m.note, audio: m.ko, source: "Café & 편의점 알바" })}
                      className={`mt-2 inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-bold ${added ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-blue-800 bg-white text-blue-800 hover:bg-blue-50"}`}>
                      {added ? <><Check size={14} /> In review deck</> : <><Plus size={14} /> Send to SRS flashcards</>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="my-3 border-t-2 border-dashed border-stone-300" />
          <div className="flex h-10 items-stretch justify-center gap-px" aria-hidden="true">
            {Array.from({ length: 38 }, (_, i) => <div key={i} className="bg-stone-800" style={{ width: [1, 2, 1, 3, 1, 2][i % 6] }} />)}
          </div>
          <div className="mt-2 text-center text-sm" style={{ fontFamily: FONT }}>수고하셨습니다! <span className="text-xs text-stone-500">(Thanks for your hard work)</span></div>
        </div>
        <div className="mx-auto mt-4 grid max-w-sm grid-cols-2 gap-3">
          <button type="button" onClick={onDone} className={modalBtn}>Done</button>
          <button type="button" onClick={onAgain} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 font-bold text-white hover:bg-emerald-700"><RotateCcw size={18} /> 다시 출근</button>
        </div>
      </div>
    </div>
  );
}

function GameToggle({ on, onClick, children, disabled, tone = "blue" }) {
  const onCls = tone === "orange" ? "border-orange-500 bg-orange-50 text-orange-900" : "border-blue-800 bg-blue-50 text-blue-900";
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-pressed={!!on}
      className={`rounded-xl border-2 px-2 py-1 text-sm font-bold ${on ? onCls : "border-stone-300 bg-white text-stone-700 hover:border-stone-400"} disabled:opacity-50`}>
      {children}
    </button>
  );
}

function GameShift({ store, mode, ears, mute, onToggleMute, onEnd, onQuit }) {
  const M = GAME_MODES[mode];
  const g = useRef(null);
  const timers = useRef([]);
  const muteRef = useRef(mute);
  muteRef.current = mute;
  const [, force] = useState(0);
  const rerender = () => force((x) => x + 1);
  const [tab, setTab] = useState("drink");
  const [posOpen, setPosOpen] = useState(false);
  if (!g.current) {
    g.current = { t: M.seconds, cust: null, last: null, friends: 0, served: 0, perfect: 0, graded: 0, combo: 0, maxCombo: 0, won: 0, xp: 0,
      mistakes: [], feedback: null, tray: emptyGameTray(), choice: null, hint: false, reveal: !ears, ended: false, heating: false, lastTick: null, seq: 0 };
  }
  const S = g.current;
  const sfx = (name) => { if (!muteRef.current) GameSfx[name](); };
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };

  const spawn = () => {
    const s = g.current;
    if (s.ended) return;
    const arch = pickGameArch(store, s.last, s.friends, s.served);
    if (arch === "friend") s.friends += 1;
    const order = makeGameOrder(arch, store, mode);
    const max = M.patience * GAME_ARCHES[arch].patience;
    s.seq += 1;
    s.cust = { id: s.seq, arch, order, patience: max, max };
    if (window.__KG_TEST__) window.__kgOrder = order; // test hook (off in normal use)
    s.last = arch; s.tray = emptyGameTray(); s.choice = null; s.hint = false; s.reveal = !ears; s.feedback = null;
    setPosOpen(false);
    setTab(order.lines.some((l) => GAME_ITEM[l.id].cat === "drink") ? "drink" : "food");
    later(() => { if (!g.current.ended) speak(order.ko, GAME_ARCHES[arch].rate); }, 450);
    rerender();
  };
  const logMistake = (ko, en, note) => {
    const s = g.current;
    const id = `g:${gameHash(ko)}`;
    if (!s.mistakes.some((m) => m.id === id)) s.mistakes.push({ id, ko, en, note });
  };
  const finish = () => {
    const s = g.current;
    if (s.ended) return;
    s.ended = true;
    timers.current.forEach(clearTimeout);
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    onEnd({ store, mode, served: s.served, perfect: s.perfect, graded: s.graded, maxCombo: s.maxCombo, won: Math.round(s.won), xp: s.xp, mistakes: s.mistakes });
  };
  const resolve = (ok, title, lines) => {
    const s = g.current;
    s.feedback = { ok, title, lines };
    sfx(ok ? "chaching" : "buzz");
    later(spawn, ok ? 1300 : 2300);
    rerender();
  };
  const timeout = () => {
    const s = g.current;
    const { order } = s.cust;
    logMistake(order.ko, order.en, "The customer gave up waiting. Replay at 0.7× and listen for each item + number + counter, then any extras.");
    if (!order.bonus) { s.combo = 0; s.graded += 1; }
    resolve(false, "손님이 가 버렸어요… They left.", ["Too slow — the patience meter ran out."]);
  };
  const serve = () => {
    const s = g.current;
    if (!s.cust || s.feedback || s.choice == null) return;
    const { order } = s.cust;
    const issues = scoreGameTray(order, s.tray);
    const chosen = order.responses[s.choice];
    const right = order.responses.find((r) => r.correct);
    issues.forEach((i) => logMistake(i.seg.ko, i.seg.en, i.note));
    if (!chosen.correct) logMistake(right.ko, right.en, `You said “${chosen.ko.replace(/[.!?]$/, "")}” — ${chosen.why}`);
    const perfect = issues.length === 0 && chosen.correct;
    s.served += 1;
    setPosOpen(false);
    const earnBase = order.total * M.earn;
    if (order.bonus) {
      if (perfect) { s.won += order.total; s.xp += 10; }
      resolve(perfect, perfect ? "단골 보너스! Bonus round cleared" : "괜찮아! No harm done — it’s your friend.",
        perfect ? [`+${wonFmt(order.total)} · +10 XP`] : [...issues.map((i) => i.note), ...(chosen.correct ? [] : [chosen.why])].slice(0, 3));
      return;
    }
    s.graded += 1;
    if (perfect) {
      s.perfect += 1;
      if (s.hint) {
        s.won += earnBase * 0.5; s.xp += 2;
        resolve(true, "잘했어요! Served (with a hint)", [`+${wonFmt(Math.round(earnBase * 0.5))} · +2 XP · combo kept`]);
      } else {
        s.combo += 1; s.maxCombo = Math.max(s.maxCombo, s.combo);
        const mult = gameComboMult(s.combo);
        const xp = Math.round(5 * mult * (ears && !s.reveal ? 1.5 : 1));
        s.won += earnBase * mult; s.xp += xp;
        resolve(true, s.combo >= 2 ? `완벽해요! Combo ×${mult}` : "완벽해요! Perfect!", [`+${wonFmt(Math.round(earnBase * mult))} · +${xp} XP`]);
      }
    } else {
      s.combo = 0;
      resolve(false, "아쉬워요… Not quite", [...issues.map((i) => i.note), ...(chosen.correct ? [] : [chosen.why])].slice(0, 3));
    }
  };

  useEffect(() => {
    spawn();
    const iv = setInterval(() => {
      const s = g.current;
      if (s.ended) return;
      const dt = 0.1 * (window.__KG_SPEED__ || 1);
      s.t = Math.max(0, s.t - dt);
      const sec = Math.ceil(s.t);
      if (s.t <= 10 && s.t > 0 && sec !== s.lastTick) { s.lastTick = sec; sfx("tick"); }
      if (s.cust && !s.feedback) {
        s.cust.patience -= dt;
        if (s.cust.patience <= 0) timeout();
      }
      if (s.t <= 0) { finish(); return; }
      rerender();
    }, 100);
    return () => { clearInterval(iv); timers.current.forEach(clearTimeout); try { window.speechSynthesis?.cancel(); } catch { /* ignore */ } };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const cust = S.cust;
  const order = cust?.order;
  const locked = !!S.feedback || !cust;
  const ratio = cust ? Math.max(0, cust.patience / cust.max) : 1;
  const mood = S.feedback ? (S.feedback.ok ? "delighted" : "impatient") : ratio > 0.6 ? "happy" : ratio > 0.3 ? "waiting" : "impatient";
  const hue = Math.round(ratio * 120);
  const mult = gameComboMult(S.combo);
  const tray = S.tray;
  const items = GAME_ITEMS.filter((i) => i.stores.includes(store));
  const services = GAME_SERVICES.filter((x) => x.stores.includes(store));
  const setTray = (patch) => { if (locked) return; Object.assign(S.tray, patch); rerender(); };
  const addItem = (id) => { if (locked) return; S.tray.items[id] = Math.min(9, (S.tray.items[id] || 0) + 1); sfx("pop"); rerender(); };
  const removeItem = (id) => { if (locked) return; const n = (S.tray.items[id] || 0) - 1; if (n <= 0) delete S.tray.items[id]; else S.tray.items[id] = n; rerender(); };
  const toggleHeat = () => {
    if (locked) return;
    S.tray.heat = !S.tray.heat;
    if (S.tray.heat) { S.heating = true; later(() => { g.current.heating = false; sfx("ding"); rerender(); }, 900); } else S.heating = false;
    rerender();
  };
  const toggleService = (id) => (id === "heat" ? toggleHeat() : setTray({ [id]: !tray[id] }));
  const lowTime = S.t <= 10;
  const total = trayTotal(tray);
  const trayIds = Object.keys(tray.items);
  const chosenOk = S.choice != null;

  const posPanel = (
    <div>
      <div className="flex items-center justify-between">
        <div className="text-sm font-black text-stone-900">POS · 손님께 한마디 <span className="block text-xs font-normal text-stone-500">What do you say back?</span></div>
        <div className="rounded-lg bg-stone-900 px-2 py-1 font-mono text-sm font-bold text-emerald-300">합계 {wonFmt(total)}</div>
      </div>
      <div className="mt-2 grid gap-2">
        {order?.responses.map((r, i) => (
          <button key={`${cust.id}-${i}`} type="button" disabled={locked} onClick={() => { S.choice = i; rerender(); }} aria-pressed={S.choice === i}
            className={`rounded-xl border-2 px-3 py-2 text-left text-base font-bold ${S.choice === i ? "border-blue-800 bg-blue-50 text-blue-900" : "border-stone-300 bg-white text-stone-900 hover:border-stone-400"}`} lang="ko">
            {r.ko}
          </button>
        ))}
      </div>
      <button type="button" disabled={locked || !chosenOk} onClick={serve}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3.5 text-lg font-black text-white shadow-md hover:bg-emerald-700 disabled:bg-stone-300 disabled:text-stone-500">
        <Check size={20} strokeWidth={3} /> 계산 완료 · Serve order
      </button>
    </div>
  );

  return (
    <div className="-mx-4 -mt-5 pb-28 lg:pb-6">
      <div className="sticky top-0 z-30 shadow-md">
      {/* HUD */}
      <div className="flex items-center gap-1.5 border-b border-stone-200 bg-white px-3 py-2">
        <div className={`flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-sm font-black ${lowTime ? "animate-pulse bg-red-600 text-white" : "bg-stone-900 text-white"}`}><Timer size={15} /> {fmtClock(S.t)}</div>
        <div className="rounded-full bg-emerald-50 px-2.5 py-1 text-sm font-black text-emerald-800">{wonFmt(Math.round(S.won))}</div>
        <div className="flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-1 text-sm font-bold text-amber-700"><Zap size={14} />{S.xp}</div>
        {mult > 1 && <div key={S.combo} className="kg-pop flex items-center gap-0.5 rounded-full bg-orange-500 px-2 py-1 text-sm font-black text-white"><Flame size={14} />×{mult}</div>}
        <div className="ml-auto hidden rounded-full bg-stone-100 px-2 py-1 text-xs font-bold text-stone-600 sm:block">{M.en}</div>
        <button type="button" onClick={onToggleMute} aria-label={mute ? "Turn sound effects on" : "Mute sound effects"} className="ml-auto rounded-full p-1.5 text-stone-600 hover:bg-stone-100 sm:ml-0">{mute ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
        <button type="button" onClick={onQuit} aria-label="Quit shift" className="rounded-full p-1.5 text-stone-600 hover:bg-stone-100"><X size={18} /></button>
      </div>

      {/* Stage */}
      <div className="relative overflow-hidden" style={{ height: "clamp(206px, 54vw, 300px)", background: store === "cafe" ? "#3A2418" : "#F1FAF6" }}>
        <GameScene store={store} heating={S.heating}>
          {cust && (
            <g key={cust.id} transform="translate(22,82)">
              <g className={mood === "impatient" && !S.feedback ? "kg-shake" : "kg-in"}><GameCustomer arch={cust.arch} mood={mood} /></g>
            </g>
          )}
        </GameScene>
        {cust && (
          <div key={`b${cust.id}`} className="kg-pop absolute right-2 top-2 overflow-y-auto rounded-2xl bg-white p-2.5 shadow-xl sm:p-3" style={{ width: "min(60%, 380px)", maxHeight: "calc(100% - 16px)" }}>
            <div className="flex flex-wrap items-center gap-1">
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${BADGE_TONE[order.clerk]}`}>{GAME_ARCHES[cust.arch].badge}</span>
              <span className="text-xs text-stone-500">{GAME_ARCHES[cust.arch].ko}</span>
              {order.bonus && <span className="rounded-full bg-orange-500 px-2 py-0.5 text-xs font-black text-white">BONUS</span>}
            </div>
            {S.reveal ? (
              <div className="mt-1 text-sm font-bold leading-snug text-stone-900 sm:text-base" lang="ko">{order.ko}</div>
            ) : (
              <button type="button" onClick={() => { S.reveal = true; rerender(); }} className="mt-1.5 flex w-full items-center gap-1.5 rounded-lg bg-stone-100 px-2 py-2 text-sm font-bold text-stone-600"><Ear size={16} /> Listen first · tap to show text</button>
            )}
            {S.hint && <div className="mt-1 text-xs leading-snug text-stone-500">{order.en}</div>}
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <button type="button" onClick={() => speak(order.ko, GAME_ARCHES[cust.arch].rate)} className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-2 py-0.5 text-xs font-bold text-stone-700 hover:border-blue-700"><Volume2 size={13} /> 1.0×</button>
              <button type="button" onClick={() => speak(order.ko, 0.7)} className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-2 py-0.5 text-xs font-bold text-stone-700 hover:border-blue-700"><Volume1 size={13} /> 0.7×</button>
              {!S.hint && <button type="button" disabled={locked} onClick={() => { S.hint = true; S.reveal = true; rerender(); }} className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800"><Lightbulb size={13} /> EN</button>}
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-200" aria-label="Patience">
              <div className={`h-full rounded-full ${ratio < 0.3 && !S.feedback ? "animate-pulse" : ""}`} style={{ width: `${ratio * 100}%`, background: `hsl(${hue} 75% 45%)`, transition: "width .1s linear" }} />
            </div>
          </div>
        )}
        {S.feedback && (
          <div className={`kg-pop absolute bottom-3 left-3 right-3 rounded-2xl px-3 py-2 shadow-lg ${S.feedback.ok ? "bg-emerald-600 text-white" : "bg-white text-stone-900 ring-2 ring-red-500"}`} role="status">
            <div className="font-black">{S.feedback.title}</div>
            {S.feedback.lines.map((l) => <div key={l} className="text-xs leading-snug">{l}</div>)}
          </div>
        )}
      </div>
      </div>

      {/* Workbench */}
      <div className="grid gap-3 px-3 pt-3 lg:grid-cols-3">
        {/* Tray */}
        <section className="rounded-2xl border border-stone-200 bg-white p-3 lg:order-2">
          <div className="flex items-center justify-between">
            <div className="text-sm font-black text-stone-900">주문 트레이 <span className="text-xs font-normal text-stone-500">Prep tray</span></div>
            {trayIds.length > 0 && <button type="button" disabled={locked} onClick={() => setTray({ items: {} })} className="text-xs font-bold text-stone-500 hover:text-red-600">Clear</button>}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5" style={{ minHeight: 44 }}>
            {trayIds.length === 0 && <span className="text-sm text-stone-400">Tap items below to add them…</span>}
            {trayIds.map((id) => (
              <span key={id} className="kg-pop inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 py-0.5 pl-1 pr-1">
                <GameItemIcon id={id} size={24} />
                <span className="text-sm font-bold text-stone-900">{GAME_ITEM[id].ko}</span>
                <span className="text-sm font-black text-blue-800">{tray.items[id]}{GAME_ITEM[id].counter}</span>
                <button type="button" disabled={locked} onClick={() => removeItem(id)} aria-label={`Remove one ${GAME_ITEM[id].en}`} className="rounded-full p-0.5 text-stone-500 hover:bg-stone-200"><Minus size={14} /></button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {store === "cafe" && (
              <>
                <GameToggle on={tray.temp === "ice"} disabled={locked} onClick={() => setTray({ temp: tray.temp === "ice" ? null : "ice" })}>🧊 아이스</GameToggle>
                <GameToggle tone="orange" on={tray.temp === "hot"} disabled={locked} onClick={() => setTray({ temp: tray.temp === "hot" ? null : "hot" })}>♨️ 따뜻한</GameToggle>
                <span className="mx-0.5 h-6 w-px bg-stone-200" />
                <GameToggle on={tray.dining === "here"} disabled={locked} onClick={() => setTray({ dining: tray.dining === "here" ? null : "here" })}>🍽 매장</GameToggle>
                <GameToggle on={tray.dining === "togo"} disabled={locked} onClick={() => setTray({ dining: tray.dining === "togo" ? null : "togo" })}>🥡 포장</GameToggle>
                <span className="mx-0.5 h-6 w-px bg-stone-200" />
                <GameToggle on={tray.straw} disabled={locked} onClick={() => setTray({ straw: !tray.straw })}>빨대</GameToggle>
              </>
            )}
            {store === "cvs" && (
              <>
                <GameToggle tone="orange" on={tray.heat} disabled={locked} onClick={toggleHeat}>{S.heating ? "데우는 중…" : "♨ 데우기"}</GameToggle>
                <GameToggle on={tray.bag} disabled={locked} onClick={() => setTray({ bag: !tray.bag })}>봉투</GameToggle>
              </>
            )}
            <GameToggle on={tray.receipt} disabled={locked} onClick={() => setTray({ receipt: !tray.receipt })}>영수증</GameToggle>
          </div>
        </section>

        {/* Items */}
        <section className="rounded-2xl border border-stone-200 bg-white p-3 lg:order-1">
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-stone-100 p-1" role="tablist">
            {[["drink", "음료 Drinks"], ["food", "음식 Food"], ["svc", "서비스"]].map(([id, l]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`rounded-lg py-1.5 text-sm font-bold ${tab === id ? "bg-white text-blue-800 shadow" : "text-stone-600"}`}>{l}</button>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {tab !== "svc" && items.filter((i) => i.cat === tab).map((it) => {
              const q = tray.items[it.id] || 0;
              return (
                <button key={it.id} type="button" disabled={locked} onClick={() => addItem(it.id)} aria-label={`Add ${it.ko} (${it.en})`}
                  className={`kg-card relative flex flex-col items-center rounded-2xl border-2 px-1 py-1.5 transition hover:-rotate-1 hover:scale-105 disabled:opacity-60 ${q ? "border-blue-800 bg-blue-50" : "border-stone-200 bg-white"}`}>
                  {it.spicy && <span className="absolute left-1.5 top-1 text-xs" title="Spicy">🌶</span>}
                  <GameItemIcon id={it.id} size={34} />
                  <span className="mt-1 text-sm font-black leading-tight text-stone-900">{it.ko}</span>
                  <span className="text-xs text-stone-500">{wonFmt(it.price)}</span>
                  {q > 0 && <span className="kg-pop absolute -right-1 -top-1.5 rounded-full bg-blue-800 px-1.5 text-xs font-bold leading-5 text-white">{q}{it.counter}</span>}
                </button>
              );
            })}
            {tab === "svc" && services.map((sv) => {
              const on = !!tray[sv.id];
              return (
                <button key={sv.id} type="button" disabled={locked} onClick={() => toggleService(sv.id)} aria-pressed={on}
                  className={`kg-card relative flex flex-col items-center rounded-2xl border-2 px-1 py-1.5 transition hover:-rotate-1 hover:scale-105 ${on ? "border-blue-800 bg-blue-50" : "border-stone-200 bg-white"}`}>
                  <GameItemIcon id={sv.id} size={34} hot={sv.id === "heat" && S.heating} />
                  <span className="mt-1 text-sm font-black text-stone-900">{sv.ko}</span>
                  <span className="text-xs text-stone-500">{sv.en}{on ? " ✓" : ""}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* POS (inline on wide screens) */}
        <section className="hidden rounded-2xl border border-stone-200 bg-white p-3 lg:order-3 lg:block">{posPanel}</section>
      </div>

      {/* Mobile checkout bar + sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-stone-200 bg-white px-3 py-2 lg:hidden" style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}>
        <button type="button" disabled={locked} onClick={() => setPosOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3.5 text-lg font-black text-white shadow-md hover:bg-emerald-700 disabled:bg-stone-300 disabled:text-stone-500">
          <ShoppingBag size={20} /> 계산하기 · Checkout <span className="rounded-lg bg-white bg-opacity-20 px-2 py-0.5 font-mono text-sm">{wonFmt(total)}</span>
        </button>
      </div>
      {posOpen && !locked && (
        <div className="fixed inset-0 z-40 flex items-end bg-black bg-opacity-30 lg:hidden" onPointerDown={(e) => { if (e.target === e.currentTarget) setPosOpen(false); }}>
          <div className="kg-up w-full rounded-t-3xl bg-white p-4 shadow-2xl" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
            <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-stone-300" />
            {posPanel}
          </div>
        </div>
      )}
    </div>
  );
}

function GameTab({ prefs, stats, setPrefs, onShiftEnd, onAddCard, cardAdded, onActiveChange }) {
  const [phase, setPhase] = useState("lobby");
  const [run, setRun] = useState(0);
  const [result, setResult] = useState(null);
  useEffect(() => { onActiveChange(phase === "shift"); }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onActiveChange(false), []); // eslint-disable-line react-hooks/exhaustive-deps
  const start = () => { setRun((r) => r + 1); setResult(null); setPhase("shift"); window.scrollTo?.(0, 0); };
  return (
    <div>
      <GameStyles />
      {phase === "lobby" && <GameLobby prefs={prefs} setPrefs={setPrefs} stats={stats} onStart={start} />}
      {phase === "shift" && (
        <GameShift key={run} store={prefs.store} mode={prefs.mode} ears={!!prefs.ears} mute={!!prefs.mute}
          onToggleMute={() => setPrefs({ mute: !prefs.mute })}
          onQuit={() => setPhase("lobby")}
          onEnd={(r) => { setResult(r); onShiftEnd(r); setPhase("receipt"); }} />
      )}
      {phase === "receipt" && result && (
        <>
          <GameLobby prefs={prefs} setPrefs={setPrefs} stats={stats} onStart={start} />
          <GameReceipt result={result} onAgain={start} onDone={() => setPhase("lobby")} onAddCard={onAddCard} cardAdded={cardAdded} />
        </>
      )}
    </div>
  );
}
