
// ================= SHOP GAME DATA: 카페 & 편의점 알바 =================
// Items, customers, order sentences and clerk responses for the Shop tab.
// Everything a customer says is generated from the pieces below, so every sentence follows
// the same counter, particle and speech-level rules the lessons teach.

const GAME_STORES = {
  cafe: { ko: "홍대 감성 카페", en: "Hongdae Indie Café" },
  cvs: { ko: "서울 24시 편의점", en: "24-Hour Seoul Convenience Store" },
};

// counter: what you count it with. temp: needs 아이스/따뜻한. heat: can go in the microwave. spicy: 🌶
const GAME_ITEMS = [
  { id: "americano", ko: "아메리카노", en: "Americano", enPl: "Americanos", cat: "drink", counter: "잔", price: 4500, temp: true, stores: ["cafe"] },
  { id: "latte", ko: "카페라떼", casual: "라떼", en: "café latte", enPl: "café lattes", cat: "drink", counter: "잔", price: 5000, temp: true, stores: ["cafe"] },
  { id: "greentea", ko: "녹차", en: "green tea", enPl: "green teas", cat: "drink", counter: "잔", price: 4500, temp: true, stores: ["cafe"] },
  { id: "yuja", ko: "유자차", en: "yuja (citron) tea", enPl: "yuja teas", cat: "drink", counter: "잔", price: 5000, temp: true, stores: ["cafe"] },
  { id: "bananamilk", ko: "바나나 우유", en: "banana milk", enPl: "banana milks", cat: "drink", counter: "개", price: 1700, stores: ["cvs"] },
  { id: "milk", ko: "우유", en: "carton of milk", enPl: "cartons of milk", cat: "drink", counter: "개", price: 1500, stores: ["cvs"] },
  { id: "water", ko: "생수", en: "bottle of water", enPl: "bottles of water", cat: "drink", counter: "병", price: 1000, stores: ["cafe", "cvs"] },
  { id: "cola", ko: "콜라", en: "cola", enPl: "colas", cat: "drink", counter: "병", price: 2000, stores: ["cvs"] },
  { id: "samgak", ko: "삼각김밥", en: "triangle kimbap", enPl: "triangle kimbaps", cat: "food", counter: "개", price: 1500, heat: true, stores: ["cvs"] },
  { id: "kimbap", ko: "김밥", en: "kimbap roll", enPl: "kimbap rolls", cat: "food", counter: "줄", price: 3500, heat: true, stores: ["cvs"] },
  { id: "dosirak", ko: "도시락", en: "lunch box", enPl: "lunch boxes", cat: "food", counter: "개", price: 5000, heat: true, stores: ["cvs"] },
  { id: "ramen", ko: "컵라면", en: "cup ramen", enPl: "cup ramens", cat: "food", counter: "개", price: 1500, spicy: true, stores: ["cvs"] },
  { id: "sandwich", ko: "샌드위치", en: "sandwich", enPl: "sandwiches", cat: "food", counter: "개", price: 3500, stores: ["cafe", "cvs"] },
  { id: "croissant", ko: "크루아상", en: "croissant", enPl: "croissants", cat: "food", counter: "개", price: 3500, stores: ["cafe"] },
  { id: "cake", ko: "케이크", en: "slice of cake", enPl: "slices of cake", cat: "food", counter: "조각", price: 6000, stores: ["cafe"] },
  { id: "cookie", ko: "쿠키", en: "cookie", enPl: "cookies", cat: "food", counter: "개", price: 2500, stores: ["cafe"] },
];
const GAME_ITEM = Object.fromEntries(GAME_ITEMS.map((i) => [i.id, i]));

// Checkout & services — toggles, not things you count.
const GAME_SERVICES = [
  { id: "bag", ko: "봉투", en: "Bag", stores: ["cvs"] },
  { id: "receipt", ko: "영수증", en: "Receipt", stores: ["cafe", "cvs"] },
  { id: "straw", ko: "빨대", en: "Straw", stores: ["cafe"] },
  { id: "heat", ko: "전자레인지", en: "Microwave", stores: ["cvs"] },
];

