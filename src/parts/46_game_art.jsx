
// ─────────────── Shop game: sound, icons, customers, scenes ───────────────

// Synthesized sound effects (Web Audio) — no audio files.
const GameSfx = (() => {
  let ctx = null;
  const get = () => {
    try {
      if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    } catch { return null; }
  };
  const tone = (f, at, dur, type = "sine", vol = 0.15, f2) => {
    const c = get(); if (!c) return;
    const t0 = c.currentTime + at;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.05);
  };
  const noise = (at, dur, vol) => {
    const c = get(); if (!c) return;
    const len = Math.floor(c.sampleRate * dur); const buf = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 2500;
    const g = c.createGain(); g.gain.value = vol;
    src.connect(hp).connect(g).connect(c.destination); src.start(c.currentTime + at);
  };
  return {
    unlock: () => { get(); },
    chaching: () => { noise(0, 0.09, 0.16); tone(1568, 0.06, 0.16, "triangle", 0.13); tone(2093, 0.14, 0.5, "triangle", 0.12); },
    buzz: () => { tone(155, 0, 0.32, "square", 0.05); tone(117, 0.05, 0.34, "square", 0.045); },
    tick: () => tone(1900, 0, 0.035, "square", 0.035),
    ding: () => { tone(1760, 0, 1.1, "sine", 0.15); tone(3520, 0, 0.45, "sine", 0.035); },
    pop: () => tone(520, 0, 0.07, "sine", 0.06, 820),
  };
})();

const GAME_CSS = `
@keyframes kg-steam { 0% { transform: translateY(0) scale(.8); opacity: 0 } 25% { opacity: .55 } 100% { transform: translateY(-22px) scale(1.3); opacity: 0 } }
@keyframes kg-shake { 0%,100% { transform: translateX(0) } 25% { transform: translateX(-2.5px) } 75% { transform: translateX(2.5px) } }
@keyframes kg-glow { 0%,100% { opacity: .22 } 50% { opacity: .42 } }
@keyframes kg-in { from { transform: translateX(-60px); opacity: 0 } to { transform: none; opacity: 1 } }
@keyframes kg-up { from { transform: translateY(100%) } to { transform: none } }
@keyframes kg-pop { 0% { transform: scale(.85); opacity: 0 } 100% { transform: scale(1); opacity: 1 } }
@keyframes kg-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-1.5px) } }
.kg-steam { animation: kg-steam 2.4s ease-out infinite; transform-box: fill-box; transform-origin: center; }
.kg-shake { animation: kg-shake .35s linear infinite; }
.kg-glow { animation: kg-glow 3s ease-in-out infinite; }
.kg-in { animation: kg-in .45s ease-out both; }
.kg-up { animation: kg-up .45s cubic-bezier(.2,.9,.3,1) both; }
.kg-pop { animation: kg-pop .25s ease-out both; }
.kg-bob { animation: kg-bob 2.6s ease-in-out infinite; }
.kg-card:active { transform: scale(.96); }
`;
function GameStyles() { return <style>{GAME_CSS}</style>; }