const COUNTER_NOTES = {
  잔: "잔 counts cups and glasses",
  병: "병 counts bottles",
  개: "개 is the general counter for things",
  줄: "줄 (“line”) counts kimbap rolls",
  조각: "조각 (“piece”) counts slices",
};

// Customers. reg = how the customer talks; clerk = the speech level YOU should answer in.
const GAME_ARCHES = {
  student: { ko: "대학생", en: "Tired college student", reg: "polite", clerk: "polite", patience: 1.0, rate: 1, badge: "Peer · Polite" },
  office: { ko: "직장인", en: "Hurried office worker", reg: "formal", clerk: "formal", patience: 0.7, rate: 1.08, badge: "Customer · Formal" },
  grandma: { ko: "할머니", en: "Neighborhood grandmother", reg: "elder", clerk: "elder", patience: 1.6, rate: 0.9, badge: "Elder · Honorific" },
  teen: { ko: "고등학생", en: "High-school student", reg: "polite", clerk: "polite", patience: 1.0, rate: 1, badge: "Customer · Polite" },
  tourist: { ko: "유학생", en: "Exchange student", reg: "polite", clerk: "polite", patience: 1.35, rate: 0.8, badge: "Peer · Polite" },
  friend: { ko: "단골 친구", en: "Your regular (a close friend)", reg: "casual", clerk: "casual", patience: 1.4, rate: 1, badge: "Friend · Casual", bonus: true },
};

const NATIVE_COUNTER = ["", "한", "두", "세"];
const NATIVE_BARE = ["", "하나", "둘", "셋"];
const EN_NUM = ["", "one", "two", "three"];
const SINO_D = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
const NATIVE_MOD = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"];