// ── Item icons (48×48) ──
function GameItemIcon({ id, size = 44, hot = false }) {
  const cup = (liquid, extra) => (
    <>
      <rect x="12" y="9" width="24" height="5" rx="2" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
      <path d="M14 14 L34 14 L31 43 L17 43Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.2" />
      <path d="M15.6 20 L32.4 20 L30.4 41 L17.6 41Z" fill={liquid} />
      {extra}
    </>
  );
  const bottle = (body, cap, band) => (
    <>
      <rect x="20" y="4" width="8" height="5" rx="1.5" fill={cap} />
      <path d="M20 9 h8 v3 c4 2 6 5 6 9 v19 c0 2 -2 4 -4 4 h-12 c-2 0 -4 -2 -4 -4 v-19 c0 -4 2 -7 6 -9z" fill={body} stroke="#64748B" strokeWidth="1" />
      <rect x="14" y="26" width="20" height="8" fill={band} opacity=".9" />
    </>
  );
  const icons = {
    americano: cup("#4B2E1E", <><rect x="19" y="23" width="5" height="5" rx="1" fill="#fff" opacity=".45" /><rect x="25" y="27" width="5" height="5" rx="1" fill="#fff" opacity=".4" /></>),
    latte: cup("#C69C6D", <ellipse cx="24" cy="21" rx="8" ry="2.4" fill="#F3E5D0" />),
    greentea: cup("#7BB661", <><path d="M30 12 L36 24" stroke="#A3A3A3" strokeWidth="1" /><rect x="34" y="23" width="5" height="6" rx="1" fill="#65A30D" /></>),
    yuja: cup("#F2B33D", <><circle cx="21" cy="30" r="3.2" fill="#FDE68A" stroke="#D97706" strokeWidth=".8" /><circle cx="27" cy="35" r="2.6" fill="#FDE68A" stroke="#D97706" strokeWidth=".8" /></>),
    bananamilk: (<>
      <path d="M17 7 L31 7 L33 15 L34 43 L14 43 L15 15Z" fill="#FDE68A" stroke="#D4A017" strokeWidth="1.2" />
      <rect x="17" y="4" width="14" height="4" rx="1.5" fill="#FBBF24" />
      <path d="M18 30 C21 37 29 37 31 27" stroke="#D4A017" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>),
    milk: (<>
      <path d="M15 17 L24 8 L33 17 L33 43 L15 43Z" fill="#fff" stroke="#93C5FD" strokeWidth="1.3" />
      <rect x="15" y="25" width="18" height="9" fill="#60A5FA" />
      <circle cx="24" cy="38" r="2" fill="#93C5FD" />
    </>),
    water: bottle("#DBEAFE", "#2563EB", "#93C5FD"),
    cola: bottle("#3B1F1A", "#B91C1C", "#DC2626"),
    samgak: (<>
      <path d="M24 7 L43 39 L5 39Z" fill="#FAFAF9" stroke="#D6D3D1" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M11.5 28 L36.5 28 L43 39 L5 39Z" fill="#14532D" />
      <rect x="21" y="7" width="6" height="32" fill="#EF4444" opacity=".8" />
    </>),
    kimbap: (<>
      <circle cx="24" cy="25" r="18" fill="#111827" />
      <circle cx="24" cy="25" r="14.5" fill="#FAFAF9" />
      <rect x="18" y="19" width="5" height="5" rx="1" fill="#FACC15" /><rect x="25" y="19" width="5" height="5" rx="1" fill="#F97316" />
      <rect x="18" y="26" width="5" height="5" rx="1" fill="#22C55E" /><rect x="25" y="26" width="5" height="5" rx="1" fill="#F472B6" />
    </>),
    dosirak: (<>
      <rect x="5" y="14" width="38" height="26" rx="4" fill="#F5F5F4" stroke="#A8A29E" strokeWidth="1.2" />
      <rect x="8" y="17" width="16" height="20" rx="2" fill="#fff" stroke="#E7E5E4" />
      <rect x="26" y="17" width="14" height="9" rx="2" fill="#B45309" /><rect x="26" y="28" width="6" height="9" rx="2" fill="#16A34A" /><rect x="34" y="28" width="6" height="9" rx="2" fill="#F59E0B" />
    </>),
    ramen: (<>
      <path d="M9 15 L39 15 L35 43 L13 43Z" fill="#DC2626" stroke="#991B1B" strokeWidth="1" />
      <ellipse cx="24" cy="15" rx="15" ry="4" fill="#FEE2E2" stroke="#FCA5A5" />
      <rect x="11" y="25" width="26" height="7" fill="#FACC15" />
    </>),
    sandwich: (<>
      <path d="M6 37 L42 37 L24 9Z" fill="#F5DEB3" stroke="#D4A373" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M11 30 L37 30" stroke="#22C55E" strokeWidth="3" /><path d="M14 25 L34 25" stroke="#EF4444" strokeWidth="2.5" />
    </>),
    croissant: (<>
      <path d="M6 33 C8 14 40 14 42 33 C36 26 31 30 24 30 C17 30 12 26 6 33Z" fill="#E3A44B" stroke="#B9772A" strokeWidth="1.2" />
      <path d="M16 20 L19 29 M24 18 L24 29 M32 20 L29 29" stroke="#B9772A" strokeWidth="1.2" />
    </>),
    cake: (<>
      <path d="M7 24 L41 17 L41 39 L7 39Z" fill="#FCE7F3" stroke="#F9A8D4" strokeWidth="1.2" />
      <path d="M7 31 L41 28" stroke="#FDF2F8" strokeWidth="3" /><path d="M7 24 L41 17 L41 21 L7 28Z" fill="#fff" />
      <circle cx="30" cy="15" r="4" fill="#E11D48" /><path d="M30 11 l2 -3" stroke="#16A34A" strokeWidth="2" />
    </>),
    cookie: (<>
      <circle cx="24" cy="24" r="17" fill="#D6A25C" stroke="#A16207" strokeWidth="1.2" />
      {[[18, 18], [29, 16], [23, 26], [32, 28], [16, 30], [26, 34]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.2" fill="#4A2C17" />)}
    </>),
    bag: (<>
      <path d="M13 13 C13 4 35 4 35 13" stroke="#94A3B8" strokeWidth="2" fill="none" />
      <path d="M10 16 L38 16 L40 43 L8 43Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.3" />
    </>),
    receipt: (<>
      <path d="M13 5 L35 5 L35 42 L32 39 L29 42 L26 39 L23 42 L20 39 L17 42 L13 39Z" fill="#fff" stroke="#9CA3AF" strokeWidth="1.2" />
      <path d="M17 13 h14 M17 18 h10 M17 23 h14 M17 31 h14" stroke="#9CA3AF" strokeWidth="1.6" />
    </>),
    straw: (<>
      <path d="M19 44 L28 12 L36 6" stroke="#F43F5E" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 36 L22.5 31 M24 26 L25.5 21" stroke="#fff" strokeWidth="2" />
    </>),
    heat: (<>
      <rect x="4" y="11" width="40" height="27" rx="3" fill="#E5E7EB" stroke="#6B7280" strokeWidth="1.2" />
      <rect x="8" y="15" width="25" height="19" rx="2" fill={hot ? "#F59E0B" : "#374151"} />
      <circle cx="38.5" cy="20" r="2.5" fill="#6B7280" /><rect x="35.5" y="27" width="6" height="3" rx="1" fill="#10B981" />
    </>),
  };
  return <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">{icons[id] || null}</svg>;
}

// ── Customers (120×150), 4 moods ──
const ARCH_LOOK = {
  student: { skin: "#F2C6A0", shade: "#DDAA80" },
  office: { skin: "#EBC09A", shade: "#D4A57D" },
  grandma: { skin: "#F0C8A8", shade: "#D9AC8A" },
  teen: { skin: "#F5CFAE", shade: "#E0B48E" },
  tourist: { skin: "#F7D9C4", shade: "#E5BEA2" },
  friend: { skin: "#C98E62", shade: "#AE7550" },
};
function CustomerFace({ mood, glasses }) {
  const ink = "#2B2B2B";
  return (
    <g>
      {mood === "delighted" ? (
        <>
          <path d="M44 57 Q49 51 54 57" stroke={ink} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M66 57 Q71 51 76 57" stroke={ink} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M49 67 Q60 84 71 67 Z" fill="#8B2E2E" /><path d="M54 74 Q60 79 66 74 Q60 77 54 74Z" fill="#F28B82" />
          <path d="M96 30 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2z" fill="#FACC15" />
        </>
      ) : (
        <>
          <ellipse cx="49" cy="57" rx="2.8" ry="3.4" fill={ink} />
          <ellipse cx="71" cy="57" rx="2.8" ry="3.4" fill={ink} />
          {mood === "impatient" ? (
            <>
              <path d="M42 47 L55 51" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
              <path d="M78 47 L65 51" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
              <path d="M52 74 Q60 67 68 74" stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <path d="M88 36 C86 41 85 43 88 45 C91 43 90 41 88 36Z" fill="#60A5FA" />
            </>
          ) : mood === "waiting" ? (
            <>
              <path d="M43 49 L55 49" stroke={ink} strokeWidth="2" strokeLinecap="round" />
              <path d="M65 49 L77 49" stroke={ink} strokeWidth="2" strokeLinecap="round" />
              <path d="M53 72 L67 72" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M43 48 Q49 45 55 48" stroke={ink} strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M65 48 Q71 45 77 48" stroke={ink} strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M51 69 Q60 77 69 69" stroke={ink} strokeWidth="2.6" fill="none" strokeLinecap="round" />
            </>
          )}
        </>
      )}
      {(mood === "delighted" || glasses) && <><ellipse cx="41" cy="66" rx="5" ry="3" fill="#F28B82" opacity=".45" /><ellipse cx="79" cy="66" rx="5" ry="3" fill="#F28B82" opacity=".45" /></>}
      {glasses && (
        <g stroke="#7C6A5A" strokeWidth="1.6" fill="none">
          <circle cx="49" cy="56" r="7" /><circle cx="71" cy="56" r="7" /><path d="M56 56 L64 56" />
        </g>
      )}
    </g>
  );
}

function GameCustomer({ arch, mood = "happy" }) {
  const uid = useId().replace(/:/g, "");
  const L = ARCH_LOOK[arch] || ARCH_LOOK.student;
  const torso = "M8 150 C10 118 30 102 60 100 C90 102 110 118 112 150 Z";
  const head = (
    <>
      <rect x="51" y="74" width="18" height="30" rx="6" fill={L.shade} />
      <ellipse cx="34" cy="56" rx="4.5" ry="6.5" fill={L.skin} />
      <ellipse cx="86" cy="56" rx="4.5" ry="6.5" fill={L.skin} />
      <ellipse cx="60" cy="52" rx="26" ry="29" fill={L.skin} />
    </>
  );
  let back = null; let body = null; let hair = null; let extra = null;
  if (arch === "student") {
    back = <path d="M26 108 C32 86 88 86 94 108 C80 97 40 97 26 108Z" fill="#55688C" />;
    body = (<>
      <path d={torso} fill="#6B7FA3" />
      <path d="M38 134 L82 134 L79 150 L41 150Z" fill="#5E7193" />
      <path d="M53 104 L51 124 M67 104 L69 124" stroke="#F5F5F5" strokeWidth="2" /><circle cx="51" cy="125" r="1.8" fill="#F5F5F5" /><circle cx="69" cy="125" r="1.8" fill="#F5F5F5" />
    </>);
    hair = <path d="M33 50 C30 26 46 18 60 19 C76 18 92 28 87 52 L83 40 L79 47 L74 34 L68 43 L61 30 L55 43 L48 33 L43 46 L38 38 Z" fill="#3B2A20" />;
    extra = (<>
      <path d="M33 99 C40 114 80 114 87 99" stroke="#222" strokeWidth="5" fill="none" />
      <rect x="26" y="92" width="11" height="15" rx="4" fill="#2A2A2A" /><rect x="83" y="92" width="11" height="15" rx="4" fill="#2A2A2A" />
    </>);
  } else if (arch === "office") {
    body = (<>
      <path d={torso} fill="#2C3E66" />
      <path d="M47 101 L60 128 L73 101Z" fill="#fff" />
      <path d="M57 104 L63 104 L65 128 L60 136 L55 128Z" fill="#B23A3A" />
      <path d="M47 101 L56 126 L43 117Z" fill="#22325A" /><path d="M73 101 L64 126 L77 117Z" fill="#22325A" />
    </>);
    hair = <path d="M33 50 C32 26 48 20 62 21 C80 21 89 32 87 50 C82 38 72 33 60 34 C50 34 42 40 37 50 Z" fill="#1F1F1F" />;
    extra = (<>
      <path d="M45 102 L53 134 M75 102 L67 134" stroke="#D94141" strokeWidth="2.5" />
      <rect x="49" y="132" width="22" height="16" rx="2" fill="#fff" stroke="#9CA3AF" />
      <rect x="52" y="135" width="6" height="8" fill="#93C5FD" /><path d="M61 137 h7 M61 141 h5" stroke="#9CA3AF" strokeWidth="1.4" />
    </>);
  } else if (arch === "grandma") {
    back = <g fill="#CFCFD6">{[[35, 42, 10], [44, 29, 11], [56, 23, 11], [68, 23, 11], [79, 29, 11], [87, 42, 10], [32, 56, 8], [89, 56, 8]].map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}</g>;
    body = (<>
      <path d={torso} fill="#F4B6C2" />
      <path d="M48 101 L60 115 L72 101 L66 99 L60 107 L54 99Z" fill="#fff" />
      <path d="M60 115 L60 150" stroke="#E79FAE" strokeWidth="2" />
      {[123, 135, 146].map((y) => <circle key={y} cx="64" cy={y} r="2.3" fill="#fff" />)}
    </>);
    hair = <g fill="#D8D8DE">{[[46, 31, 7], [55, 27, 7], [65, 27, 7], [74, 31, 7]].map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}</g>;
  } else if (arch === "teen") {
    back = (<>
      <path d="M23 112 C27 103 34 101 39 104 L41 150 L30 150Z" fill="#374151" />
      <path d="M97 112 C93 103 86 101 81 104 L79 150 L90 150Z" fill="#374151" />
    </>);
    body = (<>
      <path d={torso} fill="#23395B" />
      <path d="M48 101 L60 124 L72 101Z" fill="#fff" />
      <path d="M57 104 L63 104 L64 126 L60 132 L56 126Z" fill="#8B1E2D" /><path d="M57 110 L63 113 M56.5 117 L63.5 120" stroke="#E2B33C" strokeWidth="1.2" />
      <circle cx="82" cy="120" r="4" fill="#E2B33C" />
      <path d="M30 112 L40 150 M90 112 L80 150" stroke="#374151" strokeWidth="9" strokeLinecap="round" />
    </>);
    hair = <path d="M32 54 C29 26 46 19 60 19 C76 19 92 27 88 54 C85 44 80 40 76 40 C72 46 64 46 60 41 C56 46 48 46 44 40 C38 41 34 46 32 54Z" fill="#141414" />;
  } else if (arch === "tourist") {
    body = (<>
      <path d={torso} fill="#6B7A45" />
      <path d="M46 100 L54 111 L60 102 L66 111 L74 100Z" fill="#7D8C52" />
      <path d="M60 104 L60 150" stroke="#59663A" strokeWidth="2" />
    </>);
    hair = <path d="M31 58 C27 28 44 19 60 19 C78 19 94 29 89 58 C86 46 80 38 72 36 C66 42 54 42 48 36 C40 39 34 46 31 58Z" fill="#D9B26A" />;
    extra = (<>
      <path d="M36 104 L76 140" stroke="#1F1F1F" strokeWidth="3" />
      <rect x="67" y="127" width="23" height="16" rx="3" fill="#2E2E2E" /><circle cx="78.5" cy="135" r="5" fill="#6B7280" stroke="#111" strokeWidth="1.2" /><rect x="70" y="124" width="6" height="4" rx="1" fill="#2E2E2E" />
      <g fill="#C88B67">{[[44, 64], [47, 67], [41, 67], [76, 64], [73, 67], [79, 67]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r=".9" />)}</g>
    </>);
  } else {
    body = (<>
      <clipPath id={`kg-tee-${uid}`}><path d={torso} /></clipPath>
      <path d={torso} fill="#F2D06B" />
      <g clipPath={`url(#kg-tee-${uid})`} fill="#E07A5F">{[112, 126, 140].map((y) => <rect key={y} x="0" y={y} width="120" height="6" />)}</g>
      <path d="M50 100 Q60 108 70 100" stroke="#C9A93F" strokeWidth="2" fill="none" />
    </>);
    hair = (<>
      <path d="M34 54 C34 46 38 42 42 44 L42 58Z M86 54 C86 46 82 42 78 44 L78 58Z" fill="#1F1712" />
      <path d="M33 44 C33 22 48 16 60 16 C74 16 88 22 88 44 Z" fill="#3E7CB1" />
      <path d="M30 44 C44 37 76 37 92 44 C86 51 36 51 30 44Z" fill="#2F6390" />
      <circle cx="60" cy="17" r="2.5" fill="#2F6390" />
    </>);
  }
  return (
    <g>
      {back}
      {body}
      {head}
      {hair}
      <CustomerFace mood={mood} glasses={arch === "grandma"} />
      {extra}
    </g>
  );
}
function CustomerPortrait({ arch, mood = "happy", size = 64 }) {
  return <svg width={size} height={size * 1.25} viewBox="0 0 120 150" aria-hidden="true"><GameCustomer arch={arch} mood={mood} /></svg>;
}

// ── Store scenes (400×230 viewBox; drawn wider so wide screens never show an edge) ──
const CVS_PRODUCTS = ["#EF4444", "#F59E0B", "#10B981", "#3B82F6", "#A855F7", "#F97316", "#14B8A6", "#EC4899", "#84CC16"];
function GameScene({ store, children, heating = false, steam = true }) {
  const uid = useId().replace(/:/g, "");
  const counterTop = 194;
  if (store === "cafe") {
    return (
      <svg viewBox="0 0 400 230" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`kg-wall-${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A2418" /><stop offset="1" stopColor="#5A3826" /></linearGradient>
          <linearGradient id={`kg-wood-${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A86B3C" /><stop offset="1" stopColor="#7A4A26" /></linearGradient>
        </defs>
        <rect x="-700" y="-80" width="1800" height="400" fill={`url(#kg-wall-${uid})`} />
        {Array.from({ length: 34 }, (_, i) => <rect key={i} x={-700 + i * 54} y="-80" width="2" height="280" fill="#000" opacity=".08" />)}
        <g>
          <rect x="10" y="10" width="112" height="70" rx="6" fill="#F3E9D2" stroke="#C9B48F" strokeWidth="2" />
          <text x="66" y="25" textAnchor="middle" fontSize="11" fontWeight="900" fill="#5A3A26">메뉴판 · MENU</text>
          {[["아메리카노", "4.5"], ["카페라떼", "5.0"], ["유자차", "5.0"], ["케이크", "6.0"]].map(([n, p], i) => (
            <g key={n} fontSize="8.5" fill="#6B4A33"><text x="18" y={39 + i * 11}>{n}</text><text x="114" y={39 + i * 11} textAnchor="end">{p}</text></g>
          ))}
        </g>
        {[150, 210, 270, 330, 390, -40, 450].map((x, i) => (
          <g key={x}>
            <line x1={x} y1="-80" x2={x} y2={i % 2 ? 30 : 40} stroke="#1A1A1A" strokeWidth="1.2" />
            <circle cx={x} cy={i % 2 ? 40 : 50} r="17" fill="#FFB547" className="kg-glow" />
            <path d={`M${x - 5} ${i % 2 ? 34 : 44} q5 -6 10 0 q2 8 -5 12 q-7 -4 -5 -12z`} fill="#FFD98A" stroke="#C98A2B" strokeWidth=".8" />
          </g>
        ))}
        <g transform="translate(-8,112)">
          {[[-30, 22, 24], [-5, 14, 26], [20, 26, 22], [-18, 40, 20], [8, 40, 22]].map(([rot, x, ry], i) => (
            <ellipse key={i} cx={x} cy={40} rx="11" ry={ry} transform={`rotate(${rot} ${x} 60)`} fill={i % 2 ? "#3C9A5D" : "#2F7D4A"} />
          ))}
          <rect x="2" y="56" width="34" height="28" rx="3" fill="#C96F4A" />
        </g>
        {children}
        <rect x="-700" y={counterTop} width="1800" height="60" fill={`url(#kg-wood-${uid})`} />
        <rect x="-700" y={counterTop - 3} width="1800" height="5" fill="#5E3A22" />
        <g transform="translate(296,138)">
          <rect x="-4" y="-8" width="92" height="10" rx="3" fill="#7F8891" />
          <rect x="0" y="0" width="84" height="56" rx="6" fill="#A9B1BA" />
          <rect x="10" y="12" width="64" height="8" rx="2" fill="#5B636B" />
          <rect x="18" y="20" width="8" height="10" fill="#4B5563" /><rect x="58" y="20" width="8" height="10" fill="#4B5563" />
          <rect x="16" y="40" width="12" height="12" rx="2" fill="#F8FAFC" /><rect x="56" y="40" width="12" height="12" rx="2" fill="#F8FAFC" />
          {steam && [0, 0.8, 1.6].map((d, i) => <circle key={i} cx={22 + i * 18} cy="-14" r="6" fill="#fff" className="kg-steam" style={{ animationDelay: `${d}s` }} />)}
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 230" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect x="-700" y="-80" width="1800" height="400" fill="#F1FAF6" />
      <rect x="-700" y="-80" width="1800" height="104" fill="#1FA98F" />
      <rect x="-700" y="20" width="1800" height="6" fill="#F28C28" />
      <text x="12" y="15" fontSize="12" fontWeight="900" fill="#fff">24시 편의점</text>
      <text x="388" y="15" fontSize="9" fontWeight="700" fill="#E6FFF8" textAnchor="end">OPEN 24 HOURS</text>
      {[-260, 0].map((ox) => (
        <g key={ox} transform={`translate(${ox},0)`}>
          <rect x="0" y="36" width="140" height="158" fill="#E3EDF0" />
          {[78, 120, 162].map((y, r) => (
            <g key={y}>
              {Array.from({ length: 9 }, (_, i) => <rect key={i} x={6 + i * 15} y={y - 22 + ((i + r) % 3) * 2} width="12" height={20 - ((i + r) % 3) * 2} rx="2" fill={CVS_PRODUCTS[(i + r * 4) % CVS_PRODUCTS.length]} />)}
              <rect x="0" y={y} width="140" height="4" fill="#9AA5AE" />
            </g>
          ))}
        </g>
      ))}
      {[268, 528].map((ox) => (
        <g key={ox} transform={`translate(${ox},0)`}>
          <rect x="0" y="30" width="132" height="166" rx="4" fill="#CBE7F0" stroke="#8FC1D1" strokeWidth="2" />
          <rect x="4" y="34" width="124" height="5" fill="#FFFFFF" opacity=".9" />
          {[0, 1, 2].map((d) => (
            <g key={d}>
              <rect x={6 + d * 41} y="42" width="38" height="150" fill="#E8F6FB" stroke="#9CCBDB" />
              {[62, 100, 138, 176].map((y, r) => Array.from({ length: 4 }, (_, i) => <rect key={`${r}-${i}`} x={9 + d * 41 + i * 8.5} y={y - 16} width="7" height="16" rx="2" fill={CVS_PRODUCTS[(i + r + d * 2) % CVS_PRODUCTS.length]} opacity=".9" />))}
            </g>
          ))}
          <path d="M10 44 L40 190" stroke="#fff" strokeWidth="6" opacity=".35" />
        </g>
      ))}
      {children}
      <rect x="-700" y={counterTop} width="1800" height="60" fill="#DDE3E8" />
      <rect x="-700" y={counterTop - 3} width="1800" height="4" fill="#F28C28" />
      <g transform="translate(168,160)">
        <rect x="0" y="0" width="62" height="34" rx="3" fill="#E5E7EB" stroke="#9CA3AF" />
        <rect x="5" y="5" width="38" height="24" rx="2" fill={heating ? "#F59E0B" : "#374151"} />
        {heating && <rect x="5" y="5" width="38" height="24" rx="2" fill="#FDE68A" className="kg-glow" />}
        <rect x="47" y="6" width="11" height="6" rx="1" fill="#111827" /><text x="52.5" y="11" fontSize="4.5" fill="#34D399" textAnchor="middle">{heating ? "0:30" : "--:--"}</text>
        <circle cx="52.5" cy="22" r="3" fill="#9CA3AF" />
      </g>
      <g transform="translate(330,160)">
        <rect x="0" y="12" width="56" height="22" rx="3" fill="#374151" />
        <path d="M8 12 L14 -6 L46 -6 L50 12Z" fill="#1F2937" />
        <rect x="16" y="-3" width="28" height="12" rx="1.5" fill="#34D399" className="kg-glow" />
        <rect x="16" y="-3" width="28" height="12" rx="1.5" fill="#6EE7B7" opacity=".7" />
      </g>
    </svg>
  );
}