function sino4(n) {
  let s = "";
  [[1000, "천"], [100, "백"], [10, "십"]].forEach(([v, u]) => {
    const d = Math.floor(n / v) % 10;
    if (d) s += (d === 1 ? "" : SINO_D[d]) + u;
  });
  return s + SINO_D[n % 10];
}
// Sino-Korean reading, spaced only at the 만 block: 13500 → "만 삼천오백"
function sinoNumber(n) {
  if (!n) return "영";
  const man = Math.floor(n / 10000);
  const rest = n % 10000;
  const parts = [];
  if (man) parts.push((man === 1 ? "" : sino4(man)) + "만");
  if (rest) parts.push(sino4(rest));
  return parts.join(" ");
}
const wonFmt = (n) => `₩${Number(n).toLocaleString("en-US")}`;
const capFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const withArticle = (s) => (/^[aeiou]/i.test(s) ? `an ${s}` : `a ${s}`);
function enList(parts) {
  if (parts.length <= 1) return parts[0] || "";
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

// ── What the customer says, by the customer's own speech style ──
const ORDER_END = { polite: "주세요.", formal: "부탁합니다.", elder: "주세요.", casual: "줘!" };
const EXTRA_LINES = {
  here: {
    polite: ["먹고 갈게요.", "For here (I’ll eat here)."],
    formal: ["여기서 먹고 가겠습니다.", "I’ll eat here."],
    elder: ["여기서 먹고 갈게요.", "I’ll have it here."],
    casual: ["먹고 갈게.", "I’ll eat here."],
  },
  togo: {
    polite: [["포장해 주세요.", "To go, please."], ["가져갈게요.", "I’ll take it to go."]],
    formal: [["포장 부탁합니다.", "To go, please."]],
    elder: [["싸 주세요.", "Wrap it up to go, please."]],
    casual: [["포장해 줘.", "Make it to go."]],
  },
  heat: {
    polite: ["데워 주세요.", "Please heat it up."],
    formal: ["데워 주십시오.", "Please heat it up."],
    elder: ["좀 데워 주세요.", "Heat it up a little, please."],
    casual: ["데워 줘.", "Heat it up for me."],
  },
  strawOn: {
    polite: ["빨대도 주세요.", "A straw too, please."],
    formal: ["빨대도 부탁합니다.", "A straw too, please."],
    elder: ["빨대 하나 주세요.", "A straw, please."],
    casual: ["빨대도 줘.", "A straw too."],
  },
  bagOn: {
    polite: ["봉투도 주세요.", "A bag too, please."],
    formal: ["봉투도 부탁합니다.", "A bag too, please."],
    elder: ["봉투 하나 주세요.", "A bag, please."],
    casual: ["봉투도 줘.", "A bag too."],
  },
  bagOff: {
    polite: ["봉투는 괜찮아요.", "No bag, thanks."],
    formal: ["봉투는 필요 없습니다.", "I don’t need a bag."],
    elder: ["봉투는 괜찮아요.", "No bag, thanks."],
    casual: ["봉투는 됐어.", "No bag."],
  },
  receiptOn: {
    polite: ["영수증도 주세요.", "The receipt too, please."],
    formal: ["영수증 부탁합니다.", "The receipt, please."],
    elder: ["영수증도 주세요.", "The receipt too, please."],
    casual: ["영수증도 줘.", "Give me the receipt too."],
  },
  receiptOff: {
    polite: ["영수증은 버려 주세요.", "Please throw the receipt away."],
    formal: ["영수증은 필요 없습니다.", "I don’t need the receipt."],
    elder: ["영수증은 버려 주세요.", "Please throw the receipt away."],
    casual: ["영수증은 버려 줘.", "Toss the receipt."],
  },
  price: { polite: ["전부 얼마예요?", "How much is it altogether?"] },
  spicy: { polite: ["이거 매워요?", "Is this spicy?"] },
};
const EXTRA_NOTES = {
  here: "먹고 갈게요 = “I’ll eat and go” → for here (매장).",
  togo: "포장 = takeout packaging. 포장해 주세요 / 가져갈게요 / 싸 주세요 (싸다 = to wrap) all mean to go.",
  heat: "데워 주세요 = please heat it. 데우다 (to heat) → 데워 + 주세요 (do it for me).",
  strawOn: "빨대 = straw. -도 = “too / also.”",
  bagOn: "봉투 = bag. -도 = “too / also.”",
  bagOff: "봉투는 괜찮아요 / 필요 없습니다 = no bag. Here 괜찮아요 means “no thanks.”",
  receiptOn: "영수증 = receipt.",
  receiptOff: "영수증은 버려 주세요 = please throw the receipt away (버리다 = throw away). No receipt.",
};

// ── Order recipes ──
function gameRng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function makeGameOrder(archId, store, mode, rand = Math.random) {
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const chance = (p) => rand() < p;
  const qty = (max) => 1 + Math.floor(rand() * max);
  const rush = mode === "rush";
  const o = { lines: [], temp: null, dining: null, heat: false, bag: null, receipt: null, straw: false, question: null, aa: false, address: false };
  const add = (id, q) => { if (!o.lines.some((l) => l.id === id)) o.lines.push({ id, qty: q }); };

  if (archId === "student") {
    if (store === "cafe") {
      const d = chance(0.75) ? "americano" : "latte";
      o.temp = chance(0.8) ? "ice" : "hot";
      add(d, rush ? qty(2) : 1);
      if (chance(0.5)) add(pick(["cookie", "croissant", "sandwich"]), 1);
      o.dining = chance(0.5) ? "here" : "togo";
      o.straw = o.temp === "ice" && chance(0.3);
      if (chance(0.15)) o.receipt = "off";
      o.aa = d === "americano" && o.temp === "ice" && chance(0.4);
    } else {
      const f = pick(["samgak", "kimbap", "dosirak", "ramen"]);
      add(f, f === "samgak" ? qty(rush ? 3 : 2) : 1);
      if (chance(0.6)) add(pick(["cola", "water"]), 1);
      o.heat = !!GAME_ITEM[f].heat && chance(0.5);
      if (chance(0.3)) o.bag = "on";
    }
  } else if (archId === "office") {
    if (store === "cafe") {
      o.temp = chance(0.7) ? "ice" : "hot";
      add("americano", qty(rush ? 3 : 2));
      if (chance(0.25)) add("sandwich", 1);
      o.dining = chance(0.8) ? "togo" : "here";
      const r = rand();
      o.receipt = r < 0.5 ? "off" : r < 0.65 ? "on" : null;
    } else {
      const f = pick(["dosirak", "sandwich", "samgak"]);
      add(f, 1);
      if (chance(0.5)) add("water", 1);
      o.heat = !!GAME_ITEM[f].heat && chance(0.6);
      if (chance(0.5)) o.bag = "off";
      if (chance(0.4)) o.receipt = "off";
    }
  } else if (archId === "grandma") {
    o.address = chance(0.5);
    if (store === "cafe") {
      o.temp = "hot";
      add(pick(["greentea", "yuja"]), rush ? qty(2) : 1);
      if (chance(0.35)) add("cake", 1);
      o.dining = chance(0.7) ? "here" : "togo";
    } else {
      add(pick(["milk", "bananamilk"]), qty(2));
      if (chance(0.5)) add("kimbap", 1);
      if (chance(0.6)) o.bag = "on";
    }
  } else if (archId === "teen") {
    if (store === "cvs") {
      add("bananamilk", rush ? qty(2) : 1);
      const f = pick(["ramen", "samgak"]);
      add(f, 1);
      o.heat = f === "samgak" && chance(0.65);
    } else {
      o.temp = "ice";
      add("greentea", 1);
      add(pick(["cake", "cookie"]), 1);
      o.dining = chance(0.5) ? "here" : "togo";
    }
  } else if (archId === "tourist") {
    if (store === "cafe") {
      o.temp = chance(0.5) ? "ice" : "hot";
      add(pick(["latte", "americano"]), 1);
      if (chance(0.6)) add("cake", 1);
      o.dining = chance(0.5) ? "here" : "togo";
      o.question = "price";
    } else {
      const f = pick(["ramen", "kimbap"]);
      add(f, 1);
      add("water", 1);
      o.question = chance(0.65) ? "spicy" : "price";
      o.spicyItem = f;
    }
  } else if (archId === "friend") {
    if (store === "cafe") {
      o.temp = "ice";
      add("latte", 1);
      add("cookie", 1);
      o.dining = chance(0.5) ? "here" : "togo";
      o.straw = chance(0.3);
    } else if (chance(0.5)) {
      add("ramen", 1);
      add("cola", 1);
    } else {
      add("samgak", qty(2));
      add("cola", 1);
      o.heat = chance(0.5);
    }
  }
  if (rush && !GAME_ARCHES[archId].bonus && o.lines.length < 3 && chance(0.35)) {
    const extra = GAME_ITEMS.filter((i) => i.stores.includes(store) && i.cat === "food" && !o.lines.some((l) => l.id === i.id));
    if (extra.length) add(pick(extra).id, 1);
  }
  return finishGameOrder(o, archId, store, rand);
}

// Turns a recipe into what the customer says, what the tray must hold, and the clerk’s answer options.
function finishGameOrder(o, archId, store, rand) {
  const arch = GAME_ARCHES[archId];
  const reg = arch.reg;
  const segs = [];
  const itemSegs = o.lines.map(({ id, qty }) => {
    const it = GAME_ITEM[id];
    const tempKo = it.temp ? (o.temp === "ice" ? "아이스 " : "따뜻한 ") : "";
    const tempEn = it.temp ? (o.temp === "ice" ? "iced " : "hot ") : "";
    let ko;
    let note = `${COUNTER_NOTES[it.counter]}. `;
    if (o.aa && id === "americano") {
      ko = `아아 ${NATIVE_COUNTER[qty]} ${it.counter}`;
      note = "아아 is café slang for 아이스 아메리카노 (뜨아 = 뜨거운 아메리카노). " + note;
    } else if (reg === "casual") {
      ko = `${tempKo}${it.casual || it.ko} ${NATIVE_BARE[qty]}`;
      note = `Between friends, a bare number is enough: ${NATIVE_BARE[qty]} = ${qty}. ` + (it.casual ? `${it.casual} = ${it.ko}. ` : "");
    } else {
      ko = `${tempKo}${it.ko} ${NATIVE_COUNTER[qty]} ${it.counter}`;
    }
    if (it.temp) note += o.temp === "ice" ? "아이스 = iced. " : "따뜻한 = hot (warm). ";
    if (reg !== "casual") note += `${NATIVE_BARE[qty]} → ${NATIVE_COUNTER[qty]} before a counter.`;
    const en = qty === 1 ? withArticle(`${tempEn}${it.en}`) : `${EN_NUM[qty]} ${tempEn}${it.enPl}`;
    return { key: `item:${id}`, ko, en, note: note.trim() };
  });
  // Join items: 하고 for polite/formal speech, 랑/이랑 between friends.
  let itemsKo = "";
  itemSegs.forEach((s, i) => {
    if (i === 0) { itemsKo = s.ko; return; }
    const prev = itemSegs[i - 1].ko;
    itemsKo += reg === "casual" ? `${hasBatchim(prev) ? "이랑" : "랑"} ${s.ko}` : `하고 ${s.ko}`;
  });
  const prefix = o.address && reg === "elder" ? "학생, " : "";
  const itemsLine = {
    key: "items",
    ko: `${prefix}${itemsKo} ${ORDER_END[reg]}`,
    en: reg === "casual" ? `${capFirst(enList(itemSegs.map((s) => s.en)))}!` : `${prefix ? "Young man/lady, " : ""}${enList(itemSegs.map((s) => s.en))}, please.`,
    note: reg === "casual" ? "-(이)랑 = “and” between friends; 줘 = casual “give me.”" : reg === "formal" ? "-하고 = “and”; 부탁합니다 = formal “please.”" : "-하고 = “and” between nouns; 주세요 = please give me.",
  };
  if (prefix) itemsLine.note += " Older people often call a young clerk 학생.";
  segs.push(itemsLine, ...itemSegs);
  const extra = (key, kind) => {
    const src = EXTRA_LINES[kind][reg] || EXTRA_LINES[kind].polite;
    const [ko, en] = Array.isArray(src[0]) ? src[Math.floor(rand() * src.length)] : src;
    segs.push({ key, ko, en, note: EXTRA_NOTES[kind] || "" });
  };
  if (o.dining) extra("dining", o.dining);
  if (o.heat) extra("heat", "heat");
  if (o.straw) extra("straw", "strawOn");
  if (o.bag) extra("bag", o.bag === "on" ? "bagOn" : "bagOff");
  if (o.receipt) extra("receipt", o.receipt === "on" ? "receiptOn" : "receiptOff");
  if (o.question) {
    const [ko, en] = EXTRA_LINES[o.question].polite;
    segs.push({ key: "question", ko, en, note: "" });
  }
  const spoken = segs.filter((s) => !s.key.startsWith("item:"));
  const total = o.lines.reduce((sum, l) => sum + GAME_ITEM[l.id].price * l.qty, 0);
  const order = {
    arch: archId, store, reg, clerk: arch.clerk, bonus: !!arch.bonus,
    lines: o.lines, temp: o.temp, dining: o.dining, heat: o.heat,
    bag: o.bag === "on", receipt: o.receipt === "on", straw: o.straw,
    bagSaid: o.bag, receiptSaid: o.receipt, question: o.question, spicyItem: o.spicyItem || null,
    segs, total,
    ko: spoken.map((s) => s.ko).join(" "),
    en: spoken.map((s) => s.en).map(capFirst).join(" "),
  };
  order.situation = order.question || (order.heat ? "heat" : store === "cafe" && order.dining === "here" ? "eatin" : "bye");
  order.responses = gameResponses(order, rand);
  return order;
}

// ── What the clerk can say back. One right answer + three common mistakes, each with a why. ──
const GAME_RESPONSES = {
  bye: {
    formal: { ok: ["감사합니다. 안녕히 가십시오.", "Thank you. Goodbye. (formal)"], bad: [
      ["고마워. 잘 가!", "반말 — far too casual for a customer."],
      ["감사합니다. 안녕히 계십시오.", "계시다 = to stay. The customer is LEAVING, so it’s 안녕히 가십시오."],
      ["감사하세요. 안녕히 가십시오.", "감사하세요 puts the honorific -시- on your own thanks. You thank: 감사합니다."]] },
    elder: { ok: ["감사합니다, 할머니. 안녕히 가세요.", "Thank you, ma’am. Goodbye."], bad: [
      ["할머니, 잘 가.", "반말 to an elder customer is rude."],
      ["감사합니다, 할머니. 안녕히 계세요.", "계세요 is said to someone STAYING. She’s leaving → 안녕히 가세요."],
      ["고마워요, 할머니. 또 와.", "Mixed levels: 고마워요 is polite but 또 와 is 반말. Say 또 오세요."]] },
    polite: { ok: ["감사합니다. 안녕히 가세요!", "Thank you. Goodbye!"], bad: [
      ["고마워. 잘 가!", "반말 with a stranger is rude. Clerks say 감사합니다."],
      ["감사합니다. 안녕히 계세요!", "계세요 = to someone staying. The customer is leaving → 가세요."],
      ["감사합니다. 안녕히 가셨어요!", "가셨어요 is past tense (“you went”). They haven’t left yet → 가세요."]] },
    casual: { ok: ["고마워! 잘 가!", "Thanks! Bye!"], bad: [
      ["감사합니다. 안녕히 가십시오.", "Far too stiff for a close friend — it sounds cold, or like a joke."],
      ["고마워! 잘 있어!", "잘 있어 = bye to someone STAYING. Your friend is leaving → 잘 가."],
      ["고마워요! 잘 가세요!", "Polite 해요체 puts distance between you and a close friend. Stay in 반말."]] },
  },
  eatin: {
    formal: { ok: ["네, 나왔습니다. 맛있게 드십시오.", "Here you are. Enjoy your meal. (formal)"], bad: [
      ["나왔어. 맛있게 먹어!", "반말 — too casual for a customer."],
      ["네, 나오셨습니다. 맛있게 드십시오.", "나오셨습니다 honors the FOOD. -시- is for people, never for things — a classic clerk mistake."],
      ["네, 나왔습니다. 맛있게 먹으십시오.", "For eating, use the honorific verb 드시다: 드십시오 / 드세요."]] },
    elder: { ok: ["할머니, 나왔습니다. 맛있게 드세요.", "Here you are, ma’am. Enjoy."], bad: [
      ["할머니, 나왔어. 맛있게 먹어.", "반말 to an elder is rude."],
      ["할머니, 나왔어요. 맛있게 먹어요.", "먹다 doesn’t honor her. Eating → 드시다: 맛있게 드세요."],
      ["할머니, 차 나오셨습니다.", "-시- honors people, not the tea: 나왔습니다."]] },
    polite: { ok: ["나왔어요. 맛있게 드세요!", "Here you are. Enjoy!"], bad: [
      ["나왔어. 맛있게 먹어!", "반말 with a stranger."],
      ["나오셨어요. 맛있게 드세요!", "Don’t honor the order itself: 나왔어요."],
      ["나왔어요. 맛있게 드셨어요!", "드셨어요 is past — they haven’t eaten yet: 드세요."]] },
    casual: { ok: ["나왔어! 맛있게 먹어!", "Here you go! Enjoy!"], bad: [
      ["네, 나왔습니다. 맛있게 드십시오.", "Far too stiff for a close friend."],
      ["나왔어! 맛있게 먹었어!", "먹었어 is past. To say “enjoy,” use 먹어."],
      ["나왔어! 맛있게 드세요!", "드세요 is honorific and polite — mismatched with 반말 to a friend."]] },
  },
  heat: {
    formal: { ok: ["네, 데워 드리겠습니다.", "Certainly, I’ll heat it for you. (formal)"], bad: [
      ["응, 데워 줄게.", "반말 to a customer."],
      ["네, 데워 주겠습니다.", "Doing something FOR a customer uses humble 드리다: 데워 드리겠습니다."],
      ["네, 데워 주십시오.", "주십시오 asks the CUSTOMER to heat it."]] },
    elder: { ok: ["네, 할머니. 데워 드릴게요.", "Yes, ma’am. I’ll heat it for you."], bad: [
      ["응, 데워 줄게.", "반말 to an elder."],
      ["네, 데워 주세요.", "데워 주세요 asks HER to heat it."],
      ["네, 데워 주실게요.", "Never put -시- on your own action. Humble form: 데워 드릴게요."]] },
    polite: { ok: ["네, 데워 드릴게요.", "Sure, I’ll heat it for you."], bad: [
      ["응, 데워 줄게.", "반말 with a stranger."],
      ["네, 데워 주세요.", "데워 주세요 asks the CUSTOMER to heat it."],
      ["네, 데워 드렸어요.", "드렸어요 is past — you haven’t heated it yet: 드릴게요."]] },
    casual: { ok: ["응, 데워 줄게!", "Sure, I’ll heat it up!"], bad: [
      ["네, 데워 드리겠습니다.", "Far too stiff for a friend."],
      ["응, 데워 줘!", "데워 줘 asks your FRIEND to heat it."],
      ["응, 데워 드릴게!", "드리다 is the humble verb for customers and elders — odd in 반말 to a friend: 줄게."]] },
  },
};

function gameResponses(order, rand) {
  let ok;
  let bad;
  if (order.situation === "price") {
    const t = order.total;
    const right = sinoNumber(t);
    ok = [`${right} 원이에요.`, `It’s ${wonFmt(t)}.`];
    const cands = [];
    cands.push([`${sinoNumber(t * 10)} 원이에요.`, `That’s ${wonFmt(t * 10)} — ten times too much. 천 = 1,000; 만 = 10,000.`]);
    const th = Math.floor(t / 1000) % 10;
    if (t < 10000 && th) cands.push([`${NATIVE_MOD[th]}천${sino4(t % 1000)} 원이에요.`, `Money uses Sino-Korean numbers: ${SINO_D[th] === "일" ? "" : SINO_D[th]}천, not ${NATIVE_MOD[th]}천.`]);
    cands.push([`${sinoNumber(t + 1000)} 원이에요.`, `That’s ${wonFmt(t + 1000)}. Add up the prices again: the total is ${wonFmt(t)}.`]);
    if (t > 1000) cands.push([`${sinoNumber(t - 500)} 원이에요.`, `That’s ${wonFmt(t - 500)}. The total is ${wonFmt(t)}.`]);
    if (t % 1000 === 500 && t > 1000) cands.push([`${sinoNumber(t - 500)}오십 원이에요.`, `오십 = 50, not 500 (오백).`]);
    bad = cands.filter((c, i, a) => c[0] !== ok[0] && a.findIndex((x) => x[0] === c[0]) === i).slice(0, 3);
  } else if (order.situation === "spicy") {
    const it = GAME_ITEM[order.spicyItem];
    if (it.spicy) {
      ok = ["네, 좀 매워요.", "Yes, it’s a little spicy."];
      bad = [["아니요, 안 매워요.", `This ${it.ko} IS spicy — look for the 🌶 on its card.`],
        ["네, 좀 맵어요.", "ㅂ irregular: 맵 + 어요 → 매워요."],
        ["네, 좀 매워해요.", "매워하다 describes how a PERSON reacts to spice. For the food itself: 매워요."]];
    } else {
      ok = ["아니요, 안 매워요.", "No, it’s not spicy."];
      bad = [["아니요, 못 매워요.", "못 never goes with adjectives — a state can’t be “unable.” Use 안: 안 매워요."],
        ["네, 좀 매워요.", `This ${it.ko} isn’t spicy — no 🌶 on its card.`],
        ["아니요, 안 맵어요.", "ㅂ irregular: 매워요, never 맵어요."]];
    }
  } else {
    const set = GAME_RESPONSES[order.situation][order.clerk];
    ok = set.ok;
    bad = set.bad;
  }
  const opts = [{ ko: ok[0], en: ok[1], correct: true }, ...bad.map(([ko, why]) => ({ ko, why, correct: false }))];
  for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  return opts;
}

// ── Scoring the tray ──
function scoreGameTray(order, tray) {
  const issues = [];
  const seg = (key) => order.segs.find((s) => s.key === key) || order.segs[0];
  order.lines.forEach(({ id, qty }) => {
    const it = GAME_ITEM[id];
    const got = tray.items[id] || 0;
    const s = seg(`item:${id}`);
    if (!got) issues.push({ seg: s, note: `You didn’t serve the ${it.en}. “${s.ko}” = ${s.en}.` });
    else if (got !== qty) issues.push({ seg: s, note: `${order.reg === "casual" ? NATIVE_BARE[qty] : `${NATIVE_COUNTER[qty]} ${it.counter}`} = ${qty} — you served ${got}. ${s.note}` });
  });
  Object.entries(tray.items).forEach(([id, n]) => {
    if (n > 0 && !order.lines.some((l) => l.id === id)) issues.push({ seg: seg("items"), note: `${GAME_ITEM[id].ko} (${GAME_ITEM[id].en}) wasn’t in the order.` });
  });
  if (order.temp && order.lines.some((l) => GAME_ITEM[l.id].temp) && tray.temp !== order.temp) {
    const drink = order.lines.find((l) => GAME_ITEM[l.id].temp);
    issues.push({ seg: seg(`item:${drink.id}`), note: tray.temp ? (order.temp === "ice" ? "They said 아이스 (or 아아) — iced, not hot." : "They said 따뜻한 — hot (warm), not iced.") : `Pick a temperature — they said ${order.temp === "ice" ? "아이스 (iced)" : "따뜻한 (hot)"}.` });
  }
  if (order.store === "cafe" && order.dining && tray.dining !== order.dining) {
    issues.push({ seg: seg("dining"), note: tray.dining ? (order.dining === "here" ? "먹고 갈게요 = they’ll eat here → 매장, not 포장." : `${seg("dining").ko} = to go → 포장, not 매장.`) : `Choose 매장 or 포장 — they said “${seg("dining").ko}”.` });
  }
  if (!!tray.heat !== !!order.heat) {
    issues.push(order.heat ? { seg: seg("heat"), note: "데워 주세요 = please heat it — use the microwave (데우기)." } : { seg: seg("items"), note: "Nobody asked you to heat anything (no 데워 주세요)." });
  }
  [["bag", "봉투 (bag)"], ["receipt", "영수증 (receipt)"], ["straw", "빨대 (straw)"]].forEach(([k, label]) => {
    if (!!tray[k] === !!order[k]) return;
    const said = order[`${k}Said`];
    if (order[k]) issues.push({ seg: seg(k), note: `They asked for a ${label.split(" (")[1].replace(")", "")}: “${seg(k).ko}”` });
    else if (said === "off") issues.push({ seg: seg(k), note: `“${seg(k).ko}” = they DON’T want a ${label.split(" (")[1].replace(")", "")}.` });
    else issues.push({ seg: seg("items"), note: `They didn’t ask for a ${label}.` });
  });
  return issues;
}

const emptyGameTray = () => ({ items: {}, temp: null, dining: null, heat: false, bag: false, receipt: false, straw: false });
const trayTotal = (tray) => Object.entries(tray.items).reduce((s, [id, n]) => s + (GAME_ITEM[id]?.price || 0) * n, 0);
const gameComboMult = (c) => (c >= 7 ? 5 : c >= 4 ? 3 : c >= 2 ? 2 : 1);
const GAME_MODES = {
  rookie: { ko: "루키 근무", en: "Rookie Shift", seconds: 90, patience: 38, earn: 1 },
  rush: { ko: "러시 아워", en: "Rush Hour", seconds: 60, patience: 22, earn: 1.5 },
};
function pickGameArch(store, last, friendCount, served, rand = Math.random) {
  if (served >= 2 && friendCount < 2 && last !== "friend" && rand() < 0.15) return "friend";
  const weights = store === "cafe"
    ? { student: 3, office: 3, grandma: 2, teen: 1, tourist: 2 }
    : { student: 3, office: 2, grandma: 2, teen: 3, tourist: 2 };
  const pool = Object.entries(weights).filter(([k]) => k !== last);
  let r = rand() * pool.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of pool) { r -= w; if (r <= 0) return k; }
  return pool[0][0];
}
// ================= END SHOP GAME DATA =================
