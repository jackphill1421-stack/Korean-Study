import React, { useState, useEffect, useRef, useMemo, useCallback, createContext, useContext, useId } from "react";
import {
  GraduationCap, Languages, Layers, Settings, Flame, Zap, Volume2, Volume1, Eye, EyeOff, Eraser,
  Undo2, Check, X, ChevronRight, Lock, Star, Download, Upload, Copy, RotateCcw, Database, Plus,
  Trash2, Sparkles, Info, Trophy, BookOpen, Search, MessageCircle, Dumbbell, FileJson,
  AlertTriangle, Play, Shuffle, Compass, Lightbulb, ChevronLeft, Puzzle, ArrowLeftRight, Store, Receipt, VolumeX, Minus, Timer, Microwave, ShoppingBag, Ear, Coffee,
} from "lucide-react";

// ================= CURRICULUM DATA (ADD NEW UNITS HERE) =================
//
// The complete 12-unit Beginner → Low-Conversational (TOPIK I, levels 1–2) syllabus.
// Two ways to add more units (13+, review packs, specialty topics):
//   (a) paste unit objects at the end of CURRICULUM_DATA below, or
//   (b) in the running app: Settings → Curriculum units → Paste / Import Curriculum Unit JSON.
// Unit JSON pasted into the app and objects pasted here use exactly the same format.
// IDs must be unique and must never change once studied (progress is saved by ID).
// Don’t reuse the version-1 lesson IDs u1-l1 … u3-l3 (old saves map them to Units 1–3).
//
// Unit:     { id, number, title, description, open?, badge?, glossary?: [{ ko, en, root?, homograph? }], lessons: [Lesson | Concept | Dialogue, ...] }
//           open: true = all lessons unlocked and the unit doesn’t gate later units. badge = a label shown on the skill tree.
//           homograph: true adds this meaning to a word already in the dictionary (e.g. 이 = “two” and “this”).
//           glossary = words that appear in questions/dialogues and should show in the tap-dictionary
//           but should NOT become flashcards.
// Lesson:   { id, title, subtitle,
//             grammarNote: { title, points: [...], examples: [{ ko, en }], tables?: [{ title, headers, rows }], pitfalls?: [...] },
//             vocab: [{ ko, en, root?, ex? }],           // become SRS cards when the lesson is completed
//             questions: [Question, ...] }
// Question: { type: "build",  prompt, answer: ["word", ...], distractors: [...], alternatives?: [[...]], explanation }
//           { type: "listen", audio, prompt?, choices: [...], answer, explanation }
//           { type: "fill",   before, after, choices: [...], answer, translation?, full?, explanation }
// Concept:  { id, type: "concept", title, subtitle, cards: [{ title, body: [...], widget?, takeaway? }], questions: [...] }
//           widget names: hangul-timeline, mouth-shapes, vowel-builder, syllable-builder, sov-toggle, particle-tags, lego-stack,
//           speech-compass, level-ladder, honorific-axis, vocab-layers, root-explorer, loanwords, sound-triads, pro-drop, no-list
//           { type: "choice", prompt, visual?, choices: [...], answer, audio?, explanation }   ← plain multiple choice (works in any lesson)
// Dialogue: { id, type: "dialogue", title, subtitle, scenario, npc: { name, role },
//             lines: [ { speaker: "npc", ko, en },
//                      { speaker: "you", task, mode: "choose", en, options: [{ ko, correct?: true, why }] },
//                      { speaker: "you", task, mode: "build", en, answer: [...], distractors: [...], explanation } ] }
//
const CURRICULUM_DATA = [
  // ═════════════════════════════ UNIT 0 ═════════════════════════════
  // open: true  → every lesson is unlocked and the unit doesn't gate Unit 1.
  // badge       → shown prominently on the skill tree.
  // Concept lessons (type: "concept") show cards first, each with an optional interactive
  // widget from the Concept Explorer, then a "Mental Model Check" quiz.
  {
    id: "u0",
    number: 0,
    open: true,
    badge: "START HERE: LANGUAGE BLUEPRINT",
    title: "Korean Foundations, History & Mental Models",
    description: "Before any memorizing: why Hangul was invented and how its shapes work, how Korean sentences are built, how politeness lives in grammar, where the words come from, and the sounds that trip up English speakers.",
    glossary: [
      { ko: "한글", en: "Hangul, the Korean alphabet", root: "한 (great; Korean) + 글 (writing)" },
      { ko: "한자", en: "Hanja — Chinese characters used in Korea", root: "漢字" },
      { ko: "세종대왕", en: "King Sejong the Great (r. 1418–1450)", root: "世宗大王" },
      { ko: "훈민정음", en: "Hunminjeongeum — “the correct sounds for instructing the people” (1446)", root: "訓民正音" },
      { ko: "집현전", en: "Hall of Worthies — Sejong’s royal research institute", root: "集賢殿" },
      { ko: "한글날", en: "Hangul Day (October 9 in South Korea)" },
      { ko: "한", en: "the syllable han (ㅎ + ㅏ + ㄴ)" },
      { ko: "가셨어요", en: "(someone respected) went", root: "가 (go) + 시 (honorific) + 었 (past) + 어요 (polite)" },
      { ko: "갑니다", en: "go(es) — formal polite", root: "가다 + ㅂ니다" },
      { ko: "가요", en: "go(es) — standard polite", root: "가다 + 아요" },
      { ko: "가", en: "go — casual; stem of 가다" },
      { ko: "가세요", en: "(someone respected) goes; please go", root: "가 + 시 + 어요" },
      { ko: "가셔", en: "(someone respected) goes — casual", root: "가 + 시 + 어" },
      { ko: "먹었어", en: "ate — casual", root: "먹다 → 먹었어요 − 요" },
      { ko: "너", en: "you (casual)" },
      { ko: "불", en: "fire" },
      { ko: "뿔", en: "horn" },
      { ko: "풀", en: "grass; glue" },
      { ko: "커피", en: "coffee" },
      { ko: "컴퓨터", en: "computer" },
      { ko: "스트라이크", en: "strike (sports)" },
      { ko: "학", en: "study, learning (Sino-Korean root)", root: "學" },
      { ko: "학생", en: "student", root: "學生" },
      { ko: "학교", en: "school", root: "學校" },
      { ko: "학원", en: "private academy, cram school", root: "學院" },
      { ko: "대학", en: "university", root: "大學" },
      { ko: "화이팅", en: "“You’ve got this!” / Go for it!", root: "from English “fighting”" },
      { ko: "아르바이트", en: "part-time job", root: "from German “Arbeit” (work)" },
      { ko: "알바", en: "part-time job (short for 아르바이트)" },
      { ko: "하나", en: "one (native)" },
      { ko: "둘", en: "two (native)" },
      { ko: "셋", en: "three (native)" },
      { ko: "버스", en: "bus" },
      { ko: "는", en: "topic marker (after a vowel)" },
      { ko: "를", en: "object marker (after a vowel)" },
      { ko: "에서", en: "at / in (where an action happens)" },
      { ko: "합니다체", en: "formal polite speech level" },
      { ko: "해요체", en: "standard polite speech level" },
      { ko: "반말", en: "casual speech", root: "半 (half) + 말 (speech)" },
      { ko: "시", en: "the honorific piece -(으)시-; also: o’clock", homograph: true },
      { ko: "받침", en: "final consonant (the bottom slot of a syllable block)" },
      { ko: "었", en: "the past-tense piece (-았/었-)" },
      { ko: "어요", en: "the polite ending (해요체)" },
      { ko: "외국", en: "foreign country", root: "外國: 외 (outside) + 국 (country)" },
      { ko: "심장", en: "the heart (organ)", root: "心臟" },
      { ko: "국", en: "country (Sino-Korean root); also: soup", root: "國" },
      { ko: "외", en: "outside (Sino-Korean root)", root: "外" },
      { ko: "까", en: "the syllable kka — tense ㄲ + ㅏ" },
      { ko: "카", en: "the syllable ka — aspirated ㅋ + ㅏ" },
    ],
    lessons: [
      {
        id: "u0-hangul",
        type: "concept",
        title: "The Story & Genius of Hangul",
        subtitle: "Why an alphabet was invented — and how its shapes draw your mouth",
        cards: [
          {
            title: "Why Hangul exists",
            body: [
              "Until the 15th century, Korean could only be written in Classical Chinese characters (Hanja, 한자). Spoken Korean and written Chinese are completely different languages, and reading meant memorizing thousands of characters — so literacy was largely limited to the educated elite.",
              "In 1443 King Sejong the Great (세종대왕) completed a new alphabet of 28 letters built for the Korean language itself. In his preface he wrote that ordinary people had things they wanted to say but no way to write them, and that he hoped everyone could learn the new letters easily and use them every day.",
              "It was published in 1446 as 훈민정음 (Hunminjeongeum) — “the correct sounds for instructing the people.” Its companion commentary, written by scholars of the Hall of Worthies (집현전), explains exactly how every letter was designed. Tap through the timeline.",
            ],
            widget: "hangul-timeline",
            takeaway: "Hangul was engineered on purpose, for ordinary people. That’s why it can be learned in days, not years.",
          },
          {
            title: "Consonants are diagrams of your mouth",
            body: [
              "The five basic consonants are pictures of the speech organs making each sound, seen from the side: ㄱ the back of the tongue lifting to block the throat, ㄴ the tongue tip touching the ridge behind the teeth, ㅁ the closed lips, ㅅ a tooth, ㅇ the open throat.",
              "Every other consonant is built from these five by adding strokes — and each extra stroke adds force. Tap a letter to see what your mouth is doing.",
            ],
            widget: "mouth-shapes",
            takeaway: "Learn five shapes plus the rule “a stroke adds force,” and you can work out the rest.",
          },
          {
            title: "Vowels: Heaven, Earth, and Humanity",
            body: [
              "Vowels come from three symbols: a round dot for Heaven (•), a flat line for Earth (ㅡ), and a standing line for Humanity (ㅣ).",
              "Put the dot to the right of ㅣ or above ㅡ and you get a “bright” vowel (ㅏ, ㅗ); to the left or below gives its “dark” partner (ㅓ, ㅜ). A second dot adds a y-sound. That bright/dark split comes back in Unit 3 to choose verb endings. Build one yourself.",
            ],
            widget: "vowel-builder",
            takeaway: "Three symbols, two positions, one extra dot — that’s the whole vowel system.",
          },
          {
            title: "Syllable blocks, not strings",
            body: [
              "English writes letters in a line: h-a-n. Korean stacks the same kind of letters into a square block that is exactly one syllable: ㅎ + ㅏ + ㄴ = 한.",
              "Tall vowels (ㅏ ㅓ ㅣ) sit to the right of the first consonant; flat vowels (ㅗ ㅜ ㅡ) sit below it; an optional final consonant (받침) goes on the bottom.",
              "Because every block is one syllable, your eye takes in a whole sound at a glance. After the first week of practice, reading speeds up fast. Build a block below.",
            ],
            widget: "syllable-builder",
            takeaway: "24 basic letters, arranged in blocks. That’s the entire writing system.",
          },
        ],
        questions: [
          {
            type: "choice", prompt: "Why did King Sejong create Hangul?",
            choices: ["So ordinary people could read and write their own language", "To replace spoken Korean with Chinese", "To create a secret script for the royal court", "To help Koreans learn English"],
            answer: "So ordinary people could read and write their own language",
            explanation: "Classical Chinese took years to learn and didn’t fit spoken Korean. Sejong’s stated goal was literacy for everyone.",
          },
          {
            type: "choice", prompt: "The consonant ㅁ is shaped like…",
            choices: ["the closed lips (a square mouth)", "the tongue touching the teeth", "the open throat", "a tooth"],
            answer: "the closed lips (a square mouth)",
            explanation: "ㅁ pictures the mouth closed — the sound [m] is made with the lips together. ㅅ is the tooth; ㅇ the throat.",
          },
          {
            type: "choice", prompt: "In the vowel system, which symbol stands for Earth?",
            choices: ["ㅡ (a flat line)", "ㅣ (a standing line)", "• (a dot)", "ㅇ (a circle)"],
            answer: "ㅡ (a flat line)",
            explanation: "Earth is flat (ㅡ), Humanity stands upright (ㅣ), Heaven is the round dot (•). ㅇ is a consonant.",
          },
          {
            type: "choice", prompt: "How is the syllable 한 built?",
            choices: ["ㅎ and ㅏ side by side, with ㄴ underneath — one square block", "h-a-n written in a row like English", "One picture-character you memorize as a whole", "ㄴ + ㅏ + ㅎ, read right to left"],
            answer: "ㅎ and ㅏ side by side, with ㄴ underneath — one square block",
            explanation: "A tall vowel (ㅏ) sits to the right of the first consonant, and the final consonant goes on the bottom.",
          },
          {
            type: "choice", prompt: "About how many letters do you need to read modern Hangul?",
            choices: ["24 basic letters (plus combinations of them)", "About 2,000 characters", "Over 10,000 characters", "Just 5"],
            answer: "24 basic letters (plus combinations of them)",
            explanation: "14 basic consonants and 10 basic vowels; doubled consonants and compound vowels are combinations of those. (Of Sejong’s original 28, four are no longer used.)",
          },
        ],
      },
      {
        id: "u0-order",
        type: "concept",
        title: "Flipping Your Brain: SOV & Lego Grammar",
        subtitle: "The verb goes last, tags mark the roles, endings snap together",
        cards: [
          {
            title: "The verb goes last. Always.",
            body: [
              "English is Subject–Verb–Object: I [S] drank [V] coffee [O]. Korean is Subject–Object–Verb: I [S] coffee [O] drank [V].",
              "The golden rule: the verb comes dead last, and the ending on that final verb carries the whole sentence’s tense, mood, and politeness. You often can’t tell whether a Korean sentence is past or future, a statement or a question, until its last syllable.",
              "Toggle the blocks between English and Korean order. Then try shuffling: because tags mark each role, the blocks before the verb can move and the meaning still holds.",
            ],
            widget: "sov-toggle",
            takeaway: "Listen to the end of a Korean sentence — that’s where its meaning lands.",
          },
          {
            title: "Particles: tags that say who did what",
            body: [
              "English uses word order to show roles (“the dog bit the man” ≠ “the man bit the dog”). Korean clips a small tag — a particle — onto each noun instead: 는 marks the topic, 를 the object, 에서 the place where an action happens.",
              "Clip different tags onto the same noun below and watch its job in the sentence change.",
            ],
            widget: "particle-tags",
            takeaway: "In Korean, a noun’s job is written on the noun itself.",
          },
          {
            title: "Lego-block verbs",
            body: [
              "Korean is agglutinative: grammar is built by snapping small pieces onto a verb stem in a fixed order — stem → respect → tense → ending.",
              "가 (go) + 시 (honorific) + 었 (past) + 어요 (polite) = 가셨어요, “(someone respected) went.” The pieces blend a little where they meet, but each keeps its job. Toggle the bricks to build forms yourself.",
            ],
            widget: "lego-stack",
            takeaway: "Learn each brick once and you can build thousands of verb forms.",
          },
        ],
        questions: [
          {
            type: "choice", prompt: "In a Korean sentence, where does the verb go?",
            choices: ["Always at the very end", "Always second, like English", "Right after the subject", "Anywhere — order is free"],
            answer: "Always at the very end",
            explanation: "Korean is verb-final (SOV). Other parts can shift, but the verb stays last.",
          },
          {
            type: "build", prompt: "Put “I drank coffee” into Korean order.",
            answer: ["[I + topic]", "[coffee + object]", "[drink + past + polite]"], distractors: ["[the]"],
            explanation: "Subject → object → verb, with the verb’s ending carrying past tense and politeness: 저는 커피를 마셨어요. Korean has no word for “the.”",
          },
          {
            type: "choice", prompt: "How does Korean show which noun is the object?",
            choices: ["A small tag (particle) attached to the noun", "By putting it right after the verb", "With capital letters", "With the word “the”"],
            answer: "A small tag (particle) attached to the noun",
            explanation: "을/를 marks the object, wherever the noun sits in the sentence.",
          },
          {
            type: "choice", prompt: "가셨어요 = 가 + 시 + 었 + 어요. What does 었 add?",
            choices: ["Past tense", "Politeness to the listener", "Respect for the person doing it", "A question"],
            answer: "Past tense",
            explanation: "시 = respect for the subject, 었 = past, 어요 = polite to the listener.",
          },
          {
            type: "choice", prompt: "Where does a Korean sentence show its tense and politeness?",
            choices: ["In the ending of the final verb", "In a separate word at the start", "Only in the tone of voice", "On the subject"],
            answer: "In the ending of the final verb",
            explanation: "Everything about tense, mood, and politeness is stacked onto the last verb.",
          },
        ],
      },
      {
        id: "u0-social",
        type: "concept",
        title: "The Social Compass: Speech Levels & Honorifics",
        subtitle: "Why politeness lives in the verb ending",
        cards: [
          {
            title: "Politeness is grammar",
            body: [
              "In English you add “please” or soften your tone. In Korean, politeness is built into the verb ending itself, so every sentence signals your relationship with the listener.",
              "This grew out of a society organized around age, family role, and status, strongly shaped by Confucian ideals of respect for elders and social order. Even today, Koreans often ask each other’s age early on, because it helps decide how to speak.",
              "Pick who you’re talking to and watch the same sentence change.",
            ],
            widget: "speech-compass",
            takeaway: "When in doubt, use 해요체. It’s never rude.",
          },
          {
            title: "The three levels you need first",
            body: [
              "There are more speech levels in Korean, but three cover almost everything you’ll hear and say. Tap each to hear it.",
            ],
            widget: "level-ladder",
            takeaway: "Default to 해요체. Use 합니다체 for formal settings. Wait to be invited into 반말.",
          },
          {
            title: "Two different kinds of respect",
            body: [
              "Speech level is about the LISTENER — who you’re talking TO.",
              "Honorifics (the -시- brick) are about the SUBJECT — who you’re talking ABOUT. You can chat casually with a friend and still show respect for your grandmother in the very same sentence.",
              "Flip the two switches to see that these are independent dials.",
            ],
            widget: "honorific-axis",
            takeaway: "Two dials: how you treat the listener, and how you treat the person you’re describing.",
          },
        ],
        questions: [
          {
            type: "choice", prompt: "In Korean, how do you make a sentence more polite?",
            choices: ["Change the verb ending", "Add the word “please” at the start", "Speak more slowly", "Use longer nouns"],
            answer: "Change the verb ending",
            explanation: "Politeness is grammatical: 가 → 가요 → 갑니다.",
          },
          {
            type: "choice", prompt: "Which speech level is your safe daily default with strangers, coworkers, and elders?",
            choices: ["해요체 (standard polite)", "반말 (casual)", "합니다체 (formal) — always", "None — Korean doesn’t have levels"],
            answer: "해요체 (standard polite)",
            explanation: "해요체 is polite but warm — appropriate almost everywhere.",
          },
          {
            type: "choice", prompt: "Where would you hear 합니다체 most?",
            choices: ["The news, business meetings, the military", "Between close friends", "Talking to a toddler", "Texting your younger brother"],
            answer: "The news, business meetings, the military",
            explanation: "합니다체 is the formal register: official, public, and professional settings.",
          },
          {
            type: "choice", prompt: "A stranger your age asks you a question. Answering in 반말 would be…",
            choices: ["Rude — wait to be invited to speak casually", "Friendly and expected", "Required, since you’re the same age", "Only wrong in writing"],
            answer: "Rude — wait to be invited to speak casually",
            explanation: "Being the same age makes switching possible later, by mutual agreement — not automatic.",
          },
          {
            type: "choice", prompt: "The honorific -시- (as in 가세요) shows respect for…",
            choices: ["the person doing the action (the subject)", "only the listener", "yourself", "the object of the sentence"],
            answer: "the person doing the action (the subject)",
            explanation: "Honorifics raise the subject; the speech level handles the listener. Never use -시- about yourself.",
          },
        ],
      },
      {
        id: "u0-vocab",
        type: "concept",
        title: "The Three Vocabulary Layers",
        subtitle: "Native, Sino-Korean, and loanwords — and the root shortcut",
        cards: [
          {
            title: "Three layers of words",
            body: [
              "Korean words come from three sources. By dictionary count, the majority — commonly estimated at around 60% — are Sino-Korean, built from Chinese-character roots. Native Korean words make up roughly a quarter to a third, loanwords about 5%, and the rest are mixtures.",
              "Those are dictionary counts. In everyday speech, native words punch far above their share: body parts, nature, feelings, basic verbs, and the native numbers (하나, 둘, 셋) are all native Korean. Sino-Korean dominates academic, medical, legal, and technical vocabulary.",
              "Tap each layer for examples.",
            ],
            widget: "vocab-layers",
            takeaway: "Native words for daily life; Sino-Korean for concepts and compounds; loanwords for modern things.",
          },
          {
            title: "Sino-Korean roots: your secret shortcut",
            body: [
              "Each Sino-Korean syllable usually carries the meaning of one Chinese character (Hanja). Learn the root and you can guess whole families of words — the same way Greek and Latin roots work in English (cardio-, neuro-, -logy).",
              "You don’t need to learn the Chinese characters. Just notice that 학 keeps meaning “study” wherever it shows up: 학생, 학교, 학원, 대학. Pick a root below.",
            ],
            widget: "root-explorer",
            takeaway: "One root, dozens of words. This is the biggest accelerator in Korean vocabulary.",
          },
          {
            title: "Loanwords & Konglish",
            body: [
              "Loanwords are respelled to fit Korean sounds. Korean has no f, v, z, or th, and syllables can’t end in consonant clusters, so words get reshaped: coffee → 커피, computer → 컴퓨터, strike → 스트라이크 (extra ㅡ vowels break up the clusters).",
              "Some changed meaning in Korea — “Konglish” false friends. Tap the cards to see what they really mean.",
            ],
            widget: "loanwords",
            takeaway: "Sound out a loanword and you’ll often recognize it — but check the false friends.",
          },
        ],
        questions: [
          {
            type: "choice", prompt: "By dictionary count, roughly what share of Korean words come from Chinese-character roots?",
            choices: ["Around 60%", "About 5%", "About 20%", "Almost none"],
            answer: "Around 60%",
            explanation: "Sino-Korean is the largest layer in the dictionary, though native words dominate everyday conversation.",
          },
          {
            type: "choice", prompt: "You know 학 means “study.” Which word probably means “school”?", visual: "학교 · 생일 · 외국 · 심장",
            choices: ["학교", "생일", "외국", "심장"],
            answer: "학교",
            explanation: "학교 = 학 (study) + 교 (school). 생일 = birthday, 외국 = foreign country, 심장 = heart.",
          },
          {
            type: "choice", prompt: "If 국 means “country” and 외 means “outside,” 외국 probably means…",
            choices: ["a foreign country", "inside a house", "a big country", "a school"],
            answer: "a foreign country",
            explanation: "외국 = outside + country = foreign country. 외국인 adds 인 (person): a foreigner.",
          },
          {
            type: "choice", prompt: "A Korean friend shouts 화이팅! before your exam. They mean…",
            choices: ["You’ve got this! / Go for it!", "Let’s fight", "Watch out", "Good night"],
            answer: "You’ve got this! / Go for it!",
            explanation: "A classic Konglish false friend: from English “fighting,” used as encouragement.",
          },
          {
            type: "choice", prompt: "아르바이트 (or 알바) means…",
            choices: ["a part-time job", "an art exhibition", "a bar", "a German person"],
            answer: "a part-time job",
            explanation: "Borrowed from German “Arbeit” (work), and shortened in everyday speech to 알바.",
          },
        ],
      },
      {
        id: "u0-sounds",
        type: "concept",
        title: "Sound System Survival Guide",
        subtitle: "Three-way consonants, dropped subjects, and what Korean doesn’t have",
        cards: [
          {
            title: "Plain, tense, aspirated",
            body: [
              "English stops come in pairs (g/k, d/t, b/p). Korean has three of each, and switching them changes the word: 불 (fire), 뿔 (horn), 풀 (grass).",
              "Plain (ㄱ): relaxed, with a light breath. Tense (ㄲ): tighten the throat, no air, slightly higher pitch. Aspirated (ㅋ): a strong puff of air.",
              "Hold a sheet of paper in front of your mouth: it should flutter only for the aspirated column. Tap each sound to compare.",
            ],
            widget: "sound-triads",
            takeaway: "The difference is airflow and tension. These buttons use your device’s Korean voice — for fine distinctions, also listen to native recordings.",
          },
          {
            title: "Pro-drop: say only what isn’t obvious",
            body: [
              "Korean drops subjects and objects whenever context makes them clear. 먹었어? is a complete sentence: it can mean “Did you eat?”, “Did he eat?”, or “Did they eat?” depending on what you were just talking about.",
              "Words for “I,” “you,” and “it” appear far less than in English. Using 너 (you) too often can even sound blunt. Pick a situation to see what’s being left out.",
            ],
            widget: "pro-drop",
            takeaway: "If it’s obvious, Korean leaves it out — so keep track of the context.",
          },
          {
            title: "What Korean doesn’t have",
            body: [
              "Good news: several things English and European languages make you track simply don’t exist in Korean. Tap each one for an example.",
            ],
            widget: "no-list",
            takeaway: "What Korean has instead: particles, verb endings, and counters — all of which you’ll learn step by step.",
          },
        ],
        questions: [
          {
            type: "choice", prompt: "What makes ㅋ different from ㄱ?",
            choices: ["ㅋ has a strong puff of air (aspirated)", "ㅋ is tense with no air", "ㅋ is silent", "ㅋ is a vowel"],
            answer: "ㅋ has a strong puff of air (aspirated)",
            explanation: "The extra stroke on ㅋ means extra force: a burst of air.",
          },
          {
            type: "choice", prompt: "ㄲ (a doubled ㄱ) is…",
            choices: ["tense: tight throat, no puff of air", "aspirated: a big puff of air", "a nasal sound", "pronounced like “ng”"],
            answer: "tense: tight throat, no puff of air",
            explanation: "Doubling makes a consonant tense — clipped and tight, with a higher pitch on the vowel.",
          },
          {
            type: "listen", audio: "카", prompt: "Which one did you hear? (plain 가 · tense 까 · aspirated 카)",
            choices: ["가", "까", "카"], answer: "카",
            explanation: "카 has the strong puff of air. 까 is tight with no air; 가 is relaxed.",
          },
          {
            type: "choice", prompt: "먹었어? can mean “Did you eat?”, “Did he eat?”, or “Did they eat?” How do Koreans know which?",
            choices: ["From context — obvious subjects are dropped", "From a hidden ending", "They can’t; it always means “you”", "From the word order"],
            answer: "From context — obvious subjects are dropped",
            explanation: "Korean is a pro-drop language: what’s clear from context goes unsaid.",
          },
          {
            type: "choice", prompt: "Which of these does Korean NOT have?",
            choices: ["Articles like “a” and “the”", "Verb endings", "Particles", "Counters"],
            answer: "Articles like “a” and “the”",
            explanation: "책 can mean “a book,” “the book,” or “books” — context decides.",
          },
          {
            type: "choice", prompt: "In polite speech, “I go” is 가요. What is “they go”?",
            choices: ["가요 — the same form", "A special plural verb form", "A masculine or feminine form", "It depends on the gender of the noun"],
            answer: "가요 — the same form",
            explanation: "Korean verbs don’t change for I/you/he/she/we/they. (They do change to show respect, which you’ll learn later.)",
          },
        ],
      },
    ],
  },

  // ═════════════════════════════ UNIT 1 ═════════════════════════════
  {
    id: "u1",
    number: 1,
    title: "Hangul Mastery & Sound Change Rules",
    description: "Read and write every letter, predict how words are actually pronounced, and greet people politely.",
    glossary: [
      { ko: "안녕히", en: "peacefully, in peace", root: "安寧 (peace) + 히 (adverb ending)" },
      { ko: "계세요", en: "please stay", root: "계시다 — honorific of 있다 (to stay/be)" },
      { ko: "가세요", en: "please go", root: "가다 (to go) + 세요 (honorific polite)" },
      { ko: "하세요", en: "please do / you do (honorific)", root: "하다 (to do) + 세요" },
      { ko: "만나서", en: "having met, because (we) met", root: "만나다 (to meet) + 아서 (because/after)" },
      { ko: "반갑습니다", en: "(I am) glad, pleased", root: "반갑다 (to be glad) + 습니다 (formal)" },
      { ko: "민수", en: "Minsu (a common given name)" },
      { ko: "지수", en: "Jisu (a common given name)" },
      { ko: "준", en: "Jun (a given name)" },
      { ko: "학생", en: "student", root: "學生: 학 (study) + 생 (person)" },
      { ko: "이에요", en: "is / am / are (polite, after a consonant)" },
      { ko: "예요", en: "is / am / are (polite, after a vowel)" },
      { ko: "뿔", en: "horn (of an animal)" },
      { ko: "탈", en: "mask" },
      { ko: "좋아요", en: "(it's) good", root: "좋다 (to be good)" },
      { ko: "괜찮아요", en: "it's okay; no thanks; I'm fine", root: "괜찮다 (to be fine)" },
      { ko: "좋다", en: "to be good (dictionary form)" },
    ],
    lessons: [
      {
        id: "u1-vowels",
        title: "Vowels & Syllable Blocks",
        subtitle: "Heaven, earth, human — and how letters stack",
        grammarNote: {
          title: "Hangul builds square syllables out of three vowel symbols",
          points: [
            "Korean letters (자모) are never written in a row like English. They stack into square syllable blocks: an initial consonant + a vowel, with an optional final consonant (받침) underneath.",
            "Every vowel is built from three symbols: a dot for heaven, ㅡ for earth, ㅣ for the human. The dot is now written as a short stroke.",
            "Where the stroke sits decides the vowel. On the right of ㅣ or above ㅡ = a “bright” vowel (ㅏ, ㅗ). On the left or below = its “dark” partner (ㅓ, ㅜ). This bright/dark split comes back in Unit 3 as vowel harmony in verb endings.",
            "One extra stroke adds a y-glide: ㅏ → ㅑ, ㅓ → ㅕ, ㅗ → ㅛ, ㅜ → ㅠ.",
            "Tall vowels (ㅏ ㅓ ㅣ and friends) sit to the RIGHT of the consonant: ㄱ + ㅏ = 가. Flat vowels (ㅗ ㅜ ㅡ and friends) sit BELOW it: ㄱ + ㅗ = 고.",
            "Every block must start with a consonant. For a syllable that begins with a vowel sound, the silent placeholder ㅇ fills that slot: 아, 오, 우.",
            "Compound vowels are two vowels glued together. ㅗ + ㅏ = ㅘ and ㅜ + ㅓ = ㅝ are read as glides (wa, wo); ㅏ + ㅣ = ㅐ and ㅓ + ㅣ = ㅔ are now single sounds. Bright pairs with bright, dark with dark.",
          ],
          tables: [
            {
              title: "The 10 basic vowels",
              headers: ["Bright", "Dark", "Neutral"],
              rows: [["ㅏ  ㅑ", "ㅓ  ㅕ", "ㅡ"], ["ㅗ  ㅛ", "ㅜ  ㅠ", "ㅣ"]],
            },
          ],
          examples: [
            { ko: "가", en: "ㄱ + ㅏ, side by side" },
            { ko: "고", en: "ㄱ + ㅗ, stacked" },
            { ko: "우유", en: "milk — two silent-ㅇ blocks" },
            { ko: "와", en: "ㅇ + ㅘ (ㅗ + ㅏ)" },
          ],
          pitfalls: [
            "ㅐ and ㅔ are spelled differently but sound the same in modern Seoul speech. Learn each word’s spelling; you can’t hear the difference.",
            "ㅓ is not the “o” in “go” — it’s closer to the “u” in “but” with the jaw dropped. Rounding your lips turns it into ㅗ.",
          ],
        },
        vocab: [
          { ko: "아이", en: "child", ex: "아이가 있어요. — There is a child." },
          { ko: "우유", en: "milk", root: "牛乳: 우 (cow) + 유 (milk)" },
          { ko: "오이", en: "cucumber" },
          { ko: "여우", en: "fox" },
          { ko: "이유", en: "reason", root: "理由" },
          { ko: "야구", en: "baseball", root: "野球: 야 (field) + 구 (ball)" },
          { ko: "나무", en: "tree" },
        ],
        questions: [
          {
            type: "fill", before: "ㄱ + ", after: " = 가", choices: ["ㅏ", "ㅓ", "ㅗ", "ㅜ"], answer: "ㅏ",
            translation: "Initial consonant + vowel = one syllable block",
            explanation: "ㅏ is a tall vowel, so it sits to the RIGHT of the consonant: ㄱ + ㅏ = 가. A flat vowel like ㅗ would stack underneath and give 고.",
          },
          {
            type: "listen", audio: "오", prompt: "Which syllable do you hear?", choices: ["오", "우", "어", "아"], answer: "오",
            explanation: "ㅗ is [o] with rounded lips — its stroke points UP (bright). ㅜ points DOWN (dark) and is [u].",
          },
          {
            type: "fill", before: "ㅇ + ㅜ, ㅇ + ㅠ → ", after: "", choices: ["우유", "오요", "우요", "유우"], answer: "우유",
            translation: "milk", full: "우유",
            explanation: "An initial ㅇ is silent — it only exists because every block needs a consonant. ㅜ = u, ㅠ = yu, so the word is 우유.",
          },
          {
            type: "build", prompt: "Build the word for “fox”.", answer: ["여", "우"], distractors: ["어", "요"],
            explanation: "여우 = ㅇ+ㅕ, then ㅇ+ㅜ. 어 is missing the y-glide stroke; 요 is ㅛ, the y-version of ㅗ.",
          },
          {
            type: "listen", audio: "아이", prompt: "What does this word mean?", choices: ["child", "milk", "fox", "cucumber"], answer: "child",
            explanation: "아이 = child. Two vowel-only syllables, each starting with a silent ㅇ.",
          },
          {
            type: "fill", before: "ㅗ + ㅏ → ", after: "", choices: ["ㅘ", "ㅝ", "ㅚ", "ㅙ"], answer: "ㅘ",
            translation: "Two vowels glide into one compound vowel", full: "와",
            explanation: "Bright + bright: ㅗ + ㅏ = ㅘ (wa). ㅝ is the dark pair, ㅜ + ㅓ. Compound vowels keep the harmony of their parts.",
          },
        ],
      },
      {
        id: "u1-consonants",
        title: "Consonants: Plain, Aspirated, Tense",
        subtitle: "Shapes that draw your mouth, and the three-way contrast",
        grammarNote: {
          title: "Consonant shapes are diagrams of the mouth",
          points: [
            "Five basic shapes picture the speech organs: ㄱ = the back of the tongue blocking the throat; ㄴ = the tongue tip touching the ridge behind the teeth; ㅁ = the closed lips; ㅅ = a tooth; ㅇ = the open throat.",
            "Adding a stroke adds force. ㄴ → ㄷ (full stop) → ㅌ (with a puff of air). ㅁ → ㅂ → ㅍ. ㅅ → ㅈ → ㅊ. ㄱ → ㅋ. ㅇ → ㅎ.",
            "Korean contrasts three kinds of stop where English has two: plain (ㄱ ㄷ ㅂ ㅈ), aspirated (ㅋ ㅌ ㅍ ㅊ — a strong puff of air), and tense (ㄲ ㄸ ㅃ ㅉ ㅆ — tight throat, no air, higher pitch).",
            "Doubling a letter makes it tense: ㄱ → ㄲ, ㄷ → ㄸ, ㅂ → ㅃ, ㅅ → ㅆ, ㅈ → ㅉ.",
            "Plain consonants are slightly aspirated at the start of a word and become voiced between vowels: the ㄱ in 가 sounds near “k”, the ㄱ in 아기 near “g”. Same letter, predictable shift.",
            "ㄹ is a quick flap (like the tt in American “butter”) between vowels, and a true l at the end of a syllable.",
          ],
          tables: [
            {
              title: "The three-way contrast",
              headers: ["Plain", "Aspirated", "Tense"],
              rows: [["ㄱ 가", "ㅋ 카", "ㄲ 까"], ["ㄷ 다", "ㅌ 타", "ㄸ 따"], ["ㅂ 바", "ㅍ 파", "ㅃ 빠"], ["ㅈ 자", "ㅊ 차", "ㅉ 짜"], ["ㅅ 사", "—", "ㅆ 싸"]],
            },
          ],
          examples: [
            { ko: "불 · 풀 · 뿔", en: "fire · grass · horn" },
            { ko: "달 · 탈 · 딸", en: "moon · mask · daughter" },
            { ko: "토끼", en: "rabbit — aspirated ㅌ, tense ㄲ" },
          ],
          pitfalls: [
            "Hold your palm in front of your mouth: 카 should blow air, 까 should not. If 까 blows air, you’re saying 카.",
            "Don’t voice plain consonants at the start of a word like English b/d/g. 바다 begins closer to “pa”.",
          ],
        },
        vocab: [
          { ko: "불", en: "fire; light" },
          { ko: "풀", en: "grass; glue" },
          { ko: "달", en: "moon; month" },
          { ko: "딸", en: "daughter" },
          { ko: "코", en: "nose" },
          { ko: "토끼", en: "rabbit" },
          { ko: "빵", en: "bread" },
          { ko: "사과", en: "apple; apology", root: "沙果 (apple) / 謝過 (apology) — two different Sino-Korean words" },
        ],
        questions: [
          {
            type: "listen", audio: "불", prompt: "Which word do you hear?", choices: ["불", "풀", "뿔"], answer: "불",
            explanation: "불 (fire) starts with plain ㅂ: light, no strong puff. 풀 (grass) has a strong puff of air; 뿔 (horn) is tight with no air and a higher pitch.",
          },
          {
            type: "fill", before: "ㄱ + one extra stroke (aspiration) = ", after: "", choices: ["ㅋ", "ㄲ", "ㄴ", "ㅎ"], answer: "ㅋ",
            translation: "Strokes add force",
            explanation: "One extra stroke = aspirated: ㄱ → ㅋ. Doubling (ㄲ) makes it tense instead — a different modification.",
          },
          {
            type: "listen", audio: "딸", prompt: "What does this word mean?", choices: ["daughter", "moon", "mask"], answer: "daughter",
            explanation: "딸 (daughter) has tense ㄸ — tight, no air. 달 (moon) is plain; 탈 (mask) is aspirated.",
          },
          {
            type: "build", prompt: "Build the word for “rabbit”.", answer: ["토", "끼"], distractors: ["도", "기"],
            explanation: "토끼 = aspirated ㅌ + tense ㄲ. Swap in the plain letters and you get different words entirely — 도끼 means “axe”! One stroke changes the meaning.",
          },
          {
            type: "fill", before: "A doubled consonant like ㅃ is ", after: ".", choices: ["tense", "aspirated", "silent", "nasal"], answer: "tense",
            translation: "Doubling = tension",
            explanation: "Doubled letters (ㄲ ㄸ ㅃ ㅆ ㅉ) are tense: tighten the throat, release with no puff of air. Aspirated consonants are the ones with an added stroke.",
          },
          {
            type: "listen", audio: "빵", prompt: "Which word do you hear?", choices: ["빵", "방", "팡", "망"], answer: "빵",
            explanation: "빵 (bread) has tense ㅃ and a high, clipped start. 방 (room) starts with plain ㅂ.",
          },
        ],
      },
      {
        id: "u1-batchim",
        title: "Batchim & Sound Change Rules",
        subtitle: "Seven final sounds, liaison, nasalization, and ㅎ",
        grammarNote: {
          title: "Korean spelling is regular — pronunciation follows rules",
          points: [
            "Any consonant can be WRITTEN in the final slot, but only 7 sounds can be PRONOUNCED there: [ㄱ] [ㄴ] [ㄷ] [ㄹ] [ㅁ] [ㅂ] [ㅇ]. Finals are unreleased — the mouth closes into position and stops.",
            "Neutralization: everything else collapses into one of the seven. ㅋ ㄲ → [ㄱ]; ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ → [ㄷ]; ㅍ → [ㅂ]. So 옷 is said [옫] and 부엌 [부억].",
            "Liaison (연음): when the next syllable starts with silent ㅇ, the final consonant slides into that empty slot and keeps its full original sound. 옷 + 이 → [오시]; 한국어 → [한구거]; 음악 → [으막].",
            "Double finals (겹받침) such as ㄺ ㅄ ㄵ: only one is pronounced at the end of a word, but both are heard when liaison opens a slot. 없다 [업따] but 없어요 [업써요]; 읽어요 [일거요].",
            "Nasalization (비음화): a [ㄱ] [ㄷ] [ㅂ] final before ㄴ or ㅁ turns into the nasal at the same spot — [ㅇ] [ㄴ] [ㅁ]. The nose is already opening for the next sound. 감사합니다 → [감사함니다]; 한국말 → [한궁말].",
            "ㅎ rules: ㅎ next to ㄱ ㄷ ㅂ ㅈ merges into the aspirated version (좋다 → [조타], 축하 → [추카]). A final ㅎ (alone or inside ㄶ ㅀ) goes silent before a vowel (좋아요 → [조아요], 괜찮아요 → [괜차나요]). In fast speech an ㅎ between voiced sounds also weakens (전화 often sounds like [저놔]).",
          ],
          tables: [
            {
              title: "What each final is pronounced as",
              headers: ["Sound", "Written finals"],
              rows: [["[ㄱ]", "ㄱ ㅋ ㄲ ㄳ ㄺ"], ["[ㄴ]", "ㄴ ㄵ ㄶ"], ["[ㄷ]", "ㄷ ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ"], ["[ㄹ]", "ㄹ ㄼ ㄽ ㄾ ㅀ"], ["[ㅁ]", "ㅁ ㄻ"], ["[ㅂ]", "ㅂ ㅍ ㅄ"], ["[ㅇ]", "ㅇ"]],
            },
          ],
          examples: [
            { ko: "옷이", en: "said [오시] — liaison" },
            { ko: "감사합니다", en: "said [감사함니다] — nasalization" },
            { ko: "한국말", en: "said [한궁말] — nasalization" },
            { ko: "좋아요", en: "said [조아요] — ㅎ drops" },
          ],
          pitfalls: [
            "Don’t pronounce letters you see: 입니다 is [임니다], never “ip-ni-da”.",
            "Liaison only happens into a SILENT ㅇ. In 강아지 the ㅇ of 강 is a final [ng] and stays put: [강아지].",
          ],
        },
        vocab: [
          { ko: "책", en: "book", root: "冊 (book)" },
          { ko: "밥", en: "cooked rice; meal" },
          { ko: "옷", en: "clothes", ex: "옷이 있어요. — I have clothes. (said [오시])" },
          { ko: "꽃", en: "flower", ex: "said [꼳]" },
          { ko: "한국어", en: "Korean (language)", root: "韓國語: 한국 (Korea) + 어 (language)" },
          { ko: "한국말", en: "Korean (spoken language)", ex: "said [한궁말]" },
          { ko: "음악", en: "music", root: "音樂: 음 (sound) + 악 (music)", ex: "said [으막]" },
          { ko: "부엌", en: "kitchen", ex: "said [부억]" },
        ],
        questions: [
          {
            type: "fill", before: "옷 (clothes) is pronounced [오", after: "]", choices: ["ㅅ", "ㄷ", "ㅌ", "ㅈ"], answer: "ㄷ",
            translation: "A final ㅅ neutralizes",
            explanation: "ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ at the end of a syllable all collapse into an unreleased [ㄷ]: the tongue closes at the ridge and never releases into a hiss.",
          },
          {
            type: "fill", before: "옷이 is pronounced [", after: "]", choices: ["오시", "옫이", "오디", "옫시"], answer: "오시",
            translation: "The final consonant slides into the next syllable", full: "옷이",
            explanation: "Liaison: a final followed by a silent-ㅇ syllable moves into that slot with its full original value. ㅅ only neutralizes when stuck at the end — here it isn’t, so [오시].",
          },
          {
            type: "listen", audio: "밥", prompt: "Which word do you hear?", choices: ["밥", "밤", "방", "반"], answer: "밥",
            explanation: "밥 ends in an unreleased [ㅂ] — lips close and stay closed. 밤 ends in [ㅁ], 방 in [ㅇ], 반 in [ㄴ].",
          },
          {
            type: "fill", before: "감사합니다 is pronounced [감사", after: "니다]", choices: ["함", "합", "한", "항"], answer: "함",
            translation: "Nasalization", full: "감사합니다",
            explanation: "A final [ㅂ] before ㄴ becomes [ㅁ] — same lip position, but the nose opens early for the ㄴ. So 합니다 → [함니다].",
          },
          {
            type: "build", prompt: "Build “Korean (language)”.", answer: ["한", "국", "어"], distractors: ["항", "억"],
            explanation: "한국어 = 한 + 국 + 어, pronounced [한구거]: the ㄱ of 국 slides into the silent ㅇ of 어.",
          },
          {
            type: "fill", before: "좋아요 is pronounced [", after: "]", choices: ["조아요", "조하요", "조타요", "좋아요"], answer: "조아요",
            translation: "ㅎ drops between vowels", full: "좋아요",
            explanation: "A final ㅎ before a vowel goes silent rather than sliding over: 좋아요 → [조아요]. Before ㄱ ㄷ ㅈ it would merge instead: 좋다 → [조타].",
          },
          {
            type: "fill", before: "한국말 is pronounced [한", after: "말]", choices: ["궁", "국", "군", "굼"], answer: "궁",
            translation: "Nasalization", full: "한국말",
            explanation: "Final [ㄱ] before ㅁ → [ㅇ] (both made at the back of the mouth). The same rule gives 학년 → [항년].",
          },
        ],
      },
      {
        id: "u1-greetings",
        title: "Polite Greetings & Survival Phrases",
        subtitle: "Hello, thanks, sorry — and why there are two goodbyes",
        grammarNote: {
          title: "Greetings encode who is doing what",
          points: [
            "안녕하세요 = 안녕 (安寧, peace/wellbeing) + 하세요 (honorific polite “be/do”). Literally “Are you at peace?” It works as hello at any time of day.",
            "Goodbye depends on who is leaving. To someone leaving: 안녕히 가세요 (“go in peace”). To someone staying: 안녕히 계세요 (“stay in peace”). If you both leave, both say 안녕히 가세요.",
            "Thank you: 감사합니다 (Sino-Korean 感謝) or 고맙습니다 (native Korean). Both are formal and safe with anyone.",
            "Sorry: 죄송합니다 (formal, to strangers and superiors) or 미안합니다 (a notch less deferential). Both end in the formal -ㅂ니다 ending.",
            "괜찮아요 is a Swiss-army phrase: “It’s okay” (accepting an apology), “I’m fine,” and “No thanks” (declining an offer).",
            "실례합니다 (“I’m committing a discourtesy”) = “Excuse me” — before interrupting or squeezing past someone.",
            "네 = yes, 아니요 = no. 네 agrees with the statement as asked: to “You’re NOT a student?” a non-student answers 네 (“right, I’m not”).",
          ],
          examples: [
            { ko: "안녕하세요", en: "Hello" },
            { ko: "안녕히 계세요", en: "Goodbye (you leave, they stay)" },
            { ko: "만나서 반갑습니다", en: "Nice to meet you" },
            { ko: "괜찮아요", en: "It’s okay / No thanks" },
            { ko: "실례합니다", en: "Excuse me" },
          ],
          pitfalls: [
            "Don’t say 안녕 alone to strangers — it’s casual (반말), for friends and children only.",
            "감사합니다 is pronounced [감사함니다] — nasalization from the last lesson.",
          ],
        },
        vocab: [
          { ko: "안녕하세요", en: "hello", root: "安寧 (peace) + 하세요" },
          { ko: "안녕히 가세요", en: "goodbye (to someone leaving)" },
          { ko: "안녕히 계세요", en: "goodbye (to someone staying)" },
          { ko: "감사합니다", en: "thank you (formal)", root: "感謝 (gratitude) + 합니다" },
          { ko: "고맙습니다", en: "thank you (formal, native Korean)", root: "고맙다 (to be thankful)" },
          { ko: "죄송합니다", en: "I’m sorry (formal)", root: "罪悚 (guilt + fear) + 합니다" },
          { ko: "미안합니다", en: "I’m sorry", root: "未安 (not at ease) + 합니다" },
          { ko: "괜찮아요", en: "it’s okay; I’m fine; no thanks", root: "괜찮다 (to be fine)" },
          { ko: "실례합니다", en: "excuse me", root: "失禮 (discourtesy) + 합니다" },
          { ko: "만나서 반갑습니다", en: "nice to meet you" },
          { ko: "네", en: "yes" },
          { ko: "아니요", en: "no" },
          { ko: "저", en: "I, me (humble)" },
        ],
        questions: [
          {
            type: "listen", audio: "안녕하세요", prompt: "What does this mean?", choices: ["Hello", "Thank you", "Goodbye", "I’m sorry"], answer: "Hello",
            explanation: "안녕하세요 = hello, literally “are you at peace?” It’s correct any time of day.",
          },
          {
            type: "fill", before: "You are leaving a café. You say to the staff: 안녕히 ", after: ".", choices: ["계세요", "가세요", "하세요", "반갑습니다"], answer: "계세요",
            translation: "Goodbye (they are staying)", full: "안녕히 계세요",
            explanation: "You’re leaving and the staff are staying, so you wish them “stay in peace”: 안녕히 계세요. They say 안녕히 가세요 (“go in peace”) to you.",
          },
          {
            type: "build", prompt: "Nice to meet you.", answer: ["만나서", "반갑습니다"], distractors: ["감사합니다", "안녕히"],
            explanation: "만나서 (having met) + 반갑습니다 (I am glad). The reason comes first and the feeling last — the same verb-final order as every Korean sentence.",
          },
          {
            type: "listen", audio: "죄송합니다", prompt: "What does this mean?", choices: ["I’m sorry", "Thank you", "Excuse me", "It’s okay"], answer: "I’m sorry",
            explanation: "죄송합니다 = I’m sorry (formal). Both it and 감사합니다 end in 합니다, so listen to the first two syllables.",
          },
          {
            type: "fill", before: "Someone bumps into you and apologizes. You say: ", after: "", choices: ["괜찮아요", "감사합니다", "죄송합니다", "안녕하세요"], answer: "괜찮아요",
            translation: "It’s okay.", full: "괜찮아요",
            explanation: "괜찮아요 accepts an apology (“it’s okay”). Replying 죄송합니다 would mean YOU are apologizing.",
          },
          {
            type: "build", prompt: "Hello. I am Minsu.", answer: ["안녕하세요", "저는", "민수예요"], distractors: ["민수이에요", "저를"],
            explanation: "민수 ends in a vowel, so it takes 예요; a consonant-final name takes 이에요 (준 → 준이에요). 저를 is the object form — wrong role here.",
          },
          {
            type: "fill", before: "A: 학생이에요? B: ", after: ", 학생이에요.", choices: ["네", "아니요", "안녕히", "저"], answer: "네",
            translation: "A: Are you a student? B: Yes, I’m a student.", full: "네, 학생이에요.",
            explanation: "네 = yes, 아니요 = no. 아니요 followed by “I’m a student” would contradict itself.",
          },
        ],
      },
      {
        id: "u1-dialogue",
        type: "dialogue",
        title: "Roleplay: First Meeting",
        subtitle: "Meet a classmate at a language exchange",
        scenario: "You arrive at a Korean–English language exchange. A student named 지수 comes over to say hello. Introduce yourself as 민수.",
        npc: { name: "지수", role: "language-exchange partner" },
        lines: [
          { speaker: "npc", ko: "안녕하세요! 저는 지수예요.", en: "Hello! I’m Jisu." },
          {
            speaker: "you", mode: "build", task: "Say hello and introduce yourself as 민수.", en: "Hello. I’m Minsu.",
            answer: ["안녕하세요", "저는", "민수예요"], distractors: ["민수이에요", "저를"],
            explanation: "Greeting first, then 저는 (as for me) + 민수예요. 민수 ends in a vowel → 예요.",
          },
          { speaker: "npc", ko: "만나서 반갑습니다.", en: "Nice to meet you." },
          {
            speaker: "you", mode: "choose", task: "Return the greeting.", en: "Nice to meet you, too.",
            options: [
              { ko: "만나서 반갑습니다.", correct: true, why: "Mirroring the greeting is exactly what Koreans do — there’s no separate “you too.”" },
              { ko: "안녕히 계세요.", why: "That’s goodbye (said when YOU leave). The conversation just started." },
              { ko: "죄송합니다.", why: "That’s an apology. Nothing went wrong!" },
              { ko: "괜찮아요.", why: "괜찮아요 accepts an apology or declines an offer — it doesn’t answer “nice to meet you.”" },
            ],
          },
          { speaker: "npc", ko: "학생이에요?", en: "Are you a student?" },
          {
            speaker: "you", mode: "choose", task: "Say yes, you’re a student.", en: "Yes, I’m a student.",
            options: [
              { ko: "네, 학생이에요.", correct: true, why: "네 confirms, and 학생 ends in a consonant (ㅇ), so the copula is 이에요." },
              { ko: "아니요, 학생이에요.", why: "아니요 (no) contradicts “I’m a student” right after it." },
              { ko: "네, 학생예요.", why: "학생 ends in a consonant, so it needs 이에요. 예요 only follows vowels." },
              { ko: "네, 학생을 이에요.", why: "을 marks an object of an action. “To be X” attaches straight to the noun: 학생이에요." },
            ],
          },
        ],
      },
    ],
  },

  // ═════════════════════════════ UNIT 2 ═════════════════════════════
  {
    id: "u2",
    number: 2,
    title: "Identity, Existence & Basic SOV Sentences",
    description: "Say who and what things are (and aren’t), what exists and what you have, and frame sentences with 은/는 and 이/가.",
    glossary: [
      { ko: "제", en: "my (humble)", root: "저 (I) + 의 (possessive), contracted" },
      { ko: "제가", en: "I (subject form)", root: "저 + 가 → 제가 (irregular merge)" },
      { ko: "한국", en: "Korea", root: "韓國" },
      { ko: "미국", en: "the USA", root: "美國 (“beautiful country”)" },
      { ko: "민수", en: "Minsu (a given name)" },
      { ko: "물", en: "water" },
      { ko: "커피", en: "coffee" },
      { ko: "김치", en: "kimchi" },
      { ko: "가방", en: "bag" },
      { ko: "아니에요", en: "is not / am not", root: "아니다 (to not be) + 에요" },
      { ko: "이에요", en: "is / am / are (polite, after a consonant)" },
      { ko: "예요", en: "is / am / are (polite, after a vowel)" },
      { ko: "뭐예요", en: "what is (it)?", root: "뭐 (what) + 예요" },
      { ko: "누구예요", en: "who is (it)?", root: "누구 (who) + 예요" },
      { ko: "어디예요", en: "where is (it)?", root: "어디 (where) + 예요" },
    ],
    lessons: [
      {
        id: "u2-copula",
        title: "Identity: 이에요/예요 & 아니에요",
        subtitle: "“I am a student” / “I am not a doctor”",
        grammarNote: {
          title: "“To be X” glues straight onto the noun",
          points: [
            "Korean has no free-standing word for “is.” The copula 이다 attaches directly to the noun: 학생이에요 (is a student), 의사예요 (is a doctor).",
            "Choose by the noun’s last sound: consonant → 이에요, vowel → 예요. After a vowel, 이 + 에요 contracts to 예요 so two vowels don’t collide.",
            "The negative is a separate verb, 아니다 → 아니에요, and the noun takes the subject marker 이/가: 학생이 아니에요 (I’m not a student), 의사가 아니에요.",
            "Questions use exactly the same form with rising intonation: 학생이에요? (Are you a student?)",
            "Nationality = country + 사람 (person): 한국 사람 (Korean), 미국 사람 (American).",
            "Korean drops what context makes obvious. 학생이에요 alone already means “I’m a student” (or “you’re,” “she’s”) — 저는 is only needed to set the topic.",
          ],
          tables: [
            {
              title: "Copula forms",
              headers: ["Noun ends in", "Is (polite)", "Is not (polite)"],
              rows: [["Consonant: 학생", "학생이에요", "학생이 아니에요"], ["Vowel: 의사", "의사예요", "의사가 아니에요"]],
            },
          ],
          examples: [
            { ko: "저는 학생이에요.", en: "I am a student." },
            { ko: "저는 의사가 아니에요.", en: "I am not a doctor." },
            { ko: "이름이 뭐예요?", en: "What is your name?" },
            { ko: "미국 사람이에요.", en: "I’m American." },
          ],
          pitfalls: [
            "학생예요 is wrong — 학생 ends in ㅇ, a consonant. Look at the last block’s bottom slot, not how it sounds in English.",
            "“Not a student” is 학생이 아니에요, not 학생 아니이에요. 아니에요 is its own verb.",
          ],
        },
        vocab: [
          { ko: "학생", en: "student", root: "學生: 학 (study) + 생 (person)" },
          { ko: "선생님", en: "teacher", root: "先生 (one born before) + 님 (honorific)" },
          { ko: "의사", en: "doctor", root: "醫師: 의 (medicine) + 사 (master)" },
          { ko: "회사원", en: "office worker", root: "會社員: 회사 (company) + 원 (member)" },
          { ko: "한국 사람", en: "Korean (person)" },
          { ko: "미국 사람", en: "American (person)" },
          { ko: "이름", en: "name" },
          { ko: "친구", en: "friend", root: "親舊: 친 (close) + 구 (old)" },
          { ko: "뭐", en: "what" },
        ],
        questions: [
          {
            type: "fill", before: "저는 학생", after: ".", choices: ["이에요", "예요", "을", "는"], answer: "이에요",
            translation: "I am a student.", full: "저는 학생이에요.",
            explanation: "학생 ends in a consonant (ㅇ), so the copula is 이에요.",
          },
          {
            type: "fill", before: "제 친구는 의사", after: ".", choices: ["예요", "이에요", "가", "를"], answer: "예요",
            translation: "My friend is a doctor.", full: "제 친구는 의사예요.",
            explanation: "의사 ends in a vowel (ㅏ), so 이 + 에요 contracts to 예요.",
          },
          {
            type: "build", prompt: "I am not a teacher.", answer: ["저는", "선생님이", "아니에요"], distractors: ["선생님을", "예요"],
            explanation: "Negative identity: N이/가 아니에요. 선생님 ends in ㅁ → 이. The object marker 을 has no place here — nobody is acting on anything.",
          },
          {
            type: "listen", audio: "미국 사람이에요", prompt: "What do you hear?", choices: ["I’m American.", "I’m Korean.", "I’m a student.", "My friend is American."], answer: "I’m American.",
            explanation: "미국 (USA) + 사람 (person) + 이에요. Country + 사람 = nationality.",
          },
          {
            type: "fill", before: "A: 의사예요? B: 아니요, 의사", after: " 아니에요.", choices: ["가", "이", "는", "를"], answer: "가",
            translation: "A: Are you a doctor? B: No, I’m not a doctor.", full: "아니요, 의사가 아니에요.",
            explanation: "아니에요 takes the subject marker on the noun. 의사 ends in a vowel → 가.",
          },
          {
            type: "fill", before: "A: 이름이 ", after: "? B: 민수예요.", choices: ["뭐예요", "누구예요", "어디예요", "있어요"], answer: "뭐예요",
            translation: "A: What is your name? B: It’s Minsu.", full: "이름이 뭐예요?",
            explanation: "A name is a “what,” not a “who”: 이름이 뭐예요? 누구예요 asks who a person is.",
          },
        ],
      },
      {
        id: "u2-topic",
        title: "Topic 은/는 vs Subject 이/가",
        subtitle: "What the sentence is about vs what’s new",
        grammarNote: {
          title: "은/는 frames what’s known; 이/가 points at what’s new",
          points: [
            "은/는 marks the topic: “as for X…”. It sets the frame for the rest of the sentence, which is why introductions start with 저는.",
            "이/가 marks the grammatical subject — usually new information, the thing being identified, or the answer to “who?/what?”.",
            "Both follow the same sound rule as the copula: consonant → 은 / 이; vowel → 는 / 가. The consonant forms begin with a vowel so the final consonant can slide over (선생님은 → [선생니믄]).",
            "Rule of thumb for focus: the important part comes right BEFORE 이/가, and AFTER 은/는. 민수가 학생이에요 = “MINSU is the student.” 민수는 학생이에요 = “Minsu is a STUDENT.”",
            "Question words take 이/가, and so do their answers: 누가 학생이에요? — 민수가 학생이에요.",
            "Contrast uses 은/는 on both sides: 커피는 있어요. 차는 없어요. (Coffee, yes — tea, no.)",
            "Irregular merges: 저 + 가 → 제가; 누구 + 가 → 누가.",
          ],
          tables: [
            {
              title: "Particle choice by last sound",
              headers: ["Function", "After consonant", "After vowel"],
              rows: [["Topic", "책은", "사과는"], ["Subject", "책이", "사과가"]],
            },
          ],
          examples: [
            { ko: "저는 학생이에요.", en: "As for me, I’m a student." },
            { ko: "누가 선생님이에요?", en: "Who is the teacher?" },
            { ko: "제가 선생님이에요.", en: "I am the teacher. (answering who)" },
            { ko: "제 가족은 한국 사람이에요.", en: "My family is Korean." },
          ],
          pitfalls: [
            "Never 저가 or 누구가 — they always merge into 제가 and 누가.",
            "Answering “who?” with 저는 sounds like you’re dodging or contrasting. Use 제가.",
          ],
        },
        vocab: [
          { ko: "누구", en: "who" },
          { ko: "누가", en: "who (as subject)", root: "누구 + 가 → 누가" },
          { ko: "제", en: "my (humble)", root: "저 + 의 → 제" },
          { ko: "사람", en: "person" },
          { ko: "남자", en: "man", root: "男子" },
          { ko: "여자", en: "woman", root: "女子" },
          { ko: "가족", en: "family", root: "家族" },
        ],
        questions: [
          {
            type: "fill", before: "저", after: " 학생이에요.", choices: ["는", "은", "를", "가"], answer: "는",
            translation: "I am a student.", full: "저는 학생이에요.",
            explanation: "저 ends in a vowel → 는. The topic is “me,” and the rest of the sentence comments on it.",
          },
          {
            type: "fill", before: "선생님", after: " 한국 사람이에요.", choices: ["은", "는", "을", "를"], answer: "은",
            translation: "The teacher is Korean.", full: "선생님은 한국 사람이에요.",
            explanation: "선생님 ends in ㅁ → 은, said [선생니믄] by liaison.",
          },
          {
            type: "fill", before: "A: 누가 학생이에요? B: 민수", after: " 학생이에요.", choices: ["가", "는", "이", "를"], answer: "가",
            translation: "A: Who is the student? B: Minsu is the student.", full: "민수가 학생이에요.",
            explanation: "The answer to 누가 (who?) is new information → subject marker. 민수 ends in a vowel → 가.",
          },
          {
            type: "fill", before: "", after: " 의사예요. (answering “Who is the doctor?”)", choices: ["제가", "저는", "저가", "저를"], answer: "제가",
            translation: "I am the doctor.", full: "제가 의사예요.",
            explanation: "저 + 가 always merges into 제가. Because this answers “who?”, it must be the subject marker, not the topic.",
          },
          {
            type: "build", prompt: "My family is Korean.", answer: ["제", "가족은", "한국", "사람이에요"], distractors: ["가족을", "사람예요"],
            explanation: "제 (my) + 가족은 (family, topic) + 한국 사람이에요. 사람 ends in ㅁ → 이에요, never 예요.",
          },
          {
            type: "listen", audio: "누가 선생님이에요?", prompt: "What do you hear?", choices: ["Who is the teacher?", "Where is the teacher?", "Is the teacher Korean?", "What is the teacher’s name?"], answer: "Who is the teacher?",
            explanation: "누가 (who, subject) + 선생님이에요 (is the teacher). The question word takes the subject form.",
          },
        ],
      },
      {
        id: "u2-exist",
        title: "Existence & Possession: 있어요/없어요",
        subtitle: "“There is,” “I have,” and where things are",
        grammarNote: {
          title: "In Korean, “to have” is “to exist”",
          points: [
            "있다 = to exist / be located / have. 없다 = to not exist / not have. Polite forms: 있어요, 없어요.",
            "“I have time” is literally “time exists (for me)”: 저는 시간이 있어요. The thing you have is the SUBJECT (이/가), not an object (을/를).",
            "Location with 에: Place에 N이/가 있어요 = “There is N at the place” (introducing something new). N은/는 Place에 있어요 = “N is at the place” (talking about something known).",
            "에 marks a static location here — where something simply IS. (In Unit 3, 에서 marks where an action HAPPENS.)",
            "Position words go after the noun, then 에: 가방 안에 (inside the bag), 책상 위에 (on the desk), 집 옆에 (next to the house).",
            "있다 and 없다 build everyday adjectives: 맛 (taste) + 있다 = 맛있어요 (delicious); 맛없어요 (tastes bad); 재미있어요 (fun) / 재미없어요 (boring).",
            "Don’t confuse 없어요 (doesn’t exist) with 아니에요 (isn’t X). “I don’t have a car” = 차가 없어요. “It’s not a car” = 차가 아니에요.",
          ],
          tables: [
            {
              title: "Two sentence frames",
              headers: ["Frame", "Example", "Meaning"],
              rows: [["Place에 N이/가 있어요", "가방 안에 책이 있어요.", "There’s a book in the bag."], ["N은/는 Place에 있어요", "책은 가방 안에 있어요.", "The book is in the bag."]],
            },
          ],
          examples: [
            { ko: "시간이 있어요?", en: "Do you have time?" },
            { ko: "화장실이 어디에 있어요?", en: "Where is the restroom?" },
            { ko: "돈이 없어요.", en: "I don’t have money." },
            { ko: "김치가 맛있어요.", en: "The kimchi is delicious." },
          ],
          pitfalls: [
            "시간을 있어요 is wrong — 있어요 never takes 을/를.",
            "Answer “Do you have it?” with 네, 있어요 or 아니요, 없어요 — not 아니에요.",
          ],
        },
        vocab: [
          { ko: "있어요", en: "there is / have; is (located)", root: "있다 (to exist)" },
          { ko: "없어요", en: "there isn’t / don’t have", root: "없다 (to not exist)" },
          { ko: "시간", en: "time", root: "時間" },
          { ko: "돈", en: "money" },
          { ko: "화장실", en: "restroom", root: "化粧室 (“make-up room”)" },
          { ko: "어디", en: "where" },
          { ko: "집", en: "house, home" },
          { ko: "위", en: "top; on, above" },
          { ko: "안", en: "inside" },
          { ko: "옆", en: "side; next to" },
          { ko: "맛있어요", en: "it’s delicious", root: "맛 (taste) + 있다" },
          { ko: "재미있어요", en: "it’s fun / interesting", root: "재미 (fun) + 있다" },
        ],
        questions: [
          {
            type: "fill", before: "책", after: " 있어요.", choices: ["이", "가", "은", "을"], answer: "이",
            translation: "There is a book. / I have a book.", full: "책이 있어요.",
            explanation: "있어요 means “exists,” so the thing that exists is the subject. 책 ends in ㄱ → 이.",
          },
          {
            type: "build", prompt: "I have time.", answer: ["저는", "시간이", "있어요"], distractors: ["시간을", "아니에요"],
            explanation: "As for me (저는) + time (시간이, subject) + exists (있어요). The thing you have takes 이/가, not 을/를.",
          },
          {
            type: "listen", audio: "돈이 없어요", prompt: "What do you hear?", choices: ["I don’t have money.", "I have money.", "It’s not money.", "Where is the money?"], answer: "I don’t have money.",
            explanation: "돈이 (money, subject) + 없어요 (doesn’t exist). “It’s not money” would be 돈이 아니에요.",
          },
          {
            type: "fill", before: "화장실이 어디", after: " 있어요?", choices: ["에", "에서", "을", "는"], answer: "에",
            translation: "Where is the restroom?", full: "화장실이 어디에 있어요?",
            explanation: "에 marks where something IS. 에서 is for where an action HAPPENS (Unit 3). In speech the 에 is often dropped: 화장실이 어디 있어요?",
          },
          {
            type: "build", prompt: "There is a book in the bag.", answer: ["가방", "안에", "책이", "있어요"], alternatives: [["책이", "가방", "안에", "있어요"]], distractors: ["책을", "안에서"],
            explanation: "Place first: 가방 안에 (inside the bag), then the new thing with 이/가, then 있어요 last.",
          },
          {
            type: "fill", before: "A: 커피 있어요? B: 커피", after: " 없어요. 물은 있어요.", choices: ["는", "가", "를", "이"], answer: "는",
            translation: "A: Do you have coffee? B: Coffee, no. Water, yes.", full: "커피는 없어요. 물은 있어요.",
            explanation: "Contrast: coffee (no) vs water (yes). 은/는 marks both contrasted topics; 커피가 없어요 would just state a fact.",
          },
          {
            type: "listen", audio: "김치가 맛있어요", prompt: "What do you hear?", choices: ["The kimchi is delicious.", "There is no kimchi.", "I like kimchi.", "The kimchi is spicy."], answer: "The kimchi is delicious.",
            explanation: "김치가 (kimchi, subject) + 맛있어요 (taste + exists = delicious).",
          },
        ],
      },
      {
        id: "u2-dialogue",
        type: "dialogue",
        title: "Roleplay: Signing Up for Class",
        subtitle: "Answer the receptionist at a Korean language school",
        scenario: "You walk into a language school in Seoul to sign up. The receptionist asks a few questions. You are 민수, an office worker.",
        npc: { name: "직원", role: "receptionist" },
        lines: [
          { speaker: "npc", ko: "안녕하세요. 이름이 뭐예요?", en: "Hello. What is your name?" },
          {
            speaker: "you", mode: "build", task: "Say your name is 민수 (start with “my name”).", en: "My name is Minsu.",
            answer: ["제", "이름은", "민수예요"], alternatives: [["제", "이름이", "민수예요"]], distractors: ["이름을", "민수이에요"],
            explanation: "제 (my) + 이름은 (name, topic) + 민수예요. 민수 ends in a vowel → 예요. 이름이 also works.",
          },
          { speaker: "npc", ko: "학생이에요?", en: "Are you a student?" },
          {
            speaker: "you", mode: "choose", task: "Say no — you’re an office worker.", en: "No, I’m an office worker.",
            options: [
              { ko: "아니요, 회사원이에요.", correct: true, why: "아니요 rejects “student,” then 회사원 (ends in ㄴ) + 이에요." },
              { ko: "네, 회사원이에요.", why: "네 would confirm you ARE a student, then contradict it." },
              { ko: "아니요, 회사원예요.", why: "회사원 ends in a consonant (ㄴ), so it needs 이에요." },
              { ko: "아니요, 학생이에요.", why: "That says “No, I’m a student” — contradicting yourself." },
            ],
          },
          { speaker: "npc", ko: "한국 친구가 있어요?", en: "Do you have Korean friends?" },
          {
            speaker: "you", mode: "choose", task: "Say no, you don’t have any.", en: "No, I don’t.",
            options: [
              { ko: "아니요, 없어요.", correct: true, why: "The question is about existence (있어요?), so the negative answer is 없어요." },
              { ko: "아니요, 아니에요.", why: "아니에요 denies identity (“it isn’t X”). Not having something is 없어요." },
              { ko: "네, 없어요.", why: "네 agrees with “you have Korean friends,” then 없어요 contradicts it." },
              { ko: "아니요, 있어요.", why: "“No, I have them” contradicts itself." },
            ],
          },
        ],
      },
    ],
  },

  // ═════════════════════════════ UNIT 3 ═════════════════════════════
  {
    id: "u3",
    number: 3,
    title: "Everyday Actions & Present Tense (-아요/어요)",
    description: "Conjugate any regular verb, say what you do and where you do it, and switch between polite and formal speech.",
    glossary: [
      { ko: "살다", en: "to live (dictionary form)" },
      { ko: "먹다", en: "to eat (dictionary form)" },
      { ko: "공부하다", en: "to study (dictionary form)", root: "工夫 + 하다" },
      { ko: "마시다", en: "to drink (dictionary form)" },
      { ko: "오다", en: "to come (dictionary form)" },
      { ko: "가다", en: "to go (dictionary form)" },
      { ko: "쓰다", en: "to write; to use (dictionary form)" },
      { ko: "살아요", en: "live(s)", root: "살다: 살 + 아요" },
      { ko: "써요", en: "write(s); use(s)", root: "쓰다: ㅡ drops → 써요" },
      { ko: "밤", en: "night" },
      { ko: "좋습니다", en: "is good (formal)", root: "좋다 + 습니다" },
      { ko: "갑니다", en: "go(es) (formal)", root: "가다 + ㅂ니다" },
      { ko: "갑니까", en: "go? (formal question)", root: "가다 + ㅂ니까" },
      { ko: "삽니다", en: "live(s) (formal)", root: "살다: ㄹ drops + ㅂ니다" },
      { ko: "공부합니다", en: "study (formal)", root: "공부하다 + ㅂ니다" },
      { ko: "같이", en: "together", root: "said [가치]" },
      { ko: "뭐", en: "what" },
      { ko: "해요", en: "do(es) (polite)", root: "하다: 하 → 해요" },
      { ko: "한국어", en: "Korean (language)" },
      { ko: "도서관", en: "library", root: "圖書館" },
      { ko: "카페", en: "café" },
      { ko: "씨", en: "Mr./Ms. (polite, after a name)", root: "氏" },
    ],
    lessons: [
      {
        id: "u3-present",
        title: "Present Tense: -아요/어요",
        subtitle: "Vowel harmony picks the ending",
        grammarNote: {
          title: "The stem’s last vowel decides the ending",
          points: [
            "Verbs and adjectives are listed in dictionary form: stem + 다. 먹다 → stem 먹; 가다 → stem 가. You don’t say the 다 form in conversation — you attach an ending to the stem.",
            "Polite present (해요체) follows vowel harmony: if the stem’s LAST vowel is ㅏ or ㅗ (bright), add 아요; for any other vowel, add 어요. It’s the same bright/dark split built into the Hangul vowels.",
            "Consonant-final stems just add the ending: 살 + 아요 → 살아요; 먹 + 어요 → 먹어요 (said [머거요] by liaison).",
            "Vowel-final stems contract: ㅏ + 아 → ㅏ (가요); ㅗ + 아 → ㅘ (와요, 봐요); ㅜ + 어 → ㅝ (배워요); ㅣ + 어 → ㅕ (마셔요); ㅐ/ㅔ absorb 어 (보내요).",
            "ㅡ is the weakest vowel: it drops, and the vowel BEFORE it picks 아 or 어. 쓰다 → 써요; 바쁘다 → 바빠요; 예쁘다 → 예뻐요.",
            "하다 verbs are the one big irregular class: 하 → 해요. Every 하다 verb follows: 공부하다 → 공부해요, 일하다 → 일해요.",
            "One present form covers “I eat,” “I’m eating,” and often “I’ll eat (soon).” Context does the rest.",
          ],
          tables: [
            {
              title: "Contraction map",
              headers: ["Stem ends in", "Example", "Polite present"],
              rows: [["consonant, ㅏ/ㅗ", "살다, 좋다", "살아요, 좋아요"], ["consonant, other", "먹다, 읽다", "먹어요, 읽어요"], ["ㅏ", "가다, 자다", "가요, 자요"], ["ㅗ", "오다, 보다", "와요, 봐요"], ["ㅜ", "배우다, 주다", "배워요, 줘요"], ["ㅣ", "마시다, 기다리다", "마셔요, 기다려요"], ["ㅡ", "쓰다, 바쁘다", "써요, 바빠요"], ["하", "공부하다", "공부해요"]],
            },
          ],
          examples: [
            { ko: "살다 → 살아요", en: "live" },
            { ko: "먹다 → 먹어요", en: "eat" },
            { ko: "마시다 → 마셔요", en: "drink" },
            { ko: "공부하다 → 공부해요", en: "study" },
          ],
          pitfalls: [
            "Uncontracted 가아요, 마시어요, 공부하요 are never used — always contract.",
            "ㅂ and ㄷ stems can be irregular (덥다 → 더워요, 듣다 → 들어요). Practice them in the Drill Sandbox.",
          ],
        },
        vocab: [
          { ko: "가요", en: "go(es)", root: "가다: 가 + 아요 → 가요" },
          { ko: "와요", en: "come(s)", root: "오다: 오 + 아요 → 와요" },
          { ko: "먹어요", en: "eat(s)", root: "먹다 (to eat)" },
          { ko: "마셔요", en: "drink(s)", root: "마시다: 시 + 어요 → 셔요" },
          { ko: "봐요", en: "see / watch", root: "보다: 보 + 아요 → 봐요" },
          { ko: "공부해요", en: "study / studies", root: "공부하다 (工夫, effort + 하다)" },
          { ko: "자요", en: "sleep(s)", root: "자다 (to sleep)" },
          { ko: "배워요", en: "learn(s)", root: "배우다: 우 + 어요 → 워요" },
          { ko: "일해요", en: "work(s)", root: "일하다 (일 work + 하다)" },
        ],
        questions: [
          {
            type: "fill", before: "살다 (to live) → 살", after: "", choices: ["아요", "어요", "해요", "여요"], answer: "아요",
            translation: "I live", full: "살아요",
            explanation: "The stem 살 has ㅏ (bright) → 아요 → 살아요, said [사라요] by liaison.",
          },
          {
            type: "fill", before: "먹다 (to eat) → 먹", after: "", choices: ["어요", "아요", "해요", "여요"], answer: "어요",
            translation: "I eat", full: "먹어요",
            explanation: "The stem 먹 has ㅓ, not ㅏ/ㅗ → 어요 → 먹어요 [머거요].",
          },
          {
            type: "fill", before: "공부하다 (to study) → 공부", after: "", choices: ["해요", "하요", "하어요", "어요"], answer: "해요",
            translation: "I study", full: "공부해요",
            explanation: "하다 is the one big irregular: 하 → 해요. Every 하다 verb works the same (일하다 → 일해요).",
          },
          {
            type: "fill", before: "마시다 (to drink) → ", after: "", choices: ["마셔요", "마시어요", "마사요", "마셔어요"], answer: "마셔요",
            translation: "I drink", full: "마셔요",
            explanation: "마시 ends in ㅣ → 어요, and ㅣ + ㅓ contracts to ㅕ: 마셔요. Same: 기다리다 → 기다려요.",
          },
          {
            type: "fill", before: "오다 (to come) → ", after: "", choices: ["와요", "오아요", "와어요", "오요"], answer: "와요",
            translation: "I come", full: "와요",
            explanation: "오 has ㅗ → 아요, and ㅗ + ㅏ contracts to ㅘ: 와요. Same: 보다 → 봐요.",
          },
          {
            type: "fill", before: "쓰다 (to write) → ", after: "", choices: ["써요", "쓰어요", "싸요", "쓰요"], answer: "써요",
            translation: "I write", full: "써요",
            explanation: "ㅡ drops when 어요 attaches: 쓰 + 어요 → 써요. One-syllable ㅡ stems take 어 (크다 → 커요).",
          },
          {
            type: "listen", audio: "밤에 자요", prompt: "What do you hear?", choices: ["I sleep at night.", "I eat at night.", "I go at night.", "I study at night."], answer: "I sleep at night.",
            explanation: "밤 (night) + 에 (time: at) + 자요 (자 + 아요 → identical vowels merge).",
          },
        ],
      },
      {
        id: "u3-places",
        title: "Objects 을/를 & Places: 에 vs 에서",
        subtitle: "Subject – Object – Verb, and where things happen",
        grammarNote: {
          title: "에 is a point; 에서 is a stage",
          points: [
            "Korean is verb-final: Subject – Object – Verb. “I eat rice” = 저는 밥을 먹어요 (I rice eat).",
            "을/를 marks the object — the thing the verb acts on. Consonant → 을, vowel → 를: 밥을, 커피를.",
            "에 marks a point: a destination with movement verbs (학교에 가요 — go TO school), a static location with 있다/없다 (집에 있어요), and a time (아침에, 밤에).",
            "에서 marks the stage where an action takes place: 카페에서 커피를 마셔요 (I drink coffee AT the café). It also means “from”: 집에서 와요 (I come from home).",
            "Test: is something being DONE there? → 에서. Is it just going there or being there? → 에.",
            "Default order: Time – Place – Object – Verb. 저는 아침에 카페에서 커피를 마셔요.",
            "In casual speech, obvious particles are dropped (커피 마셔요), but learn them first — they tell you who did what.",
          ],
          tables: [
            {
              title: "에 or 에서?",
              headers: ["Use", "Particle", "Example"],
              rows: [["Going to / coming to", "에", "학교에 가요"], ["Being somewhere", "에", "집에 있어요"], ["Time", "에", "아침에 일어나요"], ["Doing something at", "에서", "도서관에서 공부해요"], ["Coming from", "에서", "회사에서 와요"]],
            },
          ],
          examples: [
            { ko: "저는 밥을 먹어요.", en: "I eat rice." },
            { ko: "학교에 가요.", en: "I go to school." },
            { ko: "카페에서 커피를 마셔요.", en: "I drink coffee at a café." },
            { ko: "도서관에서 책을 읽어요.", en: "I read books at the library." },
          ],
          pitfalls: [
            "학교를 가요 is heard in casual speech, but 학교에 가요 is the standard — destination = 에.",
            "회사에 일해요 is wrong: working is an action at a place → 회사에서 일해요.",
          ],
        },
        vocab: [
          { ko: "학교", en: "school", root: "學校: 학 (study) + 교 (school)" },
          { ko: "카페", en: "café" },
          { ko: "도서관", en: "library", root: "圖書館: 도서 (books) + 관 (building)" },
          { ko: "식당", en: "restaurant", root: "食堂: 식 (eat) + 당 (hall)" },
          { ko: "회사", en: "company, office", root: "會社" },
          { ko: "커피", en: "coffee" },
          { ko: "영화", en: "movie", root: "映畫: 영 (reflect) + 화 (picture)" },
          { ko: "읽어요", en: "read(s)", root: "읽다 (to read)" },
          { ko: "만나요", en: "meet(s)", root: "만나다: 나 + 아요 → 나요" },
        ],
        questions: [
          {
            type: "build", prompt: "I eat rice.", answer: ["저는", "밥을", "먹어요"], distractors: ["밥이", "마셔요"],
            explanation: "S–O–V: 저는 → 밥을 (object; 밥 ends in ㅂ → 을) → 먹어요 last.",
          },
          {
            type: "fill", before: "우유", after: " 마셔요.", choices: ["를", "을", "는", "가"], answer: "를",
            translation: "I drink milk.", full: "우유를 마셔요.",
            explanation: "우유 ends in a vowel → 를. 을 is for consonant-final nouns: 물을 마셔요.",
          },
          {
            type: "fill", before: "저는 학교", after: " 가요.", choices: ["에", "에서", "을", "는"], answer: "에",
            translation: "I go to school.", full: "저는 학교에 가요.",
            explanation: "A destination with a movement verb takes 에 — the endpoint of the motion.",
          },
          {
            type: "fill", before: "도서관", after: " 책을 읽어요.", choices: ["에서", "에", "을", "이"], answer: "에서",
            translation: "I read books at the library.", full: "도서관에서 책을 읽어요.",
            explanation: "Reading is an action happening at the library → 에서 (the stage where it happens).",
          },
          {
            type: "build", prompt: "I drink coffee at a café.", answer: ["카페에서", "커피를", "마셔요"], alternatives: [["커피를", "카페에서", "마셔요"]], distractors: ["카페에", "커피가"],
            explanation: "Place of action → 카페에서; object → 커피를; verb last.",
          },
          {
            type: "listen", audio: "식당에서 친구를 만나요", prompt: "What do you hear?", choices: ["I meet a friend at a restaurant.", "I go to a restaurant with a friend.", "My friend is at the restaurant.", "I eat at a restaurant."], answer: "I meet a friend at a restaurant.",
            explanation: "식당에서 (at the restaurant — action) + 친구를 (friend, object) + 만나요 (meet).",
          },
          {
            type: "fill", before: "저는 회사", after: " 일해요.", choices: ["에서", "에", "를", "가"], answer: "에서",
            translation: "I work at a company.", full: "저는 회사에서 일해요.",
            explanation: "Working is an action at a place → 에서. 회사에 가요 (going there) would use 에.",
          },
        ],
      },
      {
        id: "u3-formal",
        title: "Polite 해요체 vs Formal 합니다체",
        subtitle: "Two ways to be respectful — and a peek at 반말",
        grammarNote: {
          title: "The verb ending encodes your relationship with the listener",
          points: [
            "Korean marks politeness in the verb ending. The same sentence changes its ending depending on who you’re talking to.",
            "해요체 (polite, -아요/어요): the everyday default with strangers, coworkers, shop staff, and anyone older. Warm but respectful.",
            "합니다체 (formal, -ㅂ니다/-습니다): news, announcements, presentations, interviews, the military, and set phrases (감사합니다). Crisp and official.",
            "Formal endings follow the stem’s last sound: vowel stem + ㅂ니다 (가 → 갑니다, 하 → 합니다); consonant stem + 습니다 (먹 → 먹습니다). ㄹ stems drop ㄹ and take ㅂ니다 (살 → 삽니다).",
            "Formal questions swap 다 for 까: 갑니까? 먹습니까? The copula becomes 입니다 / 입니까.",
            "Preview — 반말 (casual): close friends your age and younger people. It’s just 해요체 minus 요: 가요 → 가, 먹어요 → 먹어. Don’t use it with strangers.",
            "Pronouns shift too: 저 (humble I) goes with 해요체/합니다체; 나 (plain I) goes with 반말.",
          ],
          tables: [
            {
              title: "Same verb, three levels",
              headers: ["Dictionary", "Formal", "Polite", "Casual"],
              rows: [["가다", "갑니다", "가요", "가"], ["먹다", "먹습니다", "먹어요", "먹어"], ["살다", "삽니다", "살아요", "살아"], ["학생이다", "학생입니다", "학생이에요", "학생이야"]],
            },
          ],
          examples: [
            { ko: "날씨가 좋습니다.", en: "The weather is good. (formal)" },
            { ko: "어디에 갑니까?", en: "Where are you going? (formal)" },
            { ko: "저는 학생입니다.", en: "I am a student. (formal)" },
            { ko: "매일 공부해요.", en: "I study every day. (polite)" },
          ],
          pitfalls: [
            "입니다 is pronounced [임니다] and 합니다 [함니다] — nasalization from Unit 1.",
            "Don’t mix levels in one sentence: 저는 학생이야 sounds off (humble 저 + casual ending).",
          ],
        },
        vocab: [
          { ko: "입니다", en: "is / am / are (formal)", root: "이다 (to be) + ㅂ니다" },
          { ko: "날씨", en: "weather" },
          { ko: "좋아요", en: "is good; OK!", root: "좋다 (to be good)" },
          { ko: "지금", en: "now", root: "只今" },
          { ko: "매일", en: "every day", root: "每日" },
          { ko: "같이", en: "together", ex: "said [가치] — ㅌ + 이 → ㅊ" },
          { ko: "바빠요", en: "is busy", root: "바쁘다: ㅡ drops → 바빠요" },
          { ko: "피곤해요", en: "is tired", root: "疲困 + 하다" },
        ],
        questions: [
          {
            type: "fill", before: "A news anchor says: 날씨가 좋", after: ".", choices: ["습니다", "아요", "아", "ㅂ니다"], answer: "습니다",
            translation: "The weather is good.", full: "날씨가 좋습니다.",
            explanation: "Broadcast = 합니다체. 좋 ends in a consonant → 습니다. ㅂ니다 attaches only to vowel-final stems.",
          },
          {
            type: "fill", before: "가다 → formal: ", after: "", choices: ["갑니다", "가습니다", "갑니까", "가요"], answer: "갑니다",
            translation: "go (formal statement)", full: "갑니다",
            explanation: "가 ends in a vowel → ㅂ joins the stem as a final: 갑니다. 갑니까 is the question form.",
          },
          {
            type: "fill", before: "At a job interview: 저는 학생", after: ".", choices: ["입니다", "이에요", "이야", "야"], answer: "입니다",
            translation: "I am a student.", full: "저는 학생입니다.",
            explanation: "Interviews call for 합니다체: the copula becomes 입니다 (polite 이에요, casual 이야).",
          },
          {
            type: "fill", before: "Formal question — “Where are you going?”: 어디에 ", after: "?", choices: ["갑니까", "갑니다", "가습니까", "가요"], answer: "갑니까",
            translation: "Where are you going? (formal)", full: "어디에 갑니까?",
            explanation: "Formal questions replace 다 with 까: 갑니다 → 갑니까.",
          },
          {
            type: "listen", audio: "매일 공부합니다", prompt: "What do you hear?", choices: ["I study every day.", "I work every day.", "I study now.", "I studied yesterday."], answer: "I study every day.",
            explanation: "매일 (every day) + 공부합니다 (formal of 공부하다), said [공부함니다].",
          },
          {
            type: "build", prompt: "To a coworker (polite): Where are you going?", answer: ["어디", "가요?"], distractors: ["가?", "갑니다"],
            explanation: "해요체 is the default with coworkers. In 해요체 a question looks exactly like a statement; only the rising intonation changes.",
          },
          {
            type: "fill", before: "살다 → formal: ", after: "", choices: ["삽니다", "살습니다", "살니다", "사습니다"], answer: "삽니다",
            translation: "live (formal)", full: "삽니다",
            explanation: "ㄹ drops before ㅂ, ㄴ, and ㅅ. 살 → 사 + ㅂ니다 → 삽니다.",
          },
        ],
      },
      {
        id: "u3-dialogue",
        type: "dialogue",
        title: "Roleplay: Running Into a Classmate",
        subtitle: "Where are you going? What are you doing?",
        scenario: "Walking across campus, you bump into your classmate 준. You’re heading to the library to study Korean.",
        npc: { name: "준", role: "classmate" },
        lines: [
          { speaker: "npc", ko: "민수 씨! 어디 가요?", en: "Minsu! Where are you going?" },
          {
            speaker: "you", mode: "build", task: "Say you’re going to the library.", en: "I’m going to the library.",
            answer: ["도서관에", "가요"], distractors: ["도서관에서", "도서관을"],
            explanation: "Destination of a movement verb → 에. 에서 would mark where an action happens.",
          },
          { speaker: "npc", ko: "도서관에서 뭐 해요?", en: "What do you do at the library?" },
          {
            speaker: "you", mode: "choose", task: "Say you study Korean.", en: "I study Korean.",
            options: [
              { ko: "한국어를 공부해요.", correct: true, why: "Korean is what you study → object marker 를 (한국어 ends in a vowel)." },
              { ko: "한국어가 공부해요.", why: "이/가 would make Korean the one doing the studying." },
              { ko: "한국어를 공부하요.", why: "하다 verbs always become 해요: 공부해요." },
              { ko: "한국어에서 공부해요.", why: "에서 marks a place. Korean isn’t a location." },
            ],
          },
          { speaker: "npc", ko: "저는 지금 카페에 가요. 같이 가요?", en: "I’m going to a café now. Want to go together?" },
          {
            speaker: "you", mode: "choose", task: "Politely decline — you’re busy now.", en: "No, I’m busy right now.",
            options: [
              { ko: "아니요, 지금 바빠요.", correct: true, why: "바쁘다: ㅡ drops and the ㅏ before it picks 아 → 바빠요." },
              { ko: "아니요, 지금 바쁘어요.", why: "ㅡ never survives before 어요 — it drops: 바빠요." },
              { ko: "네, 지금 바빠요.", why: "네 accepts the invitation, then “I’m busy” contradicts it." },
              { ko: "아니요, 지금 바빠.", why: "That’s 반말 — too casual unless 준 is a close friend your age." },
            ],
          },
        ],
      },
    ],
  },

  // ═════════════════════════════ UNIT 4 ═════════════════════════════
  {
    id: "u4",
    number: 4,
    title: "Two Number Systems, Counters & Shopping",
    description: "Count with native and Sino-Korean numbers, use counters, ask prices, and order what you want.",
    glossary: [
      { ko: "이십삼", en: "twenty-three (Sino-Korean)" },
      { ko: "삼천", en: "three thousand", root: "삼 (3) + 천 (1,000)" },
      { ko: "삼천오백", en: "3,500", root: "삼천 (3,000) + 오백 (500)" },
      { ko: "삼백오십", en: "350", root: "삼백 (300) + 오십 (50)" },
      { ko: "오백삼천", en: "(not a number — big units come first: 삼천오백)" },
      { ko: "오천", en: "five thousand" },
      { ko: "오백", en: "five hundred" },
      { ko: "오만", en: "fifty thousand", root: "오 (5) + 만 (10,000)" },
      { ko: "삼만", en: "thirty thousand" },
      { ko: "이천", en: "two thousand" },
      { ko: "공일공", en: "010 (phone prefix)", root: "공 (zero, used in phone numbers)" },
      { ko: "공", en: "zero (in phone numbers)" },
      { ko: "원이에요", en: "is … won", root: "원 (won) + 이에요" },
      { ko: "분이세요", en: "how many people are you? (honorific)", root: "분 (honorific counter for people) + 이세요" },
      { ko: "몇", en: "how many; what number" },
      { ko: "맥주", en: "beer", root: "麥酒: 맥 (barley) + 주 (alcohol)" },
      { ko: "물", en: "water" },
      { ko: "사과", en: "apple" },
      { ko: "학생", en: "student" },
      { ko: "드릴까요", en: "shall I give you? (humble)", root: "드리다 (humble 주다) + ㄹ까요" },
      { ko: "드시고", en: "eating/drinking (honorific) and…", root: "드시다 (honorific 먹다/마시다) + 고" },
      { ko: "가져가세요", en: "(you) take it away (honorific)", root: "가져가다 (to take away) + 세요" },
      { ko: "가져갈게요", en: "I’ll take it to go", root: "가져가다 + ㄹ게요 (I will — a decision)" },
      { ko: "아이스", en: "iced" },
      { ko: "돼요", en: "is possible / works", root: "되다: 되 + 어요 → 돼요" },
      { ko: "되요", en: "(misspelling of 돼요)" },
      { ko: "너무", en: "too; very" },
      { ko: "만", en: "ten thousand" },
    ],
    lessons: [
      {
        id: "u4-sino",
        title: "Sino-Korean Numbers: 일, 이, 삼",
        subtitle: "Money, phone numbers, dates — and counting in 만",
        grammarNote: {
          title: "Sino-Korean numbers build like a calculator",
          points: [
            "Korean has two number systems. Sino-Korean numbers (from Chinese) are used for money, phone numbers, dates and months, minutes, floors, addresses, and math — measured or abstract quantities.",
            "Digits: 일 이 삼 사 오 육 칠 팔 구 십 (1–10). Then multiply-then-add, exactly like reading the digits: 십일 (10+1 = 11), 이십 (2×10 = 20), 이십삼 (2×10+3 = 23), 구십구 (99).",
            "Place values: 백 (100), 천 (1,000), 만 (10,000). The 1 is dropped before them: 백 not 일백; 천 not 일천; 만 not 일만.",
            "The big mechanism: Korean groups large numbers by 만 (10,000), not by thousands. 50,000 = 오만 (5 × 10,000); 100,000 = 십만 (10 × 10,000). Prices in Korea are full of 만.",
            "Phone numbers are read digit by digit, with 공 for zero: 010 = 공일공.",
            "Months add 월: 일월, 이월… Two spellings change for smoother sound: 6월 = 유월, 10월 = 시월.",
            "Price questions: 얼마예요? (How much is it?) Answer: number + 원이에요 — 오천 원이에요 (It’s 5,000 won).",
          ],
          tables: [
            {
              title: "Sino-Korean digits",
              headers: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
              rows: [["일", "이", "삼", "사", "오", "육", "칠", "팔", "구", "십"]],
            },
            {
              title: "Big numbers",
              headers: ["Number", "Korean", "How"],
              rows: [["100", "백", "—"], ["1,000", "천", "—"], ["3,500", "삼천오백", "3×1,000 + 5×100"], ["10,000", "만", "—"], ["12,000", "만 이천", "1×10,000 + 2×1,000"], ["50,000", "오만", "5×10,000"], ["100,000", "십만", "10×10,000"]],
            },
          ],
          examples: [
            { ko: "이십삼", en: "23" },
            { ko: "삼천오백 원", en: "3,500 won" },
            { ko: "만 이천 원이에요.", en: "It’s 12,000 won." },
            { ko: "공일공", en: "010 (phone prefix)" },
          ],
          pitfalls: [
            "50,000 is 오만, not 오십천. Think in blocks of four zeros.",
            "육 changes sound in compounds: 십육 is said [심뉵]. Trust the audio.",
          ],
        },
        vocab: [
          { ko: "일", en: "one (Sino-Korean)" },
          { ko: "이", en: "two (Sino-Korean)" },
          { ko: "삼", en: "three (Sino-Korean)" },
          { ko: "사", en: "four (Sino-Korean)" },
          { ko: "오", en: "five (Sino-Korean)" },
          { ko: "육", en: "six (Sino-Korean)" },
          { ko: "칠", en: "seven (Sino-Korean)" },
          { ko: "팔", en: "eight (Sino-Korean)" },
          { ko: "구", en: "nine (Sino-Korean)" },
          { ko: "십", en: "ten (Sino-Korean)" },
          { ko: "백", en: "hundred", root: "百" },
          { ko: "천", en: "thousand", root: "千" },
          { ko: "만", en: "ten thousand", root: "萬" },
          { ko: "원", en: "won (currency)", root: "圓" },
          { ko: "얼마예요", en: "how much is it?", root: "얼마 (how much) + 예요" },
        ],
        questions: [
          {
            type: "fill", before: "23 = 이십", after: "", choices: ["삼", "사", "셋", "이"], answer: "삼",
            translation: "twenty-three", full: "이십삼",
            explanation: "이 (2) × 십 (10) + 삼 (3) = 이십삼. 셋 is the native-Korean three — wrong system.",
          },
          {
            type: "fill", before: "5,000 won = ", after: " 원", choices: ["오천", "오백", "오만", "다섯천"], answer: "오천",
            translation: "five thousand won", full: "오천 원",
            explanation: "오 (5) × 천 (1,000). Money always uses Sino-Korean numbers, so 다섯천 can’t exist.",
          },
          {
            type: "listen", audio: "만 원", prompt: "How much do you hear?", choices: ["10,000 won", "1,000 won", "100,000 won", "100 won"], answer: "10,000 won",
            explanation: "만 = 10,000 on its own (the 1 is dropped). 천 = 1,000; 십만 = 100,000; 백 = 100.",
          },
          {
            type: "fill", before: "50,000 = ", after: "", choices: ["오만", "오십천", "오천", "오십만"], answer: "오만",
            translation: "fifty thousand", full: "오만",
            explanation: "Korean counts large numbers in blocks of 만 (10,000): 50,000 = 5 × 만 = 오만. 오십만 would be 500,000.",
          },
          {
            type: "build", prompt: "It is 3,500 won.", answer: ["삼천오백", "원이에요"], distractors: ["오백삼천", "삼백오십", "원예요"],
            explanation: "삼천 (3,000) + 오백 (500) = 삼천오백, written as one word — numbers only get a space at each 만 block (만 이천). Big unit first, like reading digits left to right. 원 ends in a consonant → 이에요.",
          },
          {
            type: "listen", audio: "얼마예요?", prompt: "What does this mean?", choices: ["How much is it?", "What is it?", "Where is it?", "How many are there?"], answer: "How much is it?",
            explanation: "얼마 (how much) + 예요. 뭐예요 = what is it; 어디예요 = where is it.",
          },
          {
            type: "fill", before: "Phone prefix 010 is read: ", after: "", choices: ["공일공", "일십", "공십", "영십"], answer: "공일공",
            translation: "zero-one-zero", full: "공일공",
            explanation: "Phone numbers are read digit by digit, and zero is 공. 십 would read 010 as “ten.”",
          },
        ],
      },
      {
        id: "u4-native",
        title: "Native Korean Numbers & Counters",
        subtitle: "하나, 둘, 셋 — plus 개, 명, 잔, 병",
        grammarNote: {
          title: "Native numbers count things — and shrink before counters",
          points: [
            "Native Korean numbers count objects and people (with counters), ages (살), and hours (시). They go up to 99: 하나 둘 셋 넷 다섯 여섯 일곱 여덟 아홉 열, then 스물 (20), 서른 (30)…",
            "Korean counts with a counter word, like English “two CUPS of coffee” — but for everything. Order: Noun + number + counter. 커피 두 잔 (coffee two cups), 학생 세 명 (students three people).",
            "Before a counter, five numbers shorten: 하나 → 한, 둘 → 두, 셋 → 세, 넷 → 네, 스물 → 스무. So 한 개, 두 명, 세 잔, 네 병, 스무 살.",
            "Core counters: 개 (general things), 명 (people), 잔 (cups/glasses), 병 (bottles). Polite counter for people: 분 — a restaurant host asks 몇 분이세요? (How many are you?)",
            "몇 + counter asks “how many”: 몇 개? 몇 명? 몇 잔?",
            "Rule of thumb: counting items with a counter → native. Money, phone numbers, minutes, dates → Sino-Korean. 커피 두 잔 (2 cups) costs 팔천 원 (8,000 won) — both systems in one breath.",
          ],
          tables: [
            {
              title: "Native numbers and their counter forms",
              headers: ["#", "Number", "Before counter"],
              rows: [["1", "하나", "한"], ["2", "둘", "두"], ["3", "셋", "세"], ["4", "넷", "네"], ["5", "다섯", "다섯"], ["6", "여섯", "여섯"], ["7", "일곱", "일곱"], ["8", "여덟", "여덟"], ["9", "아홉", "아홉"], ["10", "열", "열"], ["20", "스물", "스무"]],
            },
            {
              title: "Counters",
              headers: ["Counter", "Used for", "Example"],
              rows: [["개", "things", "사과 세 개"], ["명", "people", "학생 두 명"], ["분", "people (polite)", "몇 분이세요?"], ["잔", "cups, glasses", "커피 한 잔"], ["병", "bottles", "물 네 병"]],
            },
          ],
          examples: [
            { ko: "사과 한 개", en: "one apple" },
            { ko: "커피 두 잔", en: "two cups of coffee" },
            { ko: "물 세 병", en: "three bottles of water" },
            { ko: "학생 네 명", en: "four students" },
          ],
          pitfalls: [
            "하나 개 and 둘 잔 are wrong — always shorten before a counter: 한 개, 두 잔.",
            "Don’t count items with Sino numbers: 커피 이 잔 is wrong; it’s 커피 두 잔.",
          ],
        },
        vocab: [
          { ko: "하나", en: "one (native)" },
          { ko: "둘", en: "two (native)" },
          { ko: "셋", en: "three (native)" },
          { ko: "넷", en: "four (native)" },
          { ko: "다섯", en: "five (native)" },
          { ko: "여섯", en: "six (native)" },
          { ko: "일곱", en: "seven (native)" },
          { ko: "여덟", en: "eight (native)", ex: "said [여덜]" },
          { ko: "아홉", en: "nine (native)" },
          { ko: "열", en: "ten (native)" },
          { ko: "개", en: "counter: things", root: "個" },
          { ko: "명", en: "counter: people", root: "名" },
          { ko: "잔", en: "counter: cups, glasses", root: "盞" },
          { ko: "병", en: "counter: bottles; bottle", root: "甁" },
          { ko: "몇", en: "how many" },
        ],
        questions: [
          {
            type: "fill", before: "사과 ", after: " 개", choices: ["한", "하나", "일", "첫"], answer: "한",
            translation: "one apple", full: "사과 한 개",
            explanation: "Counting things → native number, and 하나 shortens to 한 before a counter.",
          },
          {
            type: "fill", before: "커피 두 ", after: "", choices: ["잔", "병", "명", "개"], answer: "잔",
            translation: "two cups of coffee", full: "커피 두 잔",
            explanation: "잔 counts cups and glasses. 병 is bottles, 명 is people.",
          },
          {
            type: "build", prompt: "Three bottles of water.", answer: ["물", "세", "병"], distractors: ["셋", "삼"],
            explanation: "Noun + number + counter. 셋 shortens to 세 before a counter; 삼 is Sino-Korean and isn’t used for counting items.",
          },
          {
            type: "listen", audio: "학생 네 명", prompt: "What do you hear?", choices: ["four students", "three students", "four teachers", "fourteen students"], answer: "four students",
            explanation: "학생 (student) + 네 (4, short form of 넷) + 명 (people counter).",
          },
          {
            type: "fill", before: "A: 몇 분이세요? B: ", after: " 명이에요.", choices: ["두", "둘", "이", "두개"], answer: "두",
            translation: "A: How many in your party? B: Two people.", full: "두 명이에요.",
            explanation: "둘 → 두 before the counter 명. The host uses polite 분; you answer about yourselves with plain 명.",
          },
          {
            type: "fill", before: "Native or Sino? 30,000 won = ", after: "", choices: ["삼만 원", "서른만 원", "셋만 원", "세만 원"], answer: "삼만 원",
            translation: "thirty thousand won", full: "삼만 원",
            explanation: "Money always uses Sino-Korean numbers: 삼 (3) × 만 (10,000).",
          },
          {
            type: "listen", audio: "맥주 다섯 병", prompt: "What do you hear?", choices: ["five bottles of beer", "five glasses of beer", "four bottles of beer", "five beers and water"], answer: "five bottles of beer",
            explanation: "맥주 (beer) + 다섯 (5) + 병 (bottles). Glasses would be 잔.",
          },
        ],
      },
      {
        id: "u4-shopping",
        title: "Shopping: 얼마예요? & 주세요",
        subtitle: "This, that, how much — and please give me",
        grammarNote: {
          title: "N + number + counter + 주세요 orders anything",
          points: [
            "주세요 = please give (me): 주다 (to give) + 세요 (honorific request). Put what you want in front: 커피 주세요; with quantity: 커피 두 잔 주세요.",
            "In requests, the object marker is usually dropped: 이거 주세요 rather than 이거를 주세요.",
            "Price: N 얼마예요? → 이거 얼마예요? (How much is this?) Answer with Sino-Korean + 원이에요.",
            "This / that: 이거 (near me), 그거 (near you), 저거 (over there, away from both). The 이/그/저 system works for places too: 여기 (here), 거기 (there by you), 저기 (over there).",
            "Shop phrases: 어서 오세요 (Welcome — staff greeting), 여기 있어요 (Here you are), 카드 돼요? (Can I pay by card?), 너무 비싸요 (It’s too expensive).",
            "돼요 comes from 되다 (to become / to work out): 되 + 어요 → 돼요 (ㅚ + ㅓ → ㅙ). 되요 is a very common misspelling.",
            "Staff speak to you with honorifics: 뭐 드릴까요? (What can I get you?), 드세요 (please eat/drink). You don’t use honorifics about yourself.",
          ],
          tables: [
            {
              title: "이 · 그 · 저",
              headers: ["", "Near me", "Near you", "Over there"],
              rows: [["Thing", "이거", "그거", "저거"], ["Place", "여기", "거기", "저기"]],
            },
          ],
          examples: [
            { ko: "이거 얼마예요?", en: "How much is this?" },
            { ko: "아메리카노 두 잔 주세요.", en: "Two Americanos, please." },
            { ko: "여기 있어요.", en: "Here you are." },
            { ko: "카드 돼요?", en: "Can I pay by card?" },
          ],
          pitfalls: [
            "저거 (that over there) and 저 (I) look alike — 저거 always has 거.",
            "커피 두 개 주세요 is understood but sounds off; drinks in cups take 잔.",
          ],
        },
        vocab: [
          { ko: "주세요", en: "please give me", root: "주다 (to give) + 세요" },
          { ko: "이거", en: "this (thing)", root: "이 (this) + 거 (thing)" },
          { ko: "그거", en: "that (near you)" },
          { ko: "저거", en: "that (over there)" },
          { ko: "여기", en: "here" },
          { ko: "어서 오세요", en: "welcome (shop greeting)" },
          { ko: "여기 있어요", en: "here you are" },
          { ko: "비싸요", en: "is expensive", root: "비싸다" },
          { ko: "싸요", en: "is cheap", root: "싸다" },
          { ko: "카드", en: "(credit) card" },
          { ko: "돼요", en: "it works / it’s possible", root: "되다: 되 + 어요 → 돼요" },
          { ko: "아메리카노", en: "Americano" },
          { ko: "맥주", en: "beer", root: "麥酒" },
        ],
        questions: [
          {
            type: "listen", audio: "이거 얼마예요?", prompt: "What do you hear?", choices: ["How much is this?", "What is this?", "How much is that over there?", "Give me this, please."], answer: "How much is this?",
            explanation: "이거 (this, near me) + 얼마예요 (how much is it).",
          },
          {
            type: "build", prompt: "Two Americanos, please.", answer: ["아메리카노", "두", "잔", "주세요"], distractors: ["둘", "병"],
            explanation: "Noun + number + counter + 주세요. 둘 shortens to 두 before 잔.",
          },
          {
            type: "fill", before: "Pointing at an item right next to the shopkeeper: ", after: " 얼마예요?", choices: ["그거", "이거", "저거", "저"], answer: "그거",
            translation: "How much is that (by you)?", full: "그거 얼마예요?",
            explanation: "그 = near the listener. 이 = near you; 저 = far from both. 저 alone means “I.”",
          },
          {
            type: "fill", before: "사과 세 개 ", after: ".", choices: ["주세요", "있어요", "이에요", "얼마예요"], answer: "주세요",
            translation: "Three apples, please.", full: "사과 세 개 주세요.",
            explanation: "Requests end in 주세요 (please give). 있어요 would just say “there are three apples.”",
          },
          {
            type: "listen", audio: "여기 있어요", prompt: "What does this mean?", choices: ["Here you are.", "It’s over here.", "I’m here.", "Is it here?"], answer: "Here you are.",
            explanation: "여기 (here) + 있어요 (it is / exists) = “Here it is” — said when handing something over.",
          },
          {
            type: "fill", before: "A: 카드 돼요? B: 네, ", after: ".", choices: ["돼요", "되요", "있어요", "주세요"], answer: "돼요",
            translation: "A: Can I pay by card? B: Yes, you can.", full: "네, 돼요.",
            explanation: "되다 → 되 + 어요 → ㅚ + ㅓ contracts to ㅙ: 돼요. 되요 is a misspelling, even though it sounds the same.",
          },
          {
            type: "build", prompt: "It’s too expensive.", answer: ["너무", "비싸요"], distractors: ["비싸어요", "싸요"],
            explanation: "너무 (too) + 비싸요 (비싸 + 아요, identical vowels merge). 싸요 means cheap — the opposite.",
          },
        ],
      },
      {
        id: "u4-dialogue",
        type: "dialogue",
        title: "Roleplay: Ordering at a Café",
        subtitle: "Order drinks, take them to go, and pay by card",
        scenario: "You’re at a café in Seoul ordering for yourself and a friend. You want two iced Americanos to go, and you want to pay by card.",
        npc: { name: "직원", role: "barista" },
        lines: [
          { speaker: "npc", ko: "어서 오세요. 뭐 드릴까요?", en: "Welcome. What can I get you?" },
          {
            speaker: "you", mode: "build", task: "Order two iced Americanos.", en: "Two iced Americanos, please.",
            answer: ["아이스", "아메리카노", "두", "잔", "주세요"], distractors: ["둘", "병"],
            explanation: "Noun (아이스 아메리카노) + number (두) + counter (잔) + 주세요.",
          },
          { speaker: "npc", ko: "드시고 가세요? 가져가세요?", en: "For here, or to go?" },
          {
            speaker: "you", mode: "choose", task: "Say you’ll take them to go.", en: "I’ll take them to go.",
            options: [
              { ko: "가져갈게요.", correct: true, why: "-ㄹ게요 = “I’ll (do it)” — announcing your decision. You’ll learn it properly in a later unit; for now it’s a café chunk." },
              { ko: "가져가세요.", why: "-세요 is honorific — that’s how the barista speaks to YOU. You never honor yourself." },
              { ko: "여기 있어요.", why: "That means “Here you are” — said while handing something over." },
              { ko: "괜찮아요.", why: "“It’s fine / no thanks” doesn’t answer “here or to go?”" },
            ],
          },
          { speaker: "npc", ko: "만 이천 원이에요.", en: "That’s 12,000 won." },
          {
            speaker: "you", mode: "choose", task: "Ask if you can pay by card.", en: "Can I pay by card?",
            options: [
              { ko: "카드 돼요?", correct: true, why: "돼요 = “it works.” 카드 돼요? = “Does card work?” — the everyday way to ask." },
              { ko: "카드 되요?", why: "Sounds identical, but the spelling is wrong: 되 + 어요 contracts to 돼요." },
              { ko: "카드 주세요.", why: "That asks the barista to give YOU a card." },
              { ko: "카드 얼마예요?", why: "That asks how much a card costs." },
            ],
          },
        ],
      },
    ],
  },

  // ═════════════════════════════ UNIT 5 ═════════════════════════════
  {
    id: "u5",
    number: 5,
    title: "Time, Days & Past Tense (-았어요/었어요)",
    description: "Tell the time with two number systems at once, name the days, and talk about what you did.",
    glossary: [
      { ko: "세", en: "three (native, before a counter)", root: "셋 → 세" },
      { ko: "셋", en: "three (native)" },
      { ko: "석", en: "three (old counter form, used only in fixed phrases)" },
      { ko: "열한", en: "eleven (native, before a counter)", root: "열 (10) + 한 (1)" },
      { ko: "사십오", en: "forty-five (Sino-Korean)" },
      { ko: "삼십", en: "thirty (Sino-Korean)" },
      { ko: "서른", en: "thirty (native)" },
      { ko: "일곱", en: "seven (native)" },
      { ko: "아홉", en: "nine (native)" },
      { ko: "두", en: "two (native, before a counter)", root: "둘 → 두" },
      { ko: "시예요", en: "it is … o’clock", root: "시 (o’clock) + 예요" },
      { ko: "요일", en: "day of the week", root: "曜日" },
      { ko: "유월", en: "June", root: "육 (6) + 월 → 유월 (spelling smoothed)" },
      { ko: "시월", en: "October", root: "십 (10) + 월 → 시월 (spelling smoothed)" },
      { ko: "월", en: "month", root: "月" },
      { ko: "일", en: "day (of the month); work", root: "日 (day)", homograph: true },
      { ko: "쉬었어요", en: "rested", root: "쉬다 → 쉬어요 → 쉬었어요" },
      { ko: "그럼", en: "then, in that case" },
      { ko: "만나요", en: "meet; let’s meet", root: "만나다 — in 해요체 a statement can also be a suggestion" },
      { ko: "더웠어요", en: "was hot", root: "덥다 (ㅂ irregular) → 더워요 → 더웠어요" },
      { ko: "공부했어요", en: "studied", root: "공부하다 → 공부해요 → 공부했어요" },
      { ko: "해요", en: "do(es)", root: "하다 → 해요" },
      { ko: "정각", en: "on the dot (exactly)", root: "正刻" },
      { ko: "며칠", en: "what date; a few days" },
      { ko: "십이월", en: "December", root: "십이 (12) + 월" },
      { ko: "오일", en: "the 5th (day of the month)", root: "오 (5) + 일 (日, day)" },
      { ko: "먹", en: "stem of 먹다 (to eat)" },
      { ko: "공부", en: "study (noun)", root: "工夫" },
    ],
    lessons: [
      {
        id: "u5-time",
        title: "Telling Time: 시 and 분",
        subtitle: "Native hours, Sino-Korean minutes",
        grammarNote: {
          title: "Hours are counted, minutes are measured",
          points: [
            "Korean tells time with BOTH number systems in one phrase: native numbers for the hour + 시, Sino-Korean numbers for the minutes + 분. 3:15 = 세 시 십오 분.",
            "The logic matches Unit 4: hours behave like counted things (native, with a counter: 시), while minutes are measured quantities like money (Sino-Korean).",
            "Hours use the shortened counter forms: 한 시, 두 시, 세 시, 네 시, then 다섯 시 … 열 시, 열한 시, 열두 시. Never 하나 시 or 삼 시.",
            "Half past = 반 (半, half): 세 시 반 = 3:30. 세 시 삼십 분 is also correct, just longer.",
            "AM/PM come FIRST, before the hour: 오전 (午前, before noon) 아홉 시 = 9 a.m.; 오후 (午後, after noon) 두 시 = 2 p.m. You’ll also hear 아침 (morning), 점심 (midday), 저녁 (evening) in the same slot.",
            "Asking: 지금 몇 시예요? (What time is it now?) Answer: 두 시예요. 몇 시에 …? = At what time …?",
            "At a time = 에: 세 시에 만나요 (Let’s meet at 3). 쯤 means “around”: 세 시쯤 = around 3.",
            "Durations: hours use native + 시간 (두 시간 = two hours), minutes stay Sino + 분 (삼십 분 = thirty minutes).",
          ],
          tables: [
            {
              title: "Hours (native) — the shortened forms",
              headers: ["Hour", "Korean", "Hour", "Korean"],
              rows: [["1:00", "한 시", "7:00", "일곱 시"], ["2:00", "두 시", "8:00", "여덟 시"], ["3:00", "세 시", "9:00", "아홉 시"], ["4:00", "네 시", "10:00", "열 시"], ["5:00", "다섯 시", "11:00", "열한 시"], ["6:00", "여섯 시", "12:00", "열두 시"]],
            },
            {
              title: "Putting it together",
              headers: ["Time", "Korean"],
              rows: [["9:05 a.m.", "오전 아홉 시 오 분"], ["12:30 p.m.", "오후 열두 시 반"], ["3:15 p.m.", "오후 세 시 십오 분"], ["7:45 p.m.", "저녁 일곱 시 사십오 분"]],
            },
          ],
          examples: [
            { ko: "지금 몇 시예요?", en: "What time is it now?" },
            { ko: "오후 세 시 반이에요.", en: "It’s 3:30 p.m." },
            { ko: "아홉 시에 학교에 가요.", en: "I go to school at 9." },
            { ko: "두 시간 공부해요.", en: "I study for two hours." },
          ],
          pitfalls: [
            "삼 시 and 셋 시 are both wrong — hours are native AND shortened: 세 시.",
            "Minutes are never native: 세 시 서른 분 is wrong; it’s 세 시 삼십 분 (or 세 시 반).",
          ],
        },
        vocab: [
          { ko: "시", en: "o’clock; hour (of the clock)", root: "時" },
          { ko: "분", en: "minute", root: "分" },
          { ko: "반", en: "half; half past", root: "半" },
          { ko: "오전", en: "a.m., morning", root: "午前 (before noon)" },
          { ko: "오후", en: "p.m., afternoon", root: "午後 (after noon)" },
          { ko: "몇 시", en: "what time", root: "몇 (how many) + 시" },
          { ko: "시간", en: "time; hour (duration)", root: "時間" },
          { ko: "쯤", en: "around, about (after a time)" },
          { ko: "점심", en: "lunch; midday", root: "點心" },
          { ko: "저녁", en: "evening; dinner" },
          { ko: "아침", en: "morning; breakfast" },
        ],
        questions: [
          {
            type: "fill", before: "3:00 = ", after: " 시", choices: ["세", "삼", "셋", "석"], answer: "세",
            translation: "three o’clock", full: "세 시",
            explanation: "Hours are native numbers in their counter form: 셋 shortens to 세 before 시. 삼 is Sino-Korean — that system is for the minutes.",
          },
          {
            type: "fill", before: "3:10 = 세 시 ", after: " 분", choices: ["십", "열", "삼십", "하나"], answer: "십",
            translation: "three ten", full: "세 시 십 분",
            explanation: "Minutes are measured, so they use Sino-Korean: 십 (10) 분. 열 is the native ten — right for 10 o’clock (열 시), wrong for minutes.",
          },
          {
            type: "listen", audio: "오후 두 시 반이에요", prompt: "What time is it?", choices: ["It’s 2:30 p.m.", "It’s 2:30 a.m.", "It’s 12:30 p.m.", "It’s 2:00 p.m."], answer: "It’s 2:30 p.m.",
            explanation: "오후 (p.m.) comes first, then 두 시 (2 o’clock) + 반 (half) → 2:30 p.m.",
          },
          {
            type: "build", prompt: "What time is it now?", answer: ["지금", "몇", "시예요?"], distractors: ["몇 개", "시에"],
            explanation: "지금 (now) + 몇 시 (what o’clock) + 예요. 몇 개 asks “how many things”; 시에 would mean “at … o’clock.”",
          },
          {
            type: "fill", before: "일곱 시", after: " 친구를 만나요.", choices: ["에", "에서", "를", "는"], answer: "에",
            translation: "I meet my friend at 7.", full: "일곱 시에 친구를 만나요.",
            explanation: "A point in time takes 에, the same particle as a destination. 에서 is for the place where an action happens.",
          },
          {
            type: "listen", audio: "열한 시 사십오 분", prompt: "What time do you hear?", choices: ["11:45", "10:45", "11:15", "1:45"], answer: "11:45",
            explanation: "열한 시 (native 11, hour) + 사십오 분 (Sino 45, minutes).",
          },
          {
            type: "build", prompt: "It’s 9:30 a.m.", answer: ["오전", "아홉", "시", "반이에요"], distractors: ["구", "오후"],
            explanation: "오전 (a.m.) first, then native 아홉 for the hour, 시, and 반 (half) + 이에요. 구 is the Sino-Korean nine — wrong for hours.",
          },
        ],
      },
      {
        id: "u5-days",
        title: "Days of the Week & Dates",
        subtitle: "Moon, fire, water, wood, metal, earth, sun",
        grammarNote: {
          title: "The week is the moon, the five elements, and the sun",
          points: [
            "Every day ends in 요일 (曜日, “day of the week”). The first syllable is a Sino-Korean element: 월 (月 moon) Mon, 화 (火 fire) Tue, 수 (水 water) Wed, 목 (木 wood) Thu, 금 (金 metal/gold) Fri, 토 (土 earth) Sat, 일 (日 sun) Sun.",
            "Learn the seven morphemes and you get the days for free — and those same morphemes reappear everywhere: 수 water (생수 bottled water), 금 gold (현금 cash), 화 fire (화재 a fire).",
            "Ask the day: 오늘은 무슨 요일이에요? (What day is today?) Answer: 금요일이에요.",
            "On a day = 에: 월요일에 학교에 가요. But relative time words take NO 에: 오늘 (today), 내일 (tomorrow), 어제 (yesterday), 지금 (now). They already point to a time.",
            "Dates use Sino-Korean numbers + 월 (month) + 일 (day): 12월 5일 = 십이월 오일. Two months are smoothed: 6월 = 유월, 10월 = 시월. Ask the date with 며칠이에요?",
            "Korean orders time from big to small: year → month → day → weekday → time. 12월 5일 토요일 오후 세 시.",
            "주말 (週末, week-end) = weekend; 평일 (平日) = weekday.",
          ],
          tables: [
            {
              title: "Days of the week",
              headers: ["Day", "Korean", "Element"],
              rows: [["Monday", "월요일", "月 moon"], ["Tuesday", "화요일", "火 fire"], ["Wednesday", "수요일", "水 water"], ["Thursday", "목요일", "木 wood"], ["Friday", "금요일", "金 metal"], ["Saturday", "토요일", "土 earth"], ["Sunday", "일요일", "日 sun"]],
            },
          ],
          examples: [
            { ko: "오늘은 무슨 요일이에요?", en: "What day is it today?" },
            { ko: "금요일에 영화를 봐요.", en: "I watch a movie on Friday." },
            { ko: "내일 만나요.", en: "See you tomorrow. / Let’s meet tomorrow." },
            { ko: "오늘은 십이월 오일이에요.", en: "Today is December 5th." },
          ],
          pitfalls: [
            "내일에, 오늘에, 어제에 are wrong — relative time words never take 에.",
            "June is 유월, not 육월; October is 시월, not 십월.",
          ],
        },
        vocab: [
          { ko: "월요일", en: "Monday", root: "月 (moon) + 요일" },
          { ko: "화요일", en: "Tuesday", root: "火 (fire) + 요일" },
          { ko: "수요일", en: "Wednesday", root: "水 (water) + 요일" },
          { ko: "목요일", en: "Thursday", root: "木 (wood) + 요일" },
          { ko: "금요일", en: "Friday", root: "金 (metal, gold) + 요일" },
          { ko: "토요일", en: "Saturday", root: "土 (earth) + 요일" },
          { ko: "일요일", en: "Sunday", root: "日 (sun) + 요일" },
          { ko: "오늘", en: "today" },
          { ko: "내일", en: "tomorrow", root: "來日" },
          { ko: "어제", en: "yesterday" },
          { ko: "주말", en: "weekend", root: "週末: 주 (week) + 말 (end)" },
          { ko: "평일", en: "weekday", root: "平日" },
          { ko: "무슨", en: "what (kind of) — before a noun" },
        ],
        questions: [
          {
            type: "fill", before: "Friday = ", after: "", choices: ["금요일", "목요일", "토요일", "화요일"], answer: "금요일",
            translation: "Friday", full: "금요일",
            explanation: "금 (金) = metal/gold. The order runs moon, fire, water, wood, metal, earth, sun: 월 화 수 목 금 토 일.",
          },
          {
            type: "fill", before: "월요일", after: " 학교에 가요.", choices: ["에", "에서", "를", "이"], answer: "에",
            translation: "I go to school on Monday.", full: "월요일에 학교에 가요.",
            explanation: "Days of the week are points in time → 에.",
          },
          {
            type: "fill", before: "", after: " 만나요. — See you tomorrow.", choices: ["내일", "내일에", "어제", "어제에"], answer: "내일",
            translation: "See you tomorrow.", full: "내일 만나요.",
            explanation: "내일 already points to a time, so it never takes 에. 어제 means yesterday.",
          },
          {
            type: "listen", audio: "오늘은 무슨 요일이에요?", prompt: "What do you hear?", choices: ["What day is it today?", "What time is it today?", "What is today’s date?", "What are you doing today?"], answer: "What day is it today?",
            explanation: "무슨 (what kind of) + 요일 (day of the week). The date would be 며칠이에요?; the time, 몇 시예요?",
          },
          {
            type: "fill", before: "June = ", after: "", choices: ["유월", "육월", "여섯월", "유얼"], answer: "유월",
            translation: "June", full: "유월",
            explanation: "Months are Sino-Korean + 월, but 육월 is smoothed to 유월 (and 십월 to 시월).",
          },
          {
            type: "build", prompt: "I watch a movie on Saturday.", answer: ["토요일에", "영화를", "봐요"], alternatives: [["영화를", "토요일에", "봐요"]], distractors: ["토요일을", "영화가"],
            explanation: "Time first with 에, then the object with 를, then the verb.",
          },
          {
            type: "listen", audio: "주말에 뭐 해요?", prompt: "What do you hear?", choices: ["What do you do on weekends?", "What did you do last weekend?", "Where do you go on weekends?", "Is it the weekend?"], answer: "What do you do on weekends?",
            explanation: "주말에 (on the weekend) + 뭐 (what) + 해요 (do). Present tense → a habit or plan, not the past.",
          },
        ],
      },
      {
        id: "u5-past",
        title: "Past Tense: -았어요/었어요",
        subtitle: "Build the past from the present you already know",
        grammarNote: {
          title: "Past = the 아/어 form + ㅆ + 어요",
          points: [
            "You already know the 아/어 form from the present tense. Take the present, drop 요, add ㅆ as a final consonant, then 어요: 가요 → 가 → 갔어요; 먹어요 → 먹어 → 먹었어요; 해요 → 해 → 했어요.",
            "Thinking in stems, that’s: stem + 았 (if the last vowel is ㅏ/ㅗ) or 었 (any other vowel) + 어요. Contractions happen exactly as in the present: 와요 → 왔어요, 마셔요 → 마셨어요, 배워요 → 배웠어요.",
            "Irregular verbs carry their irregularity straight into the past: 더워요 → 더웠어요 (ㅂ), 들어요 → 들었어요 (ㄷ), 몰라요 → 몰랐어요 (르), 바빠요 → 바빴어요 (ㅡ).",
            "The copula in the past: consonant noun + 이었어요, vowel noun + 였어요. 학생이었어요 (was a student), 의사였어요 (was a doctor).",
            "Formal past: -았습니다/었습니다 (갔습니다, 먹었습니다). Casual past: drop 요 (갔어, 먹었어).",
            "Past-time words: 어제 (yesterday), 지난주 (last week), 아까 (a little while ago), 지난 주말 (last weekend).",
            "Pronunciation: the ㅆ slides into the next syllable — 했어요 [해써요], 갔어요 [가써요].",
          ],
          tables: [
            {
              title: "Present → past",
              headers: ["Dictionary", "Present", "Past"],
              rows: [["가다", "가요", "갔어요"], ["먹다", "먹어요", "먹었어요"], ["하다", "해요", "했어요"], ["보다", "봐요", "봤어요"], ["마시다", "마셔요", "마셨어요"], ["덥다 (ㅂ)", "더워요", "더웠어요"], ["듣다 (ㄷ)", "들어요", "들었어요"], ["모르다 (르)", "몰라요", "몰랐어요"]],
            },
          ],
          examples: [
            { ko: "어제 영화를 봤어요.", en: "I watched a movie yesterday." },
            { ko: "아침에 커피를 마셨어요.", en: "I drank coffee in the morning." },
            { ko: "주말에 공부했어요.", en: "I studied over the weekend." },
            { ko: "어제 정말 더웠어요.", en: "It was really hot yesterday." },
          ],
          pitfalls: [
            "Don’t build the past from the dictionary form: 가었어요 and 하었어요 don’t exist. Always start from the present form.",
            "갔었어요 (double past) is a different, more advanced form (“had gone / went but came back”). For simple past, one ㅆ.",
          ],
        },
        vocab: [
          { ko: "갔어요", en: "went", root: "가다 → 가요 → 갔어요" },
          { ko: "먹었어요", en: "ate", root: "먹다 → 먹어요 → 먹었어요" },
          { ko: "봤어요", en: "saw, watched", root: "보다 → 봐요 → 봤어요" },
          { ko: "마셨어요", en: "drank", root: "마시다 → 마셔요 → 마셨어요" },
          { ko: "했어요", en: "did", root: "하다 → 해요 → 했어요", ex: "said [해써요]" },
          { ko: "들었어요", en: "listened, heard", root: "듣다 (ㄷ irregular) → 들어요 → 들었어요" },
          { ko: "지난주", en: "last week", root: "지난 (past) + 週 (week)" },
          { ko: "아까", en: "a little while ago" },
          { ko: "정말", en: "really, truly", root: "正 (true) + 말 (word)" },
        ],
        questions: [
          {
            type: "fill", before: "가다 → past: ", after: "", choices: ["갔어요", "가었어요", "갔요", "가았어요"], answer: "갔어요",
            translation: "went", full: "갔어요",
            explanation: "Present 가요 → drop 요 → 가 + ㅆ → 갔 → 갔어요. The uncontracted 가았어요 is never used.",
          },
          {
            type: "fill", before: "먹다 → past: 먹", after: "", choices: ["었어요", "았어요", "어요", "었요"], answer: "었어요",
            translation: "ate", full: "먹었어요",
            explanation: "The last vowel ㅓ isn’t ㅏ/ㅗ → 었, then 어요: 먹었어요 [머거써요].",
          },
          {
            type: "fill", before: "공부하다 → past: 공부", after: "", choices: ["했어요", "하었어요", "핬어요", "해요"], answer: "했어요",
            translation: "studied", full: "공부했어요",
            explanation: "해요 → 해 + ㅆ → 했어요. Every 하다 verb works the same way.",
          },
          {
            type: "build", prompt: "I watched a movie yesterday.", answer: ["어제", "영화를", "봤어요"], alternatives: [["영화를", "어제", "봤어요"]], distractors: ["봐요", "어제에"],
            explanation: "어제 (no 에!) + 영화를 + 봤어요 (봐요 → 봐 + ㅆ → 봤어요). 봐요 is present.",
          },
          {
            type: "fill", before: "덥다 (hot) → past: ", after: "", choices: ["더웠어요", "덥었어요", "더왔어요", "덥았어요"], answer: "더웠어요",
            translation: "was hot", full: "더웠어요",
            explanation: "ㅂ irregular: present 더워요 (ㅂ → 우, 우 + 어 → 워), then past 더웠어요. The irregularity carries over.",
          },
          {
            type: "listen", audio: "아침에 커피를 마셨어요", prompt: "What do you hear?", choices: ["I drank coffee in the morning.", "I drink coffee in the morning.", "I’ll drink coffee in the morning.", "I bought coffee in the morning."], answer: "I drank coffee in the morning.",
            explanation: "마셨어요 = 마셔요 + ㅆ → past. Listen for the [써] sound.",
          },
          {
            type: "fill", before: "듣다 (listen) → past: ", after: "", choices: ["들었어요", "듣었어요", "들었요", "들어요"], answer: "들었어요",
            translation: "listened", full: "들었어요",
            explanation: "ㄷ irregular: ㄷ → ㄹ before a vowel (들어요), then past 들었어요.",
          },
        ],
      },
      {
        id: "u5-dialogue",
        type: "dialogue",
        title: "Roleplay: Making a Plan",
        subtitle: "Talk about the weekend and set a time",
        scenario: "It’s Monday. Your classmate 준 asks about your weekend — you watched a movie on Saturday — and wants to meet up tomorrow afternoon.",
        npc: { name: "준", role: "classmate" },
        lines: [
          { speaker: "npc", ko: "주말에 뭐 했어요?", en: "What did you do on the weekend?" },
          {
            speaker: "you", mode: "build", task: "Say you watched a movie on Saturday.", en: "I watched a movie on Saturday.",
            answer: ["토요일에", "영화를", "봤어요"], alternatives: [["영화를", "토요일에", "봤어요"]], distractors: ["봐요", "토요일을"],
            explanation: "Time + 에, object + 를, past verb last. 봐요 would be present tense.",
          },
          { speaker: "npc", ko: "저는 집에서 쉬었어요. 내일 시간 있어요?", en: "I rested at home. Do you have time tomorrow?" },
          {
            speaker: "you", mode: "choose", task: "Say yes — you’re free in the afternoon.", en: "Yes, I have time in the afternoon.",
            options: [
              { ko: "네, 오후에 시간 있어요.", correct: true, why: "오후 (afternoon) is a time → 에. 시간 있어요 = I have time." },
              { ko: "네, 오후에서 시간 있어요.", why: "에서 marks where an action happens. Times take 에." },
              { ko: "네, 오후에 시간 없어요.", why: "네 + “I don’t have time” contradicts itself." },
              { ko: "네, 오후를 시간 있어요.", why: "를 marks an object. The afternoon isn’t being acted on — it’s a time (에)." },
            ],
          },
          { speaker: "npc", ko: "그럼 몇 시에 만나요?", en: "Then what time shall we meet?" },
          {
            speaker: "you", mode: "choose", task: "Suggest meeting at 3:30.", en: "Let’s meet at 3:30.",
            options: [
              { ko: "세 시 반에 만나요.", correct: true, why: "Native hour (세 시) + 반 + 에. In 해요체, 만나요 can be a suggestion: “let’s meet.”" },
              { ko: "삼 시 반에 만나요.", why: "Hours use native numbers: 세 시, not 삼 시." },
              { ko: "세 시 서른 분에 만나요.", why: "Minutes use Sino-Korean numbers: 삼십 분 (or just 반)." },
              { ko: "세 시 반에서 만나요.", why: "A time takes 에, not 에서." },
            ],
          },
        ],
      },
    ],
  },

  // ═════════════════════════════ UNIT 6 ═════════════════════════════
  {
    id: "u6",
    number: 6,
    title: "Future Plans & Two Types of “No” (안 vs 못)",
    description: "Say what you’re going to do, and say no two ways: “I won’t” (choice) vs “I can’t” (circumstance).",
    glossary: [
      { ko: "갈", en: "(will) go — future/modifier form", root: "가다 + ㄹ" },
      { ko: "할", en: "(will) do — future/modifier form", root: "하다 + ㄹ" },
      { ko: "먹을", en: "(will) eat — future/modifier form", root: "먹다 + 을" },
      { ko: "만날", en: "(will) meet — future/modifier form", root: "만나다 + ㄹ" },
      { ko: "살", en: "(will) live — future/modifier form", root: "살다 (ㄹ stem) + nothing" },
      { ko: "더울", en: "(will) be hot — future/modifier form", root: "덥다 (ㅂ → 우) + ㄹ" },
      { ko: "거예요", en: "it is (a … thing) — the end of -(으)ㄹ 거예요", root: "거 (것, thing) + 예요" },
      { ko: "주", en: "week", root: "週" },
      { ko: "가지", en: "(long negation) 가다 + 지", root: "used before 않다 / 못하다" },
      { ko: "비싸", en: "stem of 비싸다 (expensive)" },
      { ko: "수영하", en: "stem of 수영하다 (to swim)" },
      { ko: "잤어요", en: "slept", root: "자다 → 자요 → 잤어요" },
      { ko: "미안해요", en: "I’m sorry (polite)", root: "未安 + 하다" },
      { ko: "어때요", en: "how is it? / how about …?", root: "어떻다 (to be how)" },
      { ko: "가방은", en: "the bag (topic)", root: "가방 + 은" },
      { ko: "좋아요", en: "good; sounds good!" },
      { ko: "같이", en: "together", root: "said [가치]" },
      { ko: "봐요", en: "watch; let’s watch", root: "보다 — in 해요체 also a suggestion" },
      { ko: "일이", en: "work (subject)", root: "일 (work) + 이" },
      { ko: "다음", en: "next" },
      { ko: "이번", en: "this (time), this coming" },
      { ko: "비싸지", en: "비싸다 + 지 (before 않다 / 못하다)" },
      { ko: "운전하다", en: "to drive (dictionary form)", root: "運轉 + 하다" },
      { ko: "못해요", en: "can’t do; is bad at", root: "못하다" },
      { ko: "잘", en: "well" },
    ],
    lessons: [
      {
        id: "u6-future",
        title: "Future Plans: -(으)ㄹ 거예요",
        subtitle: "“I’m going to …” and “It’ll probably …”",
        grammarNote: {
          title: "-(으)ㄹ 거예요 = “it’s a will-do thing”",
          points: [
            "Stem + (으)ㄹ 거예요 = “will / am going to.” With “I” or “you” it’s a plan or intention: 내일 친구를 만날 거예요. With other subjects and adjectives it’s a prediction: 내일 추울 거예요 (It’ll probably be cold tomorrow).",
            "Mechanism: (으)ㄹ turns the verb into a future-describing form, 거 is a casual “thing/fact” (것), and 예요 is the copula — literally “it is a will-go thing.”",
            "Form it by the stem’s last sound: vowel → add ㄹ as a final (가 → 갈 거예요; 하 → 할 거예요); consonant → add 을 (먹 → 먹을 거예요); ㄹ-final → add nothing (살 → 살 거예요; 만들 → 만들 거예요).",
            "Irregulars change before the 으: ㅂ → 우 (덥다 → 더울 거예요), ㄷ → ㄹ (듣다 → 들을 거예요).",
            "Questions: 주말에 뭐 할 거예요? (What are you going to do this weekend?) The answer mirrors it: 친구를 만날 거예요.",
            "Spelling vs speech: write 거예요, but it’s pronounced [꺼에요] — the ㄱ tenses after ㄹ. 거에요 is a very common misspelling.",
            "Future-time words: 내일 (tomorrow), 다음 주 (next week), 이번 주말 (this weekend), 나중에 (later).",
          ],
          tables: [
            {
              title: "Dictionary → future",
              headers: ["Stem ends in", "Example", "Future"],
              rows: [["vowel", "가다, 하다, 보다", "갈 / 할 / 볼 거예요"], ["consonant", "먹다, 읽다", "먹을 / 읽을 거예요"], ["ㄹ", "살다, 만들다", "살 / 만들 거예요"], ["ㅂ (irregular)", "덥다, 돕다", "더울 / 도울 거예요"], ["ㄷ (irregular)", "듣다, 걷다", "들을 / 걸을 거예요"]],
            },
          ],
          examples: [
            { ko: "내일 친구를 만날 거예요.", en: "I’m going to meet a friend tomorrow." },
            { ko: "주말에 뭐 할 거예요?", en: "What are you going to do this weekend?" },
            { ko: "다음 주에 여행을 갈 거예요.", en: "I’m going to travel next week." },
            { ko: "내일 더울 거예요.", en: "It’ll probably be hot tomorrow." },
          ],
          pitfalls: [
            "살을 거예요 is wrong — an ㄹ stem already ends in ㄹ: 살 거예요.",
            "Spell it 거예요, not 거에요, even though it sounds like [꺼에요].",
          ],
        },
        vocab: [
          { ko: "다음 주", en: "next week", root: "다음 (next) + 週" },
          { ko: "이번 주말", en: "this weekend", root: "이번 (this time) + 週末" },
          { ko: "나중에", en: "later" },
          { ko: "여행", en: "travel, trip", root: "旅行" },
          { ko: "쇼핑", en: "shopping" },
          { ko: "등산", en: "hiking (in the mountains)", root: "登山: 등 (climb) + 산 (mountain)" },
          { ko: "운동", en: "exercise, working out", root: "運動" },
          { ko: "할 거예요", en: "(I) will do / am going to do", root: "하다 + ㄹ 거예요" },
        ],
        questions: [
          {
            type: "fill", before: "가다 → future: ", after: "", choices: ["갈 거예요", "가을 거예요", "가 거예요", "갈 거에요"], answer: "갈 거예요",
            translation: "will go", full: "갈 거예요",
            explanation: "Vowel stem 가 → ㄹ becomes its final consonant: 갈 거예요. 거에요 is a spelling mistake (it’s 거 + 예요).",
          },
          {
            type: "fill", before: "먹다 → future: 먹", after: " 거예요", choices: ["을", "를", "는", "어"], answer: "을",
            translation: "will eat", full: "먹을 거예요",
            explanation: "Consonant stem → 을. 먹을 거예요 [머글 꺼에요].",
          },
          {
            type: "fill", before: "살다 → future: ", after: "", choices: ["살 거예요", "살을 거예요", "사를 거예요", "살 거야요"], answer: "살 거예요",
            translation: "will live", full: "살 거예요",
            explanation: "An ㄹ stem already ends in the ㄹ the ending needs, so nothing is added: 살 거예요.",
          },
          {
            type: "build", prompt: "What are you going to do this weekend?", answer: ["이번", "주말에", "뭐", "할", "거예요?"], distractors: ["했어요?", "주말을"],
            explanation: "이번 주말에 (this weekend, time + 에) + 뭐 (what) + 할 거예요? (will do). 했어요 would ask about the past.",
          },
          {
            type: "listen", audio: "내일 친구를 만날 거예요", prompt: "What do you hear?", choices: ["I’m going to meet a friend tomorrow.", "I met a friend yesterday.", "I meet a friend every day.", "I want to meet a friend tomorrow."], answer: "I’m going to meet a friend tomorrow.",
            explanation: "내일 (tomorrow) + 만날 거예요 (만나 + ㄹ 거예요 = will meet).",
          },
          {
            type: "fill", before: "Weather forecast — 덥다: 내일 ", after: " 거예요.", choices: ["더울", "덥을", "더운", "덥"], answer: "더울",
            translation: "It’ll probably be hot tomorrow.", full: "내일 더울 거예요.",
            explanation: "ㅂ irregular: before the 으 of -(으)ㄹ, ㅂ becomes 우 → 더우 + ㄹ → 더울. With an adjective, the meaning is a prediction.",
          },
          {
            type: "listen", audio: "다음 주에 여행을 갈 거예요", prompt: "What do you hear?", choices: ["I’m going to travel next week.", "I traveled last week.", "I travel every week.", "I can’t travel next week."], answer: "I’m going to travel next week.",
            explanation: "다음 주에 (next week) + 여행을 갈 거예요 (will go on a trip).",
          },
        ],
      },
      {
        id: "u6-an",
        title: "“Won’t / Don’t”: 안 and -지 않다",
        subtitle: "Negation by choice",
        grammarNote: {
          title: "안 says no by choice or by fact",
          points: [
            "Korean has two kinds of “no” for verbs. 안 = don’t / won’t (it’s your choice, or simply a fact). 못 = can’t (you’re unable — next lesson).",
            "Short form: 안 + verb. 안 가요 (I don’t go), 안 먹어요 (I don’t eat).",
            "Long form: stem + 지 않아요. 가지 않아요, 먹지 않아요. Same meaning; the long form sounds a bit more formal and is common in writing and 합니다체 (가지 않습니다).",
            "Noun + 하다 verbs put 안 right before 하다: 공부 안 해요 (not 안 공부해요). The long form doesn’t care: 공부하지 않아요.",
            "Tense and politeness go on the final verb as usual: 안 갔어요 (didn’t go), 안 갈 거예요 (won’t go); 가지 않았어요, 가지 않을 거예요.",
            "Adjectives take 안 too: 안 비싸요 / 비싸지 않아요 (it’s not expensive).",
            "Three verbs have their own opposites instead of 안: 있다 ↔ 없다, 알다 ↔ 모르다, 이다 ↔ 아니다. Never 안 있어요 or 안 알아요.",
            "Mechanism of the long form: -지 hands the action to 않다 (a contraction of 아니 하다, “not do”), so 않다 carries all the endings.",
          ],
          tables: [
            {
              title: "Short vs long negation",
              headers: ["Verb", "안 (short)", "-지 않다 (long)"],
              rows: [["가다", "안 가요", "가지 않아요"], ["먹다", "안 먹어요", "먹지 않아요"], ["공부하다", "공부 안 해요", "공부하지 않아요"], ["비싸다", "안 비싸요", "비싸지 않아요"], ["가다 (past)", "안 갔어요", "가지 않았어요"]],
            },
          ],
          examples: [
            { ko: "저는 술을 안 마셔요.", en: "I don’t drink alcohol." },
            { ko: "오늘은 공부 안 해요.", en: "I’m not studying today." },
            { ko: "어제 학교에 안 갔어요.", en: "I didn’t go to school yesterday." },
            { ko: "이거 비싸지 않아요.", en: "This isn’t expensive." },
          ],
          pitfalls: [
            "안 공부해요 is wrong for noun + 하다 verbs: 공부 안 해요.",
            "안 있어요 → 없어요; 안 알아요 → 몰라요.",
          ],
        },
        vocab: [
          { ko: "안", en: "not (by choice or fact) — before a verb" },
          { ko: "않아요", en: "don’t (long negation, after -지)", root: "않다 = 아니 하다" },
          { ko: "술", en: "alcohol, liquor" },
          { ko: "고기", en: "meat" },
          { ko: "음식", en: "food", root: "飮食: 음 (drink) + 식 (eat)" },
          { ko: "몰라요", en: "don’t know", root: "모르다 (르 irregular)" },
          { ko: "알아요", en: "know", root: "알다" },
        ],
        questions: [
          {
            type: "fill", before: "I don’t eat meat (my choice): 고기를 ", after: " 먹어요.", choices: ["안", "못", "지", "않아"], answer: "안",
            translation: "I don’t eat meat.", full: "고기를 안 먹어요.",
            explanation: "A choice not to do something → 안. 못 would mean you’re unable to eat meat.",
          },
          {
            type: "fill", before: "공부하다 + 안: ", after: "", choices: ["공부 안 해요", "안 공부해요", "공부해 안요", "공부 않아요"], answer: "공부 안 해요",
            translation: "I don’t study.", full: "공부 안 해요",
            explanation: "For noun + 하다 verbs, 안 slips in right before 하다: 공부 안 해요.",
          },
          {
            type: "fill", before: "Long form — 가다: ", after: "", choices: ["가지 않아요", "가 않아요", "가지 안 해요", "안 가지요"], answer: "가지 않아요",
            translation: "I don’t go.", full: "가지 않아요",
            explanation: "Long negation = stem + 지 않아요. 않아요 carries all the endings.",
          },
          {
            type: "build", prompt: "I didn’t go to school yesterday (I chose not to).", answer: ["어제", "학교에", "안", "갔어요"], alternatives: [["학교에", "어제", "안", "갔어요"]], distractors: ["못", "가요"],
            explanation: "안 + past verb = didn’t (by choice). 못 갔어요 would mean you couldn’t go.",
          },
          {
            type: "listen", audio: "저는 술을 안 마셔요", prompt: "What do you hear?", choices: ["I don’t drink alcohol.", "I can’t drink alcohol.", "I drank alcohol.", "I want to drink alcohol."], answer: "I don’t drink alcohol.",
            explanation: "안 마셔요 = don’t drink (a choice or habit). “Can’t” would be 못 마셔요.",
          },
          {
            type: "fill", before: "A: 김치 있어요? B: 아니요, ", after: ".", choices: ["없어요", "안 있어요", "있지 않아요", "못 있어요"], answer: "없어요",
            translation: "A: Do you have kimchi? B: No, we don’t.", full: "아니요, 없어요.",
            explanation: "있다 has its own opposite, 없다. Negating it with 안 or -지 않다 sounds wrong.",
          },
          {
            type: "fill", before: "이거 비싸", after: " 않아요.", choices: ["지", "고", "서", "안"], answer: "지",
            translation: "This isn’t expensive.", full: "이거 비싸지 않아요.",
            explanation: "Long negation works with adjectives too: 비싸 + 지 않아요.",
          },
        ],
      },
      {
        id: "u6-mot",
        title: "“Can’t”: 못 and -지 못하다",
        subtitle: "Negation by inability — and the polite way to decline",
        grammarNote: {
          title: "못 says “I can’t,” not “I won’t”",
          points: [
            "못 = can’t, unable to — because of circumstances or lack of ability. It sits where 안 sits: 못 가요 (I can’t go), 못 먹어요 (I can’t eat).",
            "Long form: stem + 지 못해요. 가지 못해요 — more formal, same meaning.",
            "Noun + 하다 verbs: 못 goes before 하다, exactly like 안. 운전 못 해요 (I can’t drive), not 못 운전해요.",
            "못 is only for actions. Adjectives describe states you can’t “fail” at, so they always take 안: 안 비싸요, never 못 비싸요.",
            "Declining politely: 못 sounds kinder than 안. 토요일에 못 가요 (“I can’t make it Saturday”) blames circumstances; 안 가요 says “I won’t go” — it can sound like you don’t want to.",
            "Sound changes with 못 (Unit 1 rules): 못 먹어요 → [몬 머거요] (nasalization); 못 해요 → [모태요] (ㅎ aspiration).",
            "Skill chunks: 잘해요 = is good at; 잘 못해요 = isn’t good at. 노래를 잘 못해요 = I’m not good at singing.",
          ],
          tables: [
            {
              title: "안 vs 못",
              headers: ["", "안 (won’t / don’t)", "못 (can’t)"],
              rows: [["가다", "안 가요", "못 가요"], ["먹다", "안 먹어요", "못 먹어요"], ["운전하다", "운전 안 해요", "운전 못 해요"], ["long form", "가지 않아요", "가지 못해요"], ["adjectives", "안 비싸요", "— (never 못)"]],
            },
          ],
          examples: [
            { ko: "미안해요, 내일은 못 가요.", en: "Sorry, I can’t go tomorrow." },
            { ko: "매운 음식을 못 먹어요.", en: "I can’t eat spicy food." },
            { ko: "어제 잠을 못 잤어요.", en: "I couldn’t sleep last night." },
            { ko: "수영을 잘 못해요.", en: "I’m not good at swimming." },
          ],
          pitfalls: [
            "못 비싸요 is wrong — adjectives only take 안.",
            "Turning down an invitation with 안 가요 can sound like “I don’t want to.” Use 못 가요.",
          ],
        },
        vocab: [
          { ko: "못", en: "can’t (before a verb)" },
          { ko: "수영", en: "swimming", root: "水泳: 수 (water) + 영 (swim)" },
          { ko: "운전", en: "driving", root: "運轉" },
          { ko: "매운", en: "spicy (before a noun)", root: "맵다 (ㅂ irregular) → 매운" },
          { ko: "잠", en: "sleep (noun)" },
          { ko: "잘해요", en: "is good at (it)", root: "잘 (well) + 하다" },
          { ko: "잘 못해요", en: "isn’t good at (it)" },
          { ko: "노래", en: "song; singing" },
          { ko: "미안해요", en: "I’m sorry (polite)", root: "未安 + 하다" },
        ],
        questions: [
          {
            type: "fill", before: "I can’t go tomorrow (I have work): 내일은 ", after: " 가요.", choices: ["못", "안", "지", "않"], answer: "못",
            translation: "I can’t go tomorrow.", full: "내일은 못 가요.",
            explanation: "Work is stopping you — inability → 못.",
          },
          {
            type: "fill", before: "Declining a friend’s invitation kindly: 미안해요, 토요일에는 ", after: " 가요.", choices: ["못", "안"], answer: "못",
            translation: "Sorry, I can’t go on Saturday.", full: "미안해요, 토요일에는 못 가요.",
            explanation: "못 blames circumstances (“I can’t make it”). 안 가요 says “I won’t go,” which can sound like you just don’t want to.",
          },
          {
            type: "fill", before: "운전하다 + 못: ", after: "", choices: ["운전 못 해요", "못 운전해요", "운전해 못요", "운전 안 못해요"], answer: "운전 못 해요",
            translation: "I can’t drive.", full: "운전 못 해요",
            explanation: "Like 안, 못 goes right before 하다 in noun + 하다 verbs.",
          },
          {
            type: "listen", audio: "매운 음식을 못 먹어요", prompt: "What do you hear?", choices: ["I can’t eat spicy food.", "I don’t eat spicy food.", "I ate spicy food.", "I like spicy food."], answer: "I can’t eat spicy food.",
            explanation: "못 먹어요 = can’t eat, pronounced [몬 머거요] — the ㄷ-sound of 못 nasalizes before ㅁ.",
          },
          {
            type: "build", prompt: "I couldn’t sleep yesterday.", answer: ["어제", "잠을", "못", "잤어요"], distractors: ["안", "자요"],
            explanation: "어제 + 잠을 (sleep, object) + 못 + 잤어요 (past of 자다). 안 잤어요 would mean you chose not to sleep.",
          },
          {
            type: "fill", before: "Long form — I can’t swim: 수영하", after: " 못해요.", choices: ["지", "고", "서", "게"], answer: "지",
            translation: "I can’t swim.", full: "수영하지 못해요.",
            explanation: "Long negation = stem + 지 못해요, parallel to -지 않아요.",
          },
          {
            type: "fill", before: "This bag isn’t expensive: 이 가방은 ", after: " 비싸요.", choices: ["안", "못"], answer: "안",
            translation: "This bag isn’t expensive.", full: "이 가방은 안 비싸요.",
            explanation: "비싸다 is an adjective — a state, not an action you can fail at — so it only takes 안.",
          },
        ],
      },
      {
        id: "u6-dialogue",
        type: "dialogue",
        title: "Roleplay: Weekend Plans",
        subtitle: "Share your plans, decline kindly, and reschedule",
        scenario: "Your friend 지수 asks about your weekend. You’re going hiking on Saturday, you have work on Sunday, and you’d happily meet next Friday.",
        npc: { name: "지수", role: "friend" },
        lines: [
          { speaker: "npc", ko: "이번 주말에 뭐 할 거예요?", en: "What are you going to do this weekend?" },
          {
            speaker: "you", mode: "build", task: "Say you’re going to go hiking on Saturday.", en: "I’m going to go hiking on Saturday.",
            answer: ["토요일에", "등산을", "갈", "거예요"], alternatives: [["등산을", "토요일에", "갈", "거예요"]], distractors: ["갔어요", "등산이"],
            explanation: "토요일에 (on Saturday) + 등산을 가다 (go hiking) in the future: 갈 거예요. 갔어요 is past.",
          },
          { speaker: "npc", ko: "좋아요! 일요일에는 같이 영화 봐요.", en: "Nice! Let’s watch a movie together on Sunday." },
          {
            speaker: "you", mode: "choose", task: "Decline kindly — you have work on Sunday.", en: "Sorry, I can’t go on Sunday. I have work.",
            options: [
              { ko: "미안해요, 일요일에는 못 가요. 일이 있어요.", correct: true, why: "못 = can’t (circumstances), and you give the reason. Kind and clear." },
              { ko: "미안해요, 일요일에는 안 가요. 일이 있어요.", why: "안 가요 = “I won’t go” — it sounds like a choice, which is colder when declining." },
              { ko: "미안해요, 일요일에는 못 가요. 일이 없어요.", why: "일이 없어요 means you DON’T have work — then why can’t you go?" },
              { ko: "미안해요, 일요일에는 갈 거예요.", why: "That says you WILL go — the opposite of declining." },
            ],
          },
          { speaker: "npc", ko: "괜찮아요. 그럼 다음 주 금요일은 어때요?", en: "That’s okay. Then how about next Friday?" },
          {
            speaker: "you", mode: "choose", task: "Agree — let’s meet on Friday.", en: "Sounds good! Let’s meet on Friday.",
            options: [
              { ko: "좋아요! 금요일에 만나요.", correct: true, why: "좋아요 = sounds good; 금요일에 (on Friday) 만나요 (let’s meet)." },
              { ko: "좋아요! 금요일에서 만나요.", why: "Days are times → 에, not 에서." },
              { ko: "좋아요! 금요일에 만났어요.", why: "만났어요 is past — “we met on Friday.”" },
              { ko: "아니요, 좋아요.", why: "“No, good” contradicts itself." },
            ],
          },
        ],
      },
    ],
  },

  // ═════════════════════════════ UNIT 7 ═════════════════════════════
  {
    id: "u7",
    number: 7,
    title: "Desires, Abilities & Polite Requests",
    description: "Say what you want and what you can do, ask politely, and order a meal at a Korean restaurant.",
    glossary: [
      { ko: "싶어요", en: "want (to) — after -고", root: "싶다" },
      { ko: "싶어", en: "want — the 아/어 form of 싶다, used before 하다: 싶어 해요 (he/she wants)", root: "싶다 → 싶어 + 하다 (shows an outward feeling)" },
      { ko: "싶었어요", en: "wanted (to)", root: "싶어요 → past" },
      { ko: "먹고", en: "eat + -고 (before 싶다, or “and”)" },
      { ko: "하고", en: "do + -고 (before 싶다, or “and”); also “and/with” after nouns" },
      { ko: "배우고", en: "learn + -고" },
      { ko: "가고", en: "go + -고" },
      { ko: "수", en: "way, means (in -(으)ㄹ 수 있다)" },
      { ko: "할", en: "(can/will) do — modifier form", root: "하다 + ㄹ" },
      { ko: "찍을", en: "(can) take (a photo) — modifier form", root: "찍다 + 을" },
      { ko: "칠", en: "(can) play (an instrument) — modifier form", root: "치다 + ㄹ" },
      { ko: "먹을", en: "(can/will) eat — modifier form", root: "먹다 + 을" },
      { ko: "여기서", en: "here (where an action happens)", root: "여기에서 → 여기서" },
      { ko: "말해", en: "say/speak (아/어 form, before 주세요)", root: "말하다 → 말해" },
      { ko: "빨리", en: "quickly" },
      { ko: "할머니", en: "grandmother" },
      { ko: "많이", en: "a lot, much" },
      { ko: "이쪽으로", en: "this way", root: "이쪽 (this side) + 으로 (toward)" },
      { ko: "드시고", en: "eat/drink (honorific) + -고", root: "드시다" },
      { ko: "싶으세요", en: "(you) want to (honorific)", root: "싶다 + 으세요" },
      { ko: "매워요", en: "is spicy", root: "맵다 (ㅂ irregular) → 매워요" },
      { ko: "괜찮으세요", en: "are you okay with it? (honorific)", root: "괜찮다 + 으세요" },
      { ko: "분이세요", en: "how many people are you? (honorific)", root: "분 + 이세요" },
      { ko: "명이에요", en: "is … people", root: "명 (people counter) + 이에요" },
      { ko: "앉으세요", en: "please sit", root: "앉다 + 으세요" },
      { ko: "어서", en: "quickly; please (in 어서 오세요)" },
      { ko: "오세요", en: "please come (honorific)", root: "오다 + 세요" },
      { ko: "가", en: "stem of 가다 (go); also the subject marker after a vowel" },
    ],
    lessons: [
      {
        id: "u7-want",
        title: "Want To: -고 싶다",
        subtitle: "Your wants — and how to talk about someone else’s",
        grammarNote: {
          title: "Stem + 고 싶어요 = “I want to …”",
          points: [
            "Attach 고 싶어요 directly to the stem: 가고 싶어요 (I want to go), 먹고 싶어요 (I want to eat). No vowel harmony, no irregular changes — 고 starts with a consonant, so 듣다 → 듣고 싶어요 and 돕다 → 돕고 싶어요.",
            "It’s for YOUR wants, and for asking about “you”: 뭐 먹고 싶어요? (What do you want to eat?).",
            "For a third person, Korean doesn’t claim to know someone else’s inner wishes directly. Add -어 하다 to describe the visible desire: 동생이 한국에 가고 싶어 해요 (My sibling wants to go to Korea).",
            "Tense and negation go on 싶다: 가고 싶었어요 (I wanted to go); 가고 싶지 않아요 (I don’t want to go). In speech, 안 가고 싶어요 is also common.",
            "The object can take 을/를 (most common) or 이/가 (emphasizes the thing wanted): 물을 마시고 싶어요 / 물이 마시고 싶어요.",
            "Body-state chunks you’ll use constantly: 배고파요 (I’m hungry — 배 stomach + 고프다), 목말라요 (I’m thirsty — 목 throat + 마르다, 르 irregular), 졸려요 (I’m sleepy).",
          ],
          tables: [
            {
              title: "Want-to forms",
              headers: ["Meaning", "Form"],
              rows: [["I want to go", "가고 싶어요"], ["I wanted to go", "가고 싶었어요"], ["I don’t want to go", "가고 싶지 않아요"], ["He/she wants to go", "가고 싶어 해요"], ["What do you want to do?", "뭐 하고 싶어요?"]],
            },
          ],
          examples: [
            { ko: "비빔밥을 먹고 싶어요.", en: "I want to eat bibimbap." },
            { ko: "한국에 가고 싶어요.", en: "I want to go to Korea." },
            { ko: "뭐 하고 싶어요?", en: "What do you want to do?" },
            { ko: "동생이 한국어를 배우고 싶어 해요.", en: "My younger sibling wants to learn Korean." },
          ],
          pitfalls: [
            "먹어 싶어요 is wrong — the connector is 고: 먹고 싶어요.",
            "민수는 가고 싶어요 sounds like you’re reading Minsu’s mind. Say 민수는 가고 싶어 해요.",
            "Spelling: 싶어 해요 is written with a space (-어 하다 attaches to a whole phrase, 가고 싶다). You’ll often see 싶어해요 online; the standard is 싶어 해요.",
          ],
        },
        vocab: [
          { ko: "먹고 싶어요", en: "I want to eat", root: "먹다 + 고 싶다" },
          { ko: "가고 싶어요", en: "I want to go", root: "가다 + 고 싶다" },
          { ko: "동생", en: "younger sibling", root: "同生" },
          { ko: "사진", en: "photo", root: "寫眞" },
          { ko: "찍어요", en: "take (a photo)", root: "찍다" },
          { ko: "배고파요", en: "I’m hungry", root: "배 (stomach) + 고프다" },
          { ko: "목말라요", en: "I’m thirsty", root: "목 (throat) + 마르다 (르 irregular)" },
          { ko: "졸려요", en: "I’m sleepy", root: "졸리다" },
          { ko: "비빔밥", en: "bibimbap (mixed rice)", root: "비비다 (to mix) + 밥" },
        ],
        questions: [
          {
            type: "fill", before: "가다 + want to: 가", after: " 싶어요", choices: ["고", "서", "지", "어"], answer: "고",
            translation: "I want to go.", full: "가고 싶어요",
            explanation: "-고 싶다 attaches straight to the stem: 가 + 고 싶어요.",
          },
          {
            type: "fill", before: "듣다 + want to: ", after: "", choices: ["듣고 싶어요", "들고 싶어요", "들어 싶어요", "듣어 싶어요"], answer: "듣고 싶어요",
            translation: "I want to listen.", full: "듣고 싶어요",
            explanation: "ㄷ irregulars only change before a VOWEL. 고 starts with a consonant, so the stem stays 듣. (들고 싶어요 would mean “I want to lift/carry.”)",
          },
          {
            type: "build", prompt: "I want to eat bibimbap.", answer: ["비빔밥을", "먹고", "싶어요"], distractors: ["먹어", "싶어 해요"],
            explanation: "Object + stem + 고 싶어요. 싶어 해요 is for someone else’s wants.",
          },
          {
            type: "listen", audio: "뭐 하고 싶어요?", prompt: "What do you hear?", choices: ["What do you want to do?", "What are you doing?", "What did you do?", "What can you do?"], answer: "What do you want to do?",
            explanation: "뭐 (what) + 하고 싶어요 (want to do). The question uses the same form — it asks about “you.”",
          },
          {
            type: "fill", before: "My younger sibling wants to learn Korean: 동생이 한국어를 배우고 ", after: ".", choices: ["싶어 해요", "싶어요", "싶었어요", "싶지 않아요"], answer: "싶어 해요",
            translation: "My younger sibling wants to learn Korean.", full: "동생이 한국어를 배우고 싶어 해요.",
            explanation: "For a third person, add -어 하다: 싶어 해요 describes their visible desire. 싶어요 is for your own wants.",
          },
          {
            type: "fill", before: "I wanted to go (past): 가고 ", after: ".", choices: ["싶었어요", "싶어요", "싶을 거예요", "싶어 했어요"], answer: "싶었어요",
            translation: "I wanted to go.", full: "가고 싶었어요.",
            explanation: "Tense goes on 싶다: 싶어요 → 싶었어요. 싶어 했어요 = “he/she wanted to.”",
          },
          {
            type: "listen", audio: "배고파요. 밥 먹고 싶어요", prompt: "What do you hear?", choices: ["I’m hungry. I want to eat.", "I’m thirsty. I want to drink.", "I’m full. I don’t want to eat.", "I’m sleepy. I want to sleep."], answer: "I’m hungry. I want to eat.",
            explanation: "배고파요 (hungry: 고프다 → ㅡ drops → 고파요) + 밥 먹고 싶어요 (want to eat).",
          },
        ],
      },
      {
        id: "u7-can",
        title: "Can / Can’t: -(으)ㄹ 수 있다/없다",
        subtitle: "“A way exists” — possibility and ability",
        grammarNote: {
          title: "Stem + (으)ㄹ 수 있어요 = “a way to do it exists”",
          points: [
            "-(으)ㄹ 수 있어요 = can; -(으)ㄹ 수 없어요 = can’t. 수 means “way, means,” so the structure is literally “a way to do it exists / doesn’t exist.” You already know 있어요 and 없어요 — this just reuses them.",
            "The (으)ㄹ part follows the same rule as the future: vowel stem → ㄹ (갈 수 있어요), consonant stem → 을 (먹을 수 있어요), ㄹ stem → nothing added (만들 수 있어요).",
            "Irregulars change before 으: ㄷ → ㄹ (들을 수 있어요), ㅂ → 우 (도울 수 있어요).",
            "수 is its own word, so it’s written with spaces: 갈 수 있어요.",
            "Asking permission or possibility: 여기서 사진을 찍을 수 있어요? (Can I take photos here?) 카드로 계산할 수 있어요? (Can I pay by card?)",
            "수 없어요 vs 못: both mean “can’t.” 못 is shorter and everyday; 수 없어요 stresses that it’s impossible and sounds a bit firmer.",
            "Tense goes on 있다/없다: 갈 수 있었어요 (I was able to go). A softener: 조금 (a little) — 한국어를 조금 할 수 있어요.",
          ],
          tables: [
            {
              title: "Can / can’t",
              headers: ["Verb", "Can", "Can’t"],
              rows: [["가다", "갈 수 있어요", "갈 수 없어요"], ["먹다", "먹을 수 있어요", "먹을 수 없어요"], ["만들다 (ㄹ)", "만들 수 있어요", "만들 수 없어요"], ["듣다 (ㄷ)", "들을 수 있어요", "들을 수 없어요"], ["하다", "할 수 있어요", "할 수 없어요"]],
            },
          ],
          examples: [
            { ko: "한국어를 조금 할 수 있어요.", en: "I can speak Korean a little." },
            { ko: "여기서 사진을 찍을 수 있어요?", en: "Can I take photos here?" },
            { ko: "매운 음식을 먹을 수 없어요.", en: "I can’t eat spicy food." },
            { ko: "내일 만날 수 있어요?", en: "Can we meet tomorrow?" },
          ],
          pitfalls: [
            "만들을 수 is wrong — an ㄹ stem takes nothing: 만들 수 있어요.",
            "듣을 수 is wrong — ㄷ becomes ㄹ before 으: 들을 수 있어요.",
          ],
        },
        vocab: [
          { ko: "할 수 있어요", en: "can do", root: "하다 + ㄹ 수 있다" },
          { ko: "할 수 없어요", en: "can’t do", root: "하다 + ㄹ 수 없다" },
          { ko: "조금", en: "a little" },
          { ko: "피아노", en: "piano" },
          { ko: "쳐요", en: "play (an instrument with hands); hit", root: "치다 → 쳐요" },
          { ko: "계산", en: "payment, the bill; calculation", root: "計算" },
          { ko: "여기서", en: "here (as the place of an action)", root: "여기에서 → 여기서" },
        ],
        questions: [
          {
            type: "fill", before: "가다 → can: ", after: " 수 있어요", choices: ["갈", "가을", "가는", "가"], answer: "갈",
            translation: "can go", full: "갈 수 있어요",
            explanation: "Vowel stem → ㄹ joins as a final: 갈 수 있어요. Same rule as the future.",
          },
          {
            type: "fill", before: "먹다 → can: 먹", after: " 수 있어요", choices: ["을", "는", "고", "어"], answer: "을",
            translation: "can eat", full: "먹을 수 있어요",
            explanation: "Consonant stem → 을: 먹을 수 있어요.",
          },
          {
            type: "fill", before: "만들다 → can: ", after: "", choices: ["만들 수 있어요", "만들을 수 있어요", "만드를 수 있어요", "만들어 수 있어요"], answer: "만들 수 있어요",
            translation: "can make", full: "만들 수 있어요",
            explanation: "ㄹ stem → nothing added: 만들 수 있어요.",
          },
          {
            type: "build", prompt: "I can speak Korean a little.", answer: ["한국어를", "조금", "할", "수", "있어요"], alternatives: [["조금", "한국어를", "할", "수", "있어요"]], distractors: ["없어요", "하고"],
            explanation: "한국어를 (object) + 조금 (a little) + 할 수 있어요 (can do). Koreans say they can “do” a language.",
          },
          {
            type: "listen", audio: "여기서 사진을 찍을 수 있어요?", prompt: "What do you hear?", choices: ["Can I take photos here?", "Did you take photos here?", "Please take a photo here.", "I want to take photos here."], answer: "Can I take photos here?",
            explanation: "여기서 (here — place of an action) + 사진을 (photo) + 찍을 수 있어요? (is it possible to take?).",
          },
          {
            type: "fill", before: "듣다 → can: ", after: "", choices: ["들을 수 있어요", "듣을 수 있어요", "들 수 있어요", "듣 수 있어요"], answer: "들을 수 있어요",
            translation: "can listen / can hear", full: "들을 수 있어요",
            explanation: "ㄷ irregular: before the vowel 으, ㄷ → ㄹ: 들을 수 있어요.",
          },
          {
            type: "listen", audio: "피아노를 칠 수 없어요", prompt: "What do you hear?", choices: ["I can’t play the piano.", "I can play the piano.", "I don’t want to play the piano.", "I played the piano."], answer: "I can’t play the piano.",
            explanation: "치다 (play an instrument) → 칠 수 없어요 = can’t play.",
          },
        ],
      },
      {
        id: "u7-please",
        title: "Polite Requests & Ordering Food",
        subtitle: "-(으)세요, -아/어 주세요, and restaurant phrases",
        grammarNote: {
          title: "-(으)세요 asks politely; -아/어 주세요 asks for a favor",
          points: [
            "-(으)세요 = a polite request: vowel stem + 세요 (가세요, 오세요), consonant stem + 으세요 (앉으세요, 읽으세요), ㄹ stem drops ㄹ + 세요 (만들다 → 만드세요, 살다 → 사세요).",
            "The 시 inside 세요 is the honorific marker -(으)시-: it raises the SUBJECT — the person doing the action. In a request, the one who will do it is the listener, so the listener gets the respect. That’s why you never use it about yourself, and why the same form also makes respectful questions: 어디 가세요? (Where are you going? — respectful).",
            "Some verbs have special honorific forms: eat/drink → 드세요 (from 드시다), sleep → 주무세요, stay → 계세요. Say 많이 드세요 to elders, not 먹으세요.",
            "Asking someone to do something FOR you: verb in 아/어 form + 주세요 (give me the doing of it). 도와주세요 (please help me), 천천히 말해 주세요 (please speak slowly), 사진 좀 찍어 주세요 (please take a photo for me).",
            "좀 (a little) softens any request: 물 좀 주세요 = “Could I get some water?”",
            "At a restaurant: call the staff with 저기요! or 여기요! (Excuse me!), order with item + number + 주세요 (비빔밥 하나 주세요 — a bare native number is normal when ordering), and ask for the bill with 계산해 주세요.",
            "Staff will say 맛있게 드세요 (“Enjoy your meal,” literally “eat deliciously”).",
          ],
          tables: [
            {
              title: "Making requests",
              headers: ["Verb", "-(으)세요", "-아/어 주세요"],
              rows: [["앉다", "앉으세요 (please sit)", "앉아 주세요"], ["말하다", "말하세요", "말해 주세요 (please say it for me)"], ["돕다", "—", "도와주세요 (please help me)"], ["찍다", "찍으세요", "찍어 주세요 (please take it for me)"], ["만들다 (ㄹ)", "만드세요", "만들어 주세요"]],
            },
          ],
          examples: [
            { ko: "여기 앉으세요.", en: "Please sit here." },
            { ko: "천천히 말해 주세요.", en: "Please speak slowly." },
            { ko: "저기요, 물 좀 주세요.", en: "Excuse me, could I get some water?" },
            { ko: "맛있게 드세요.", en: "Enjoy your meal." },
          ],
          pitfalls: [
            "만들으세요 is wrong — ㄹ drops before ㅅ: 만드세요.",
            "Don’t honor yourself: say 저는 가요, never 저는 가세요.",
          ],
        },
        vocab: [
          { ko: "저기요", en: "excuse me! (calling someone)" },
          { ko: "여기요", en: "over here! / excuse me! (calling staff)" },
          { ko: "메뉴", en: "menu" },
          { ko: "불고기", en: "bulgogi (marinated grilled beef)", root: "불 (fire) + 고기 (meat)" },
          { ko: "된장찌개", en: "soybean-paste stew", root: "된장 (soybean paste) + 찌개 (stew)" },
          { ko: "좀", en: "a little; “please” (softener)" },
          { ko: "천천히", en: "slowly" },
          { ko: "도와주세요", en: "please help me", root: "돕다 → 도와 + 주세요" },
          { ko: "드세요", en: "please eat/drink (honorific)", root: "드시다" },
          { ko: "맛있게", en: "deliciously", root: "맛있다 + 게" },
          { ko: "계산해 주세요", en: "the bill, please", root: "계산하다 → 계산해 + 주세요" },
        ],
        questions: [
          {
            type: "fill", before: "앉다 → please: ", after: "", choices: ["앉으세요", "앉세요", "안즈세요", "앉아세요"], answer: "앉으세요",
            translation: "Please sit down.", full: "앉으세요",
            explanation: "Consonant stem → 으세요: 앉으세요 [안즈세요].",
          },
          {
            type: "fill", before: "만들다 → please: ", after: "", choices: ["만드세요", "만들세요", "만들으세요", "만드으세요"], answer: "만드세요",
            translation: "Please make it.", full: "만드세요",
            explanation: "ㄹ drops before ㅅ: 만들 → 만드 + 세요.",
          },
          {
            type: "build", prompt: "Please speak slowly.", answer: ["천천히", "말해", "주세요"], distractors: ["빨리", "말하고"],
            explanation: "천천히 (slowly) + 말해 (말하다 in 아/어 form) + 주세요 = do it for me. 빨리 means quickly.",
          },
          {
            type: "fill", before: "To call the server: ", after: ", 물 좀 주세요.", choices: ["저기요", "네", "괜찮아요", "안녕히 가세요"], answer: "저기요",
            translation: "Excuse me, could I get some water?", full: "저기요, 물 좀 주세요.",
            explanation: "저기요 (or 여기요) gets a server’s attention. 좀 softens the request.",
          },
          {
            type: "listen", audio: "맛있게 드세요", prompt: "What does this mean?", choices: ["Enjoy your meal.", "It’s delicious.", "Please give me food.", "Did you eat well?"], answer: "Enjoy your meal.",
            explanation: "맛있게 (deliciously) + 드세요 (please eat — honorific). Staff and hosts say it when serving food.",
          },
          {
            type: "fill", before: "To your grandmother: 할머니, 많이 ", after: ".", choices: ["드세요", "먹으세요", "먹어", "먹을 거예요"], answer: "드세요",
            translation: "Grandma, please eat a lot.", full: "할머니, 많이 드세요.",
            explanation: "Eating has a special honorific verb, 드시다 → 드세요. 먹으세요 is grammatical but blunt toward an elder; 먹어 is casual.",
          },
          {
            type: "build", prompt: "One bibimbap and one bulgogi, please.", answer: ["비빔밥", "하나", "불고기", "하나", "주세요"], alternatives: [["불고기", "하나", "비빔밥", "하나", "주세요"]], distractors: ["한", "개"],
            explanation: "When ordering, item + bare native number is normal: 비빔밥 하나. 한 is only used directly before a counter.",
          },
        ],
      },
      {
        id: "u7-dialogue",
        type: "dialogue",
        title: "Roleplay: At a Korean Restaurant",
        subtitle: "Get a table, order, and handle the spice question",
        scenario: "You walk into a busy restaurant in Seoul with one friend. You want one bibimbap and one bulgogi — and you can handle spicy food.",
        npc: { name: "직원", role: "server" },
        lines: [
          { speaker: "npc", ko: "어서 오세요. 몇 분이세요?", en: "Welcome. How many are in your party?" },
          {
            speaker: "you", mode: "choose", task: "Say there are two of you.", en: "Two people.",
            options: [
              { ko: "두 명이에요.", correct: true, why: "Native number, shortened before a counter: 둘 → 두 명." },
              { ko: "둘 명이에요.", why: "Before a counter, 둘 shortens to 두." },
              { ko: "이 명이에요.", why: "People are counted with native numbers, not Sino-Korean 이." },
              { ko: "두 분이에요.", why: "분 is the honorific counter — the server uses it for you, but you don’t use it for yourselves." },
            ],
          },
          { speaker: "npc", ko: "이쪽으로 앉으세요. 뭐 드시고 싶으세요?", en: "Please sit over here. What would you like to eat?" },
          {
            speaker: "you", mode: "build", task: "Order one bibimbap and one bulgogi.", en: "One bibimbap and one bulgogi, please.",
            answer: ["비빔밥", "하나", "불고기", "하나", "주세요"], alternatives: [["불고기", "하나", "비빔밥", "하나", "주세요"]], distractors: ["한", "드세요"],
            explanation: "Item + bare number, item + bare number, then 주세요. 드세요 is honorific — that’s for the server to say to you.",
          },
          { speaker: "npc", ko: "비빔밥은 좀 매워요. 괜찮으세요?", en: "The bibimbap is a little spicy. Is that okay?" },
          {
            speaker: "you", mode: "choose", task: "Say it’s fine — you can eat spicy food.", en: "Yes, I can eat spicy food.",
            options: [
              { ko: "네, 매운 음식을 먹을 수 있어요.", correct: true, why: "먹을 수 있어요 = can eat. 매운 음식 = spicy food." },
              { ko: "네, 매운 음식을 먹을 수 없어요.", why: "네 + “I can’t eat it” sends a mixed message." },
              { ko: "네, 매운 음식을 드세요.", why: "드세요 tells the server to eat it — and honors them, not you." },
              { ko: "네, 매운 음식을 먹고 싶어 해요.", why: "싶어 해요 describes someone ELSE’s desire. And the question was whether you can handle it." },
            ],
          },
        ],
      },
    ],
  },

  // ═════════════════════════════ UNIT 8 ═════════════════════════════
  {
    id: "u8",
    number: 8,
    title: "Connecting Clauses: -고, -아서/어서, -지만",
    description: "Stop speaking in choppy sentences: join actions with “and,” give reasons with “so,” and contrast with “but.”",
    glossary: [
      { ko: "먹고", en: "eat, and (then)…", root: "먹다 + 고" },
      { ko: "싸고", en: "cheap, and…", root: "싸다 + 고" },
      { ko: "하고", en: "do, and (then)…; also “and/with” after a noun" },
      { ko: "샤워하고", en: "shower, and (then)…", root: "샤워하다 + 고" },
      { ko: "청소하고", en: "clean, and (then)…", root: "청소하다 + 고" },
      { ko: "학생이고", en: "is a student, and…", root: "학생 + 이고" },
      { ko: "빨래했어요", en: "did the laundry", root: "빨래하다 → 빨래했어요" },
      { ko: "잤어요", en: "slept", root: "자다 → 잤어요" },
      { ko: "바빠서", en: "busy, so…", root: "바쁘다 → 바빠요 → 바빠서" },
      { ko: "늦어서", en: "late, so…", root: "늦다 → 늦어요 → 늦어서" },
      { ko: "배고파서", en: "hungry, so…", root: "배고프다 → 배고파요 → 배고파서" },
      { ko: "걸려서", en: "caught (a cold), so…", root: "걸리다 → 걸려요 → 걸려서" },
      { ko: "피곤해서", en: "tired, so…", root: "피곤하다 → 피곤해서" },
      { ko: "일어나서", en: "got up, so / and then…", root: "일어나다 → 일어나서" },
      { ko: "와", en: "come (아/어 form)", root: "오다 → 와" },
      { ko: "만나", en: "meet (아/어 form)", root: "만나다 → 만나" },
      { ko: "어렵지만", en: "difficult, but…", root: "어렵다 + 지만" },
      { ko: "바빴지만", en: "was busy, but…", root: "바빴다 + 지만" },
      { ko: "바쁘지만", en: "busy, but…", root: "바쁘다 + 지만" },
      { ko: "좋아하지만", en: "like, but…", root: "좋아하다 + 지만" },
      { ko: "죄송하지만", en: "excuse me, but… (lit. I’m sorry, but)", root: "죄송하다 + 지만" },
      { ko: "학생이지만", en: "is a student, but…", root: "학생 + 이지만" },
      { ko: "놓쳤어요", en: "missed (a bus, train)", root: "놓치다 → 놓쳐요 → 놓쳤어요" },
      { ko: "버스", en: "bus" },
      { ko: "왜", en: "why" },
      { ko: "이렇게", en: "like this, so (much)" },
      { ko: "늦었어요", en: "was late", root: "늦다 → 늦었어요" },
      { ko: "늦었군요", en: "(so) you were late! (realization)", root: "늦었다 + 군요 (oh, I see)" },
      { ko: "무슨", en: "what (kind of)" },
      { ko: "일", en: "matter, thing that happens; work" },
      { ko: "있었어요", en: "there was / had", root: "있다 → 있었어요" },
      { ko: "많이", en: "a lot, very" },
      { ko: "이", en: "this (before a noun)", homograph: true },
      { ko: "싸", en: "stem of 싸다 (cheap)" },
      { ko: "늦다", en: "to be late (dictionary form)" },
      { ko: "와서", en: "come, so… / come and…", root: "오다 → 와요 → 와서" },
      { ko: "왔어요", en: "came; (rain) fell", root: "오다 → 와요 → 왔어요" },
      { ko: "아", en: "ah, oh (interjection)" },
    ],
    lessons: [
      {
        id: "u8-go",
        title: "And / And Then: -고",
        subtitle: "List facts and string actions together",
        grammarNote: {
          title: "-고 glues clauses together — the last verb carries the tense",
          points: [
            "Stem + 고 joins two clauses with “and.” Like -고 싶다, it attaches straight to the stem: no harmony, no irregular changes (먹고, 듣고, 덥고).",
            "Meaning 1 — listing: 이 식당은 싸고 맛있어요 (This restaurant is cheap and delicious).",
            "Meaning 2 — sequence (“and then”): 아침을 먹고 학교에 가요 (I eat breakfast and then go to school).",
            "Only the final verb carries tense and politeness — it covers the whole sentence. 아침을 먹고 학교에 갔어요 = I ate breakfast and went to school. Don’t mark the first verb: 먹었고 is for listing separate past facts, not sequences.",
            "The copula: noun + 이고 (consonant) / 고 (vowel): 저는 학생이고 동생은 회사원이에요.",
            "-고 joins VERBS and ADJECTIVES only. To join nouns, use 하고: 커피하고 빵 (coffee and bread).",
            "To start a new sentence with “and,” use 그리고: 아침을 먹었어요. 그리고 학교에 갔어요.",
          ],
          tables: [
            {
              title: "Three ways to say “and”",
              headers: ["Joining", "Use", "Example"],
              rows: [["two clauses", "stem + 고", "샤워하고 자요"], ["two nouns", "N하고 N", "커피하고 빵"], ["two sentences", "그리고 (at the start)", "…먹었어요. 그리고 잤어요."]],
            },
          ],
          examples: [
            { ko: "아침을 먹고 학교에 가요.", en: "I eat breakfast and then go to school." },
            { ko: "이 식당은 싸고 맛있어요.", en: "This restaurant is cheap and delicious." },
            { ko: "저는 학생이고 동생은 회사원이에요.", en: "I’m a student, and my sibling is an office worker." },
            { ko: "숙제를 하고 잤어요.", en: "I did my homework and then went to sleep." },
          ],
          pitfalls: [
            "커피고 빵 is wrong — nouns join with 하고: 커피하고 빵.",
            "In a sequence, don’t put past tense on the first verb: 먹고 갔어요, not 먹었고 갔어요.",
          ],
        },
        vocab: [
          { ko: "숙제", en: "homework", root: "宿題" },
          { ko: "하고", en: "and, with (between nouns)" },
          { ko: "그리고", en: "and (at the start of a sentence)" },
          { ko: "샤워해요", en: "take a shower", root: "샤워하다" },
          { ko: "청소해요", en: "clean (the house)", root: "淸掃 + 하다" },
          { ko: "빨래해요", en: "do the laundry", root: "빨래 (laundry) + 하다" },
          { ko: "설거지해요", en: "wash the dishes", root: "설거지 (dishwashing) + 하다" },
        ],
        questions: [
          {
            type: "fill", before: "먹다 + and then: ", after: " 학교에 가요.", choices: ["먹고", "먹어고", "먹었고", "먹으고"], answer: "먹고",
            translation: "I eat and then go to school.", full: "먹고 학교에 가요.",
            explanation: "-고 attaches straight to the stem: 먹 + 고. The tense comes from the last verb, 가요.",
          },
          {
            type: "fill", before: "This restaurant is cheap and delicious: 이 식당은 싸", after: " 맛있어요.", choices: ["고", "서", "지만", "하고"], answer: "고",
            translation: "This restaurant is cheap and delicious.", full: "이 식당은 싸고 맛있어요.",
            explanation: "Listing two qualities → -고. 싸서 would mean “it’s cheap, so it’s delicious.”",
          },
          {
            type: "build", prompt: "I did my homework and then slept.", answer: ["숙제를", "하고", "잤어요"], distractors: ["자요", "숙제가"],
            explanation: "숙제를 하고 (did homework, and then) + 잤어요. The final past tense covers both actions.",
          },
          {
            type: "fill", before: "Coffee and bread (two nouns): 커피", after: " 빵", choices: ["하고", "고", "이고", "지만"], answer: "하고",
            translation: "coffee and bread", full: "커피하고 빵",
            explanation: "Nouns join with 하고. -고 is only for verbs and adjectives.",
          },
          {
            type: "listen", audio: "샤워하고 아침을 먹어요", prompt: "What do you hear?", choices: ["I shower and then eat breakfast.", "I eat breakfast and then shower.", "I showered and ate breakfast.", "I don’t shower before breakfast."], answer: "I shower and then eat breakfast.",
            explanation: "샤워하고 (shower, and then) + 아침을 먹어요. Order of clauses = order of events.",
          },
          {
            type: "fill", before: "I’m a student, and my sibling is an office worker: 저는 학생이", after: " 동생은 회사원이에요.", choices: ["고", "서", "요", "하고"], answer: "고",
            translation: "I’m a student, and my sibling is an office worker.", full: "저는 학생이고 동생은 회사원이에요.",
            explanation: "The copula 이다 + 고 → 이고 lists the two facts.",
          },
          {
            type: "build", prompt: "I cleaned and then did the laundry.", answer: ["청소하고", "빨래했어요"], distractors: ["빨래해요", "청소해서"],
            explanation: "청소하고 (cleaned, and then) + 빨래했어요 (past). 청소해서 would make cleaning the reason for doing laundry.",
          },
        ],
      },
      {
        id: "u8-aseo",
        title: "Because / So: -아서/어서",
        subtitle: "Reasons, and actions that set up the next one",
        grammarNote: {
          title: "-아서/어서 = “(reason), so (result)”",
          points: [
            "-아서/어서 links a reason to its result: 배고파서 밥을 먹었어요 (I was hungry, so I ate).",
            "It’s built from the 아/어 form you know from the present tense — take the present, drop 요, add 서: 바빠요 → 바빠서; 먹어요 → 먹어서; 해요 → 해서; 와요 → 와서; 더워요 → 더워서.",
            "Like -고, the first clause NEVER takes past tense — the final verb sets the time: 늦게 일어나서 지각했어요 (I got up late, so I was late). Never 일어났어서.",
            "It can’t be followed by a command or a suggestion (“…, so please …” / “…, so let’s …”). For those, Korean uses -(으)니까, coming in a later unit. For now, use -아서 with statements and questions.",
            "Second meaning — a setup action: the first action makes the second possible, usually at the same place or with the same thing. 친구를 만나서 영화를 봤어요 = I met a friend and (with them) watched a movie. Compare 친구를 만나고 영화를 봤어요 = I met a friend, and then (separately) watched a movie.",
            "The most useful phrase in this unit: 늦어서 미안해요 (Sorry I’m late — literally “I’m late, so I’m sorry”). Also 만나서 반갑습니다 from Unit 1 — now you know why it’s 만나서!",
            "To start a new sentence with “so,” use 그래서: 비가 왔어요. 그래서 집에 있었어요.",
          ],
          tables: [
            {
              title: "Present → -아서/어서",
              headers: ["Dictionary", "Present", "Because / so"],
              rows: [["바쁘다", "바빠요", "바빠서"], ["늦다", "늦어요", "늦어서"], ["피곤하다", "피곤해요", "피곤해서"], ["오다", "와요", "와서"], ["덥다 (ㅂ)", "더워요", "더워서"], ["배고프다", "배고파요", "배고파서"]],
            },
          ],
          examples: [
            { ko: "배고파서 밥을 먹었어요.", en: "I was hungry, so I ate." },
            { ko: "늦어서 미안해요.", en: "Sorry I’m late." },
            { ko: "비가 와서 집에 있었어요.", en: "It rained, so I stayed home." },
            { ko: "친구를 만나서 커피를 마셨어요.", en: "I met a friend and had coffee (with them)." },
          ],
          pitfalls: [
            "늦었어서 is wrong — no tense before -아서: 늦어서.",
            "비가 와서 우산을 가져가세요 (“it’s raining, so take an umbrella”) is wrong — no commands after -아서.",
          ],
        },
        vocab: [
          { ko: "늦어요", en: "is late", root: "늦다" },
          { ko: "늦게", en: "late (adverb)" },
          { ko: "일찍", en: "early" },
          { ko: "비", en: "rain" },
          { ko: "비가 와요", en: "it’s raining", root: "비 (rain) + 오다 (come)" },
          { ko: "지각했어요", en: "was late (for school/work)", root: "遲刻 + 하다" },
          { ko: "감기", en: "a cold", root: "感氣" },
          { ko: "감기에 걸렸어요", en: "caught a cold", root: "걸리다 (to be caught)" },
          { ko: "그래서", en: "so, therefore (at the start of a sentence)" },
        ],
        questions: [
          {
            type: "fill", before: "바쁘다 → because: ", after: " 못 갔어요.", choices: ["바빠서", "바쁘서", "바빴어서", "바쁘고"], answer: "바빠서",
            translation: "I was busy, so I couldn’t go.", full: "바빠서 못 갔어요.",
            explanation: "Present 바빠요 (ㅡ drops) → 바빠서. No past tense before -아서 — 갔어요 at the end sets the time.",
          },
          {
            type: "fill", before: "늦다: ", after: " 미안해요.", choices: ["늦어서", "늦아서", "늦었어서", "늦고"], answer: "늦어서",
            translation: "Sorry I’m late.", full: "늦어서 미안해요.",
            explanation: "늦 ends in a consonant and its vowel ㅡ isn’t ㅏ/ㅗ → 어서: 늦어서. (ㅡ only drops when it ENDS the stem, as in 바쁘다 → 바빠서.)",
          },
          {
            type: "fill", before: "비가 와", after: " 집에 있었어요.", choices: ["서", "고", "지만", "요"], answer: "서",
            translation: "It rained, so I stayed home.", full: "비가 와서 집에 있었어요.",
            explanation: "와 (from 오다) + 서 gives the reason. 와고 isn’t a form; 오고 would just mean “and.”",
          },
          {
            type: "build", prompt: "I was hungry, so I ate.", answer: ["배고파서", "밥을", "먹었어요"], distractors: ["배고팠어서", "배고프고"],
            explanation: "Reason clause without tense (배고파서) + result with the past (먹었어요).",
          },
          {
            type: "listen", audio: "감기에 걸려서 학교에 못 갔어요", prompt: "What do you hear?", choices: ["I caught a cold, so I couldn’t go to school.", "I went to school with a cold.", "I didn’t want to go to school.", "I’ll go to school after my cold."], answer: "I caught a cold, so I couldn’t go to school.",
            explanation: "감기에 걸려서 (caught a cold, so) + 학교에 못 갔어요 (couldn’t go to school).",
          },
          {
            type: "fill", before: "I met a friend and watched a movie (with them): 친구를 만나", after: " 영화를 봤어요.", choices: ["서", "고", "지만", "도"], answer: "서",
            translation: "I met a friend and (together) watched a movie.", full: "친구를 만나서 영화를 봤어요.",
            explanation: "-아서 links a setup action to what follows from it — you met, and then watched together. 만나고 would just list two separate events.",
          },
          {
            type: "fill", before: "피곤하다 → because: ", after: " 일찍 잤어요.", choices: ["피곤해서", "피곤하서", "피곤했어서", "피곤하고서"], answer: "피곤해서",
            translation: "I was tired, so I went to bed early.", full: "피곤해서 일찍 잤어요.",
            explanation: "하다 → 해, so 피곤하다 → 피곤해서.",
          },
        ],
      },
      {
        id: "u8-jiman",
        title: "But: -지만",
        subtitle: "Contrast — plus 하지만, 그리고, 그래서",
        grammarNote: {
          title: "-지만 = “…, but …” — and it CAN take tense",
          points: [
            "Stem + 지만 contrasts two clauses: 한국어는 어렵지만 재미있어요 (Korean is difficult but fun). It attaches straight to the stem — no harmony, no irregular changes: 어렵지만 (not 어려워지만).",
            "Unlike -고 and -아서, -지만 can carry past tense on the first clause: 어제는 바빴지만 오늘은 괜찮아요 (I was busy yesterday, but today I’m fine).",
            "The topic marker 은/는 often marks the two things being contrasted: 커피는 좋아하지만 차는 안 좋아해요.",
            "Nouns: after a consonant + 이지만 (학생이지만); after a vowel, 이지만 usually shortens to 지만 (의사지만).",
            "Softening: -지만 politely opens a request or interruption: 죄송하지만… (Sorry, but…), 실례지만… (Excuse me, but…).",
            "Sentence-starting connectors: 하지만 (but), 그리고 (and), 그래서 (so). They begin a NEW sentence; -지만/-고/-아서 join WITHIN one.",
          ],
          tables: [
            {
              title: "Connectors at a glance",
              headers: ["Meaning", "Inside a sentence", "Starting a sentence", "Tense on clause 1?"],
              rows: [["and / and then", "-고", "그리고", "no (in sequences)"], ["so / because", "-아서/어서", "그래서", "never"], ["but", "-지만", "하지만", "yes"]],
            },
          ],
          examples: [
            { ko: "한국어는 어렵지만 재미있어요.", en: "Korean is difficult but fun." },
            { ko: "어제는 바빴지만 오늘은 괜찮아요.", en: "I was busy yesterday, but today I’m fine." },
            { ko: "죄송하지만, 화장실이 어디에 있어요?", en: "Excuse me, but where is the restroom?" },
            { ko: "비싸요. 하지만 맛있어요.", en: "It’s expensive. But it’s delicious." },
          ],
          pitfalls: [
            "어려워지만 is wrong — 지 starts with a consonant, so the ㅂ irregular doesn’t kick in: 어렵지만.",
            "하지만 starts a sentence; it can’t replace -지만 in the middle of one (어렵 하지만 ✗).",
          ],
        },
        vocab: [
          { ko: "하지만", en: "but, however (at the start of a sentence)" },
          { ko: "어려워요", en: "is difficult", root: "어렵다 (ㅂ irregular)" },
          { ko: "쉬워요", en: "is easy", root: "쉽다 (ㅂ irregular)" },
          { ko: "맛없어요", en: "tastes bad", root: "맛 (taste) + 없다" },
          { ko: "죄송하지만", en: "excuse me, but… (lit. sorry, but)" },
          { ko: "요리", en: "cooking; dish", root: "料理" },
        ],
        questions: [
          {
            type: "fill", before: "어렵다 + but: 한국어는 ", after: " 재미있어요.", choices: ["어렵지만", "어려워지만", "어렵어지만", "어려지만"], answer: "어렵지만",
            translation: "Korean is difficult but fun.", full: "한국어는 어렵지만 재미있어요.",
            explanation: "-지만 starts with a consonant, so the ㅂ irregular doesn’t apply: 어렵 + 지만.",
          },
          {
            type: "fill", before: "I was busy yesterday, but today I’m fine: 어제는 ", after: " 오늘은 괜찮아요.", choices: ["바빴지만", "바쁘지만", "바빠서", "바쁘고"], answer: "바빴지만",
            translation: "I was busy yesterday, but today I’m fine.", full: "어제는 바빴지만 오늘은 괜찮아요.",
            explanation: "-지만 can carry its own tense. Yesterday is past → 바빴지만. 바빠서 would mean “because I was busy.”",
          },
          {
            type: "build", prompt: "I like coffee, but I don’t like tea.", answer: ["커피는", "좋아하지만", "차는", "안", "좋아해요"], distractors: ["좋아해서", "못"],
            explanation: "Contrast with 은/는 on both items + -지만. Not liking something is a choice/fact → 안, not 못.",
          },
          {
            type: "fill", before: "New sentence starting with “But”: 비싸요. ", after: " 맛있어요.", choices: ["하지만", "지만", "그리고", "그래서"], answer: "하지만",
            translation: "It’s expensive. But it’s delicious.", full: "비싸요. 하지만 맛있어요.",
            explanation: "하지만 opens a new sentence. A bare -지만 must attach to a stem.",
          },
          {
            type: "listen", audio: "죄송하지만, 화장실이 어디에 있어요?", prompt: "What do you hear?", choices: ["Excuse me, but where is the restroom?", "Sorry, there’s no restroom.", "Where is the restroom? Thanks.", "Is the restroom here?"], answer: "Excuse me, but where is the restroom?",
            explanation: "죄송하지만 (sorry, but…) softens the question that follows.",
          },
          {
            type: "fill", before: "It rained, so I stayed home: 비가 왔어요. ", after: " 집에 있었어요.", choices: ["그래서", "하지만", "그리고", "그럼"], answer: "그래서",
            translation: "It rained. So I stayed home.", full: "비가 왔어요. 그래서 집에 있었어요.",
            explanation: "Cause → result across two sentences = 그래서. 하지만 would contrast; 그리고 would just add.",
          },
          {
            type: "fill", before: "My friend is a student, but he cooks well: 제 친구는 학생", after: " 요리를 잘해요.", choices: ["이지만", "지만", "하지만", "이고"], answer: "이지만",
            translation: "My friend is a student, but he cooks well.", full: "제 친구는 학생이지만 요리를 잘해요.",
            explanation: "Noun ending in a consonant + 이지만. 이고 would mean “and,” losing the contrast.",
          },
        ],
      },
      {
        id: "u8-dialogue",
        type: "dialogue",
        title: "Roleplay: Running Late",
        subtitle: "Apologize, explain why, and make it right",
        scenario: "You arrive 20 minutes late to meet your friend 지수 at a café. You woke up late and missed the bus. You’re busy today, but free tomorrow.",
        npc: { name: "지수", role: "friend" },
        lines: [
          { speaker: "npc", ko: "왜 이렇게 늦었어요?", en: "Why are you so late?" },
          {
            speaker: "you", mode: "choose", task: "Apologize for being late.", en: "Sorry I’m late.",
            options: [
              { ko: "늦어서 미안해요.", correct: true, why: "늦어서 (I’m late, so) + 미안해요 — the standard apology. No tense before -아서." },
              { ko: "늦었어서 미안해요.", why: "-아서/어서 never takes past tense: 늦어서." },
              { ko: "늦고 미안해요.", why: "-고 just lists; it doesn’t express “sorry BECAUSE I’m late.”" },
              { ko: "늦지만 미안해요.", why: "“I’m late, but I’m sorry” — the contrast makes no sense." },
            ],
          },
          { speaker: "npc", ko: "괜찮아요. 무슨 일 있었어요?", en: "It’s okay. Did something happen?" },
          {
            speaker: "you", mode: "build", task: "Explain: you got up late, so you missed the bus.", en: "I got up late, so I missed the bus.",
            answer: ["늦게", "일어나서", "버스를", "놓쳤어요"], distractors: ["일어났어서", "일어나지만"],
            explanation: "Reason with -아서 and no tense (일어나서), result in the past (놓쳤어요).",
          },
          { speaker: "npc", ko: "아, 그래서 늦었군요. 오늘 많이 바빠요?", en: "Ah, so that’s why you were late. Are you very busy today?" },
          {
            speaker: "you", mode: "choose", task: "Say you’re busy today, but you have time tomorrow.", en: "I’m busy today, but I have time tomorrow.",
            options: [
              { ko: "오늘은 바쁘지만 내일은 시간이 있어요.", correct: true, why: "-지만 contrasts today and tomorrow, each marked with 은/는." },
              { ko: "오늘은 바빠서 내일은 시간이 있어요.", why: "-아서 makes being busy the REASON you’re free tomorrow — that’s not what you mean." },
              { ko: "오늘은 바쁘지만 내일은 시간이 없어요.", why: "That says you DON’T have time tomorrow." },
              { ko: "오늘은 바쁘고 내일은 시간이 없어요.", why: "That says you’re busy today AND not free tomorrow." },
            ],
          },
        ],
      },
    ],
  },

  // ═════════════════════════════ UNIT 9 ═════════════════════════════
  {
    id: "u9",
    number: 9,
    title: "Directions, Transit & Locations",
    description: "Say where things are, give and follow directions, and get around by subway and bus.",
    glossary: [
      { ko: "의자", en: "chair" },
      { ko: "은행하고", en: "the bank and…", root: "은행 + 하고" },
      { ko: "앞에서", en: "in front of (as the place of an action)", root: "앞 + 에서" },
      { ko: "만나요", en: "meet; let’s meet" },
      { ko: "카페", en: "café" },
      { ko: "서울역", en: "Seoul Station", root: "서울 + 역 (驛, station)" },
      { ko: "가세요", en: "please go (honorific request)" },
      { ko: "말해", en: "say/speak (아/어 form, before 주세요)" },
      { ko: "십", en: "ten (Sino-Korean)" },
      { ko: "건너서", en: "cross, and then…", root: "건너다 + 서" },
      { ko: "타고", en: "ride, and (then)…", root: "타다 + 고" },
      { ko: "시청역", en: "City Hall Station", root: "市廳 (city hall) + 역" },
      { ko: "내리세요", en: "please get off", root: "내리다 + 세요" },
      { ko: "이호선", en: "Line 2", root: "이 (2) + 호선" },
      { ko: "삼호선", en: "Line 3", root: "삼 (3) + 호선" },
      { ko: "일호선", en: "Line 1", root: "일 (1) + 호선" },
      { ko: "갈아타세요", en: "please transfer", root: "갈아타다 + 세요" },
      { ko: "나오세요", en: "please come out", root: "나오다 + 세요" },
      { ko: "삼", en: "three (Sino-Korean)" },
      { ko: "오", en: "five (Sino-Korean)" },
      { ko: "도와드릴까요", en: "shall I help you? (humble)", root: "돕다 → 도와 + 드리다 (humble give) + ㄹ까요" },
      { ko: "경복궁", en: "Gyeongbokgung Palace", root: "景福宮" },
      { ko: "경복궁역", en: "Gyeongbokgung Station" },
      { ko: "종로삼가역", en: "Jongno 3-ga Station" },
      { ko: "어디에서", en: "where (as the place of an action); from where" },
      { ko: "내려요", en: "get off", root: "내리다 → 내려요" },
    ],
    lessons: [
      {
        id: "u9-position",
        title: "Position Words: 위, 아래, 앞, 뒤, 옆",
        subtitle: "On, under, in front of, behind, next to",
        grammarNote: {
          title: "Position words are nouns that come AFTER the landmark",
          points: [
            "English puts the relation first (“ON the desk”). Korean is head-final, so it goes landmark → position word → particle: 책상 위에 (desk top-at = on the desk). Same verb-last logic as everything else.",
            "Position words are nouns: 위 (top/on/above), 아래 (below/under), 밑 (directly underneath), 앞 (front), 뒤 (back/behind), 옆 (side/next to), 안 (inside), 밖 (outside), 사이 (between), 근처 (near, in the vicinity), 건너편 (across from).",
            "Add 에 for where something IS, and 에서 for where something HAPPENS: 학교 앞에 있어요 (it’s in front of the school) vs 학교 앞에서 만나요 (let’s meet in front of the school).",
            "The Unit 2 frames still apply: [thing]은/는 [landmark] [position]에 있어요 for a known thing; [landmark] [position]에 [thing]이/가 있어요 to introduce something new.",
            "“Between A and B” = A하고 B 사이에: 은행하고 카페 사이에.",
            "Liaison makes these sound different from their spelling: 앞에 [아페], 옆에 [여페], 밖에 [바께].",
          ],
          tables: [
            {
              title: "Position words",
              headers: ["Korean", "Meaning", "Example"],
              rows: [["위", "on, above", "책상 위에"], ["아래 / 밑", "under, below", "의자 밑에"], ["앞", "in front of", "학교 앞에"], ["뒤", "behind", "병원 뒤에"], ["옆", "next to", "은행 옆에"], ["안 / 밖", "inside / outside", "가방 안에, 밖에"], ["사이", "between", "은행하고 카페 사이에"], ["근처", "near", "역 근처에"], ["건너편", "across from", "길 건너편에"]],
            },
          ],
          examples: [
            { ko: "고양이가 의자 밑에 있어요.", en: "The cat is under the chair." },
            { ko: "편의점은 은행 옆에 있어요.", en: "The convenience store is next to the bank." },
            { ko: "학교 앞에서 만나요.", en: "Let’s meet in front of the school." },
            { ko: "약국은 병원하고 카페 사이에 있어요.", en: "The pharmacy is between the hospital and the café." },
          ],
          pitfalls: [
            "위에 책상 is backwards — landmark first: 책상 위에.",
            "학교 앞에 만나요 is wrong — meeting is an action: 학교 앞에서 만나요.",
          ],
        },
        vocab: [
          { ko: "아래", en: "below, under" },
          { ko: "밑", en: "underneath, the bottom" },
          { ko: "앞", en: "front; in front of", ex: "앞에 [아페]" },
          { ko: "뒤", en: "back; behind" },
          { ko: "밖", en: "outside", ex: "밖에 [바께]" },
          { ko: "사이", en: "between; gap" },
          { ko: "근처", en: "nearby, vicinity", root: "近處" },
          { ko: "건너편", en: "the other side, across from" },
          { ko: "은행", en: "bank", root: "銀行" },
          { ko: "편의점", en: "convenience store", root: "便宜店 (convenience shop)" },
          { ko: "약국", en: "pharmacy", root: "藥局 (medicine office)" },
          { ko: "병원", en: "hospital, clinic", root: "病院 (illness institution)" },
          { ko: "고양이", en: "cat" },
        ],
        questions: [
          {
            type: "fill", before: "The cat is under the chair: 고양이가 의자 ", after: " 있어요.", choices: ["밑에", "위에", "앞에", "밑에서"], answer: "밑에",
            translation: "The cat is under the chair.", full: "고양이가 의자 밑에 있어요.",
            explanation: "밑 = underneath, + 에 because the cat is simply located there. 밑에서 would mark an action happening under the chair.",
          },
          {
            type: "fill", before: "Meet in front of the school: 학교 앞", after: " 만나요.", choices: ["에서", "에", "을", "이"], answer: "에서",
            translation: "Let’s meet in front of the school.", full: "학교 앞에서 만나요.",
            explanation: "Meeting is an action → 에서. (Being there would be 앞에 있어요.)",
          },
          {
            type: "build", prompt: "The convenience store is next to the bank.", answer: ["편의점은", "은행", "옆에", "있어요"], distractors: ["옆에서", "은행이"],
            explanation: "Topic (편의점은) + landmark (은행) + position (옆) + 에 + 있어요.",
          },
          {
            type: "listen", audio: "약국은 병원 뒤에 있어요", prompt: "What do you hear?", choices: ["The pharmacy is behind the hospital.", "The pharmacy is in front of the hospital.", "The pharmacy is next to the hospital.", "The pharmacy is inside the hospital."], answer: "The pharmacy is behind the hospital.",
            explanation: "병원 (hospital) + 뒤 (behind) + 에 있어요.",
          },
          {
            type: "fill", before: "between the bank and the café: 은행하고 카페 ", after: "에", choices: ["사이", "옆", "근처", "안"], answer: "사이",
            translation: "between the bank and the café", full: "은행하고 카페 사이에",
            explanation: "“Between A and B” = A하고 B 사이에. Both landmarks come first, then 사이.",
          },
          {
            type: "listen", audio: "화장실은 밖에 있어요", prompt: "What do you hear?", choices: ["The restroom is outside.", "The restroom is inside.", "The restroom is upstairs.", "There’s no restroom."], answer: "The restroom is outside.",
            explanation: "밖 (outside) + 에, pronounced [바께] by liaison.",
          },
          {
            type: "build", prompt: "Is there a pharmacy nearby?", answer: ["근처에", "약국이", "있어요?"], alternatives: [["약국이", "근처에", "있어요?"]], distractors: ["약국을", "근처에서"],
            explanation: "Place first (근처에), then the new thing with 이/가, then 있어요?",
          },
        ],
      },
      {
        id: "u9-direction",
        title: "Direction & Means: -(으)로",
        subtitle: "Toward the right, by bus, in Korean",
        grammarNote: {
          title: "-(으)로 marks the path: where you head, and how you get there",
          points: [
            "Meaning 1 — direction (“toward”): 오른쪽으로 가세요 (go to the right), 이쪽으로 오세요 (come this way).",
            "Meaning 2 — means or tool (“by / with / in”): 버스로 가요 (by bus), 카드로 계산해요 (pay by card), 한국어로 말해요 (speak in Korean).",
            "Form: after a vowel → 로 (버스로, 카드로); after ㄹ → 로 too (지하철로, 연필로); after any other consonant → 으로 (오른쪽으로, 왼쪽으로). Mechanism: ㄹ is a liquid sound that flows straight into 로, so it doesn’t need the buffer vowel 으.",
            "With destinations, 에 = the endpoint (학교에 가요), (으)로 = the direction you’re heading (학교로 가요). Both work for “go to school”; for turning, only (으)로 works: 왼쪽으로 가세요.",
            "Asking the way: 서울역에 어떻게 가요? (How do I get to Seoul Station?) Start politely with 실례지만… (Excuse me, but…).",
            "On foot = 걸어서 (걷다, ㄷ irregular + 아서): 걸어서 가요 (I walk there). How long it takes = 걸리다: 걸어서 십 분 걸려요 (It takes 10 minutes on foot).",
            "Direction words: 오른쪽 (right), 왼쪽 (left), 똑바로 (straight), 길 (road, street), 건너다 (cross): 길을 건너세요.",
          ],
          tables: [
            {
              title: "로 or 으로?",
              headers: ["Noun ends in", "Example", "With (으)로"],
              rows: [["vowel", "버스, 택시, 카드, 한국어", "버스로, 택시로, 카드로, 한국어로"], ["ㄹ", "지하철, 연필", "지하철로, 연필로"], ["other consonant", "오른쪽, 왼쪽", "오른쪽으로, 왼쪽으로"]],
            },
          ],
          examples: [
            { ko: "오른쪽으로 가세요.", en: "Go to the right." },
            { ko: "지하철로 학교에 가요.", en: "I go to school by subway." },
            { ko: "한국어로 말해 주세요.", en: "Please say it in Korean." },
            { ko: "걸어서 십 분 걸려요.", en: "It takes ten minutes on foot." },
          ],
          pitfalls: [
            "지하철으로 is wrong — nouns ending in ㄹ take 로: 지하철로.",
            "“On foot” is 걸어서, not 걸어로 or 발로.",
          ],
        },
        vocab: [
          { ko: "오른쪽", en: "right (side)" },
          { ko: "왼쪽", en: "left (side)" },
          { ko: "똑바로", en: "straight (ahead)" },
          { ko: "길", en: "road, street; way" },
          { ko: "건너요", en: "cross (a street)", root: "건너다" },
          { ko: "어떻게", en: "how" },
          { ko: "걸어서", en: "on foot", root: "걷다 (ㄷ irregular) + 아서" },
          { ko: "걸려요", en: "(it) takes (time)", root: "걸리다" },
          { ko: "지하철", en: "subway", root: "地下鐵 (underground iron)" },
          { ko: "버스", en: "bus" },
          { ko: "택시", en: "taxi" },
          { ko: "실례지만", en: "excuse me, but…", root: "失禮 + 이지만" },
        ],
        questions: [
          {
            type: "fill", before: "버스", after: " 가요.", choices: ["로", "으로", "에서", "를"], answer: "로",
            translation: "I go by bus.", full: "버스로 가요.",
            explanation: "Means of transport → (으)로. 버스 ends in a vowel → 로.",
          },
          {
            type: "fill", before: "지하철", after: " 가요.", choices: ["로", "으로", "에", "을"], answer: "로",
            translation: "I go by subway.", full: "지하철로 가요.",
            explanation: "지하철 ends in ㄹ, and ㄹ takes plain 로 — no 으 needed.",
          },
          {
            type: "fill", before: "Go to the right: 오른쪽", after: " 가세요.", choices: ["으로", "로", "에서", "을"], answer: "으로",
            translation: "Please go to the right.", full: "오른쪽으로 가세요.",
            explanation: "Direction → (으)로. 오른쪽 ends in ㄱ (not ㄹ) → 으로.",
          },
          {
            type: "build", prompt: "Please say it in Korean.", answer: ["한국어로", "말해", "주세요"], distractors: ["한국어를", "한국어에서"],
            explanation: "The language you speak IN is a means → 한국어로. 말해 주세요 = please say (it for me).",
          },
          {
            type: "listen", audio: "서울역에 어떻게 가요?", prompt: "What do you hear?", choices: ["How do I get to Seoul Station?", "Where is Seoul Station?", "How long to Seoul Station?", "Is this Seoul Station?"], answer: "How do I get to Seoul Station?",
            explanation: "서울역에 (to Seoul Station) + 어떻게 (how) + 가요 (go).",
          },
          {
            type: "fill", before: "It takes 10 minutes on foot: ", after: " 십 분 걸려요.", choices: ["걸어서", "걸어로", "걷어서", "걸으로"], answer: "걸어서",
            translation: "It takes ten minutes on foot.", full: "걸어서 십 분 걸려요.",
            explanation: "걷다 is ㄷ irregular: before a vowel ㄷ → ㄹ, so 걷 + 어서 → 걸어서.",
          },
          {
            type: "listen", audio: "길을 건너서 왼쪽으로 가세요", prompt: "What do you hear?", choices: ["Cross the street and go left.", "Go straight and turn right.", "Don’t cross the street.", "It’s on the left side of the street."], answer: "Cross the street and go left.",
            explanation: "길을 건너서 (cross the street and then) + 왼쪽으로 가세요 (go to the left).",
          },
        ],
      },
      {
        id: "u9-transit",
        title: "Subway & Bus: 타다, 갈아타다, 내리다",
        subtitle: "Ride, transfer, get off — each with its own particle",
        grammarNote: {
          title: "Each transit verb pairs with its own particle",
          points: [
            "타다 (ride, take) takes 을/를: 지하철을 타요, 버스를 타요. (버스에 타요 is also heard — it focuses on getting INTO the bus.)",
            "내리다 (get off) takes 에서, because you’re leaving FROM a place: 다음 역에서 내리세요.",
            "갈아타다 (transfer) = 갈다 (change) + 아 + 타다 (ride). Where you change → 에서; the line you change TO → (으)로: 시청역에서 이호선으로 갈아타세요.",
            "Subway lines are Sino-Korean numbers + 호선 (號線): 이호선 (Line 2), 삼호선 (Line 3). Exits: number + 번 출구 — 오 번 출구 (Exit 5). Labels are always Sino-Korean.",
            "Places: 역 (station), 정류장 (bus stop), 출구 (exit). Card: 교통카드 (transit card).",
            "How long: 얼마나 걸려요? — 이십 분쯤 걸려요 (About twenty minutes).",
            "Chain the steps with -고 (Unit 8): 지하철을 타고 시청역에서 내리세요. With vehicles, Korean uses 타고 — “ride it and (while on it) …”.",
          ],
          tables: [
            {
              title: "Verb + particle",
              headers: ["Verb", "Particle", "Example"],
              rows: [["타다 (ride)", "을/를", "지하철을 타요"], ["내리다 (get off)", "에서", "다음 역에서 내려요"], ["갈아타다 (transfer)", "에서 (where) + (으)로 (to)", "시청역에서 이호선으로 갈아타요"], ["나오다 (come out)", "(으)로 (via)", "오 번 출구로 나오세요"]],
            },
          ],
          examples: [
            { ko: "지하철을 타고 시청역에서 내리세요.", en: "Take the subway and get off at City Hall Station." },
            { ko: "다음 역에서 이호선으로 갈아타세요.", en: "Transfer to Line 2 at the next station." },
            { ko: "삼 번 출구로 나오세요.", en: "Come out through Exit 3." },
            { ko: "얼마나 걸려요?", en: "How long does it take?" },
          ],
          pitfalls: [
            "다음 역에 내려요 → 다음 역에서 내려요 (you get off FROM the station).",
            "Line and exit numbers are Sino-Korean: 이호선, 오 번 출구 — never 두 호선 or 다섯 번 출구.",
          ],
        },
        vocab: [
          { ko: "타요", en: "ride, take (transport)", root: "타다" },
          { ko: "내려요", en: "get off", root: "내리다" },
          { ko: "갈아타요", en: "transfer", root: "갈다 (change) + 타다 (ride)" },
          { ko: "역", en: "station", root: "驛" },
          { ko: "정류장", en: "(bus) stop", root: "停留場" },
          { ko: "출구", en: "exit", root: "出口 (out + mouth)" },
          { ko: "호선", en: "(subway) line", root: "號線" },
          { ko: "번", en: "number (label: 오 번 출구, Exit 5)", root: "番" },
          { ko: "교통카드", en: "transit card", root: "交通 (traffic) + card" },
          { ko: "얼마나", en: "how long; how much (degree)" },
          { ko: "다음", en: "next" },
        ],
        questions: [
          {
            type: "fill", before: "지하철", after: " 타요.", choices: ["을", "에서", "로", "이"], answer: "을",
            translation: "I take the subway.", full: "지하철을 타요.",
            explanation: "타다 takes an object: 지하철을. (지하철로 가요 = I go BY subway — different verb.)",
          },
          {
            type: "fill", before: "다음 역", after: " 내리세요.", choices: ["에서", "을", "로", "이"], answer: "에서",
            translation: "Please get off at the next station.", full: "다음 역에서 내리세요.",
            explanation: "You get off FROM a place → 에서.",
          },
          {
            type: "fill", before: "Transfer to Line 2: 이호선", after: " 갈아타세요.", choices: ["으로", "에서", "을", "이"], answer: "으로",
            translation: "Please transfer to Line 2.", full: "이호선으로 갈아타세요.",
            explanation: "The line you change TO → (으)로. 이호선 ends in ㄴ (not ㄹ) → 으로.",
          },
          {
            type: "build", prompt: "Take the subway and get off at City Hall Station.", answer: ["지하철을", "타고", "시청역에서", "내리세요"], distractors: ["타요", "시청역을"],
            explanation: "Ride (을 + 타고, “and then”) → get off FROM the station (에서) → polite request (내리세요).",
          },
          {
            type: "listen", audio: "삼 번 출구로 나오세요", prompt: "What do you hear?", choices: ["Please come out through Exit 3.", "Please go to Line 3.", "Please get off at the third stop.", "Exit 3 is closed."], answer: "Please come out through Exit 3.",
            explanation: "삼 번 출구 (Exit 3, Sino-Korean) + 로 (via) + 나오세요 (please come out).",
          },
          {
            type: "listen", audio: "얼마나 걸려요?", prompt: "What do you hear?", choices: ["How long does it take?", "How much is it?", "What time is it?", "Where is it?"], answer: "How long does it take?",
            explanation: "얼마나 (how long/much) + 걸려요 (takes time). 얼마예요 asks the price.",
          },
          {
            type: "fill", before: "Bus stop = 버스 ", after: "", choices: ["정류장", "역", "출구", "호선"], answer: "정류장",
            translation: "bus stop", full: "버스 정류장",
            explanation: "Buses stop at a 정류장; trains and subways stop at a 역.",
          },
        ],
      },
      {
        id: "u9-dialogue",
        type: "dialogue",
        title: "Roleplay: Asking for Directions",
        subtitle: "Get from Seoul Station to Gyeongbokgung Palace",
        scenario: "You’re standing in Seoul Station looking lost. A kind passerby offers to help. You want to get to Gyeongbokgung Palace.",
        npc: { name: "행인", role: "passerby" },
        lines: [
          { speaker: "npc", ko: "도와드릴까요?", en: "Can I help you?" },
          {
            speaker: "you", mode: "choose", task: "Ask how to get to Gyeongbokgung Palace.", en: "Yes, how do I get to Gyeongbokgung?",
            options: [
              { ko: "네, 경복궁에 어떻게 가요?", correct: true, why: "Destination + 에 + 어떻게 가요? is the standard way to ask the route." },
              { ko: "네, 경복궁이 어떻게 가요?", why: "이/가 makes the palace the one doing the going." },
              { ko: "네, 경복궁에서 어떻게 가요?", why: "에서 here means “from Gyeongbokgung” — you’re not there yet." },
              { ko: "네, 경복궁에 어떻게 갔어요?", why: "That asks how you (or they) went — past tense." },
            ],
          },
          { speaker: "npc", ko: "일호선을 타고 종로삼가역에서 삼호선으로 갈아타세요.", en: "Take Line 1 and transfer to Line 3 at Jongno 3-ga Station." },
          {
            speaker: "you", mode: "build", task: "Ask where you should get off.", en: "Where do I get off?",
            answer: ["어디에서", "내려요?"], distractors: ["어디를", "내렸어요?"],
            explanation: "You get off FROM a place, so the question word takes 에서: 어디에서 내려요?",
          },
          { speaker: "npc", ko: "경복궁역에서 내리세요. 오 번 출구로 나오세요.", en: "Get off at Gyeongbokgung Station. Come out through Exit 5." },
          {
            speaker: "you", mode: "choose", task: "Ask how long it takes.", en: "How long does it take?",
            options: [
              { ko: "얼마나 걸려요?", correct: true, why: "얼마나 (how long) + 걸려요 (takes time)." },
              { ko: "얼마예요?", why: "That asks the price." },
              { ko: "몇 시예요?", why: "That asks the current time." },
              { ko: "어디에 있어요?", why: "That asks where something is." },
            ],
          },
        ],
      },
    ],
  },

  // ═════════════════════════════ UNIT 10 ═════════════════════════════
  {
    id: "u10",
    number: 10,
    title: "Describing People, Weather & Noun Modifiers",
    description: "Master the ㅂ, ㄷ, and 르 irregulars, describe the weather, and put adjectives and verbs in front of nouns.",
    glossary: [
      { ko: "춥다", en: "to be cold (dictionary form)" },
      { ko: "받다", en: "to receive (dictionary form)" },
      { ko: "모르다", en: "to not know (dictionary form)" },
      { ko: "걷다", en: "to walk (dictionary form)" },
      { ko: "흐리고", en: "cloudy, and…", root: "흐리다 + 고" },
      { ko: "춥지만", en: "cold, but…", root: "춥다 + 지만 (no ㅂ change before a consonant)" },
      { ko: "강아지", en: "puppy" },
      { ko: "가방", en: "bag" },
      { ko: "영화", en: "movie" },
      { ko: "음식", en: "food" },
      { ko: "남자가", en: "man (subject)", root: "남자 + 가" },
      { ko: "커피를", en: "coffee (object)" },
      { ko: "마시는", en: "drinking (present modifier)", root: "마시다 + 는" },
      { ko: "본", en: "seen/watched (past modifier)", root: "보다 + ㄴ" },
      { ko: "볼", en: "to be watched (future modifier)", root: "보다 + ㄹ" },
      { ko: "사는", en: "living (present modifier)", root: "살다: ㄹ drops + 는" },
      { ko: "쓴", en: "wearing (glasses/hat) — past modifier", root: "쓰다 + ㄴ" },
      { ko: "입은", en: "wearing (clothes) — past modifier", root: "입다 + 은" },
      { ko: "추운", en: "cold (modifier)", root: "춥다 (ㅂ → 우) + ㄴ" },
      { ko: "날씨가", en: "the weather (subject)" },
      { ko: "어때요", en: "how is it?", root: "어떻다" },
      { ko: "사촌", en: "cousin", root: "四寸" },
      { ko: "코트", en: "coat" },
      { ko: "입었어요", en: "wore, am wearing (result state)", root: "입다 → 입었어요" },
      { ko: "썼어요", en: "wore/put on (glasses, hat)", root: "쓰다 → 썼어요" },
      { ko: "크고", en: "tall/big, and…", root: "크다 + 고" },
      { ko: "있는", en: "that is (located) — modifier", root: "있다 + 는" },
      { ko: "정말", en: "really" },
    ],
    lessons: [
      {
        id: "u10-irregular",
        title: "Irregulars: ㅂ, ㄷ, 르 — Weather & Feelings",
        subtitle: "One question decides every irregular: is the next sound a vowel?",
        grammarNote: {
          title: "Irregulars only change before a vowel",
          points: [
            "Korean adjectives are predicates — they conjugate like verbs and need no “to be”: 날씨가 추워요 (the weather is cold).",
            "Every irregular follows one test: does the ending start with a VOWEL (-아요, -았어요, -아서, -(으)ㄴ, -(으)니까)? Only then does the stem change. Endings that start with a consonant (-고, -지만, -지 않다, -습니다) leave the stem alone: 춥고, 춥지만, 춥습니다.",
            "ㅂ irregular: ㅂ → 우, then 우 + 어 → 워. 춥다 → 추워요, 덥다 → 더워요, 쉽다 → 쉬워요, 귀엽다 → 귀여워요. Regular ㅂ verbs to watch: 입다 → 입어요, 좁다 → 좁아요, 잡다 → 잡아요.",
            "ㄷ irregular: ㄷ → ㄹ. 듣다 → 들어요, 걷다 → 걸어요, 묻다 → 물어요 (ask). Regular ㄷ verbs: 받다 → 받아요 (receive), 닫다 → 닫아요 (close), 믿다 → 믿어요 (believe).",
            "르 irregular: ㅡ drops and an extra ㄹ appears. 모르다 → 몰라요, 다르다 → 달라요, 빠르다 → 빨라요, 부르다 → 불러요.",
            "Bonus — ㅅ irregular: ㅅ drops (no contraction). 낫다 → 나아요, 짓다 → 지어요. Regular: 씻다 → 씻어요, 웃다 → 웃어요.",
            "Weather: 맑다 (clear), 흐리다 (cloudy), 비가 오다 (rain), 눈이 오다 (snow), 바람이 불다 (wind blows — 불다 is an ㄹ stem), 따뜻하다 (warm), 시원하다 (cool, refreshing).",
          ],
          tables: [
            {
              title: "Irregulars side by side",
              headers: ["Type", "Dictionary", "-아/어요", "-았/었어요", "-지만"],
              rows: [["ㅂ", "춥다", "추워요", "추웠어요", "춥지만"], ["ㅂ (regular)", "입다", "입어요", "입었어요", "입지만"], ["ㄷ", "듣다", "들어요", "들었어요", "듣지만"], ["ㄷ (regular)", "받다", "받아요", "받았어요", "받지만"], ["르", "모르다", "몰라요", "몰랐어요", "모르지만"], ["ㅅ", "낫다", "나아요", "나았어요", "낫지만"]],
            },
          ],
          examples: [
            { ko: "오늘은 정말 추워요.", en: "It’s really cold today." },
            { ko: "바람이 많이 불어요.", en: "It’s very windy." },
            { ko: "길을 몰라요.", en: "I don’t know the way." },
            { ko: "강아지가 정말 귀여워요.", en: "The puppy is really cute." },
          ],
          pitfalls: [
            "춥어요 and 추어요 are wrong — 춥다 → 추워요.",
            "받다 is regular: 받아요, not 발아요. Memorize the common regular look-alikes.",
          ],
        },
        vocab: [
          { ko: "추워요", en: "is cold (weather)", root: "춥다 (ㅂ irregular)" },
          { ko: "더워요", en: "is hot (weather)", root: "덥다 (ㅂ irregular)" },
          { ko: "맑아요", en: "is clear, sunny", root: "맑다", ex: "said [말가요]" },
          { ko: "흐려요", en: "is cloudy", root: "흐리다" },
          { ko: "눈", en: "snow; eye" },
          { ko: "바람", en: "wind" },
          { ko: "불어요", en: "(wind) blows", root: "불다 (ㄹ stem)" },
          { ko: "시원해요", en: "is cool, refreshing", root: "시원하다" },
          { ko: "따뜻해요", en: "is warm", root: "따뜻하다" },
          { ko: "귀여워요", en: "is cute", root: "귀엽다 (ㅂ irregular)" },
          { ko: "받아요", en: "receive", root: "받다 (regular ㄷ)" },
          { ko: "물어요", en: "ask", root: "묻다 (ㄷ irregular)" },
        ],
        questions: [
          {
            type: "fill", before: "춥다 (cold) → present: ", after: "", choices: ["추워요", "춥어요", "추어요", "춥아요"], answer: "추워요",
            translation: "It’s cold.", full: "추워요",
            explanation: "ㅂ irregular before a vowel: ㅂ → 우, and 우 + 어 → 워: 추워요.",
          },
          {
            type: "fill", before: "받다 (receive) → present: ", after: "", choices: ["받아요", "발아요", "받어요", "바다요"], answer: "받아요",
            translation: "I receive.", full: "받아요",
            explanation: "받다 is a REGULAR ㄷ verb — no ㄹ change. Its vowel ㅏ takes 아: 받아요.",
          },
          {
            type: "fill", before: "모르다 (not know) → present: ", after: "", choices: ["몰라요", "모르어요", "몰러요", "모라요"], answer: "몰라요",
            translation: "I don’t know.", full: "몰라요",
            explanation: "르 irregular: ㅡ drops, an extra ㄹ joins 모 → 몰, and 모’s bright ㅗ picks 라: 몰라요.",
          },
          {
            type: "listen", audio: "오늘은 흐리고 바람이 많이 불어요", prompt: "What do you hear?", choices: ["Today it’s cloudy and very windy.", "Today it’s clear and warm.", "Today it’s raining and cold.", "Tomorrow will be cloudy."], answer: "Today it’s cloudy and very windy.",
            explanation: "흐리고 (cloudy, and) + 바람이 많이 불어요 (the wind blows a lot).",
          },
          {
            type: "build", prompt: "The weather is cold, but it’s clear.", answer: ["날씨가", "춥지만", "맑아요"], distractors: ["추워지만", "추워서"],
            explanation: "-지만 starts with a consonant, so the ㅂ stays: 춥지만. 추워서 would make the cold the REASON it’s clear.",
          },
          {
            type: "fill", before: "걷다 (walk) → past: ", after: "", choices: ["걸었어요", "걷었어요", "걸렀어요", "거렀어요"], answer: "걸었어요",
            translation: "I walked.", full: "걸었어요",
            explanation: "ㄷ irregular before a vowel: ㄷ → ㄹ (걸어요), then past: 걸었어요.",
          },
          {
            type: "listen", audio: "강아지가 정말 귀여워요", prompt: "What do you hear?", choices: ["The puppy is really cute.", "The puppy is really small.", "The cat is really cute.", "I want a puppy."], answer: "The puppy is really cute.",
            explanation: "귀엽다 (ㅂ irregular) → 귀여워요 = is cute.",
          },
        ],
      },
      {
        id: "u10-adjmod",
        title: "Adjectives Before Nouns: -(으)ㄴ",
        subtitle: "예쁜 옷, 맛있는 음식, 추운 날씨",
        grammarNote: {
          title: "To put an adjective before a noun, change its ending to -(으)ㄴ",
          points: [
            "At the end of a sentence, an adjective is a predicate: 옷이 예뻐요 (the clothes are pretty). To use it BEFORE a noun (“pretty clothes”), it needs the modifier ending -(으)ㄴ: 예쁜 옷.",
            "Vowel stem + ㄴ: 예쁘다 → 예쁜, 비싸다 → 비싼, 크다 → 큰, 피곤하다 → 피곤한, 다르다 → 다른.",
            "Consonant stem + 은: 작다 → 작은, 좋다 → 좋은, 많다 → 많은, 높다 → 높은.",
            "ㄹ stem: ㄹ drops, then ㄴ: 길다 → 긴, 멀다 → 먼. (길은 would be “the road” + topic marker!)",
            "ㅂ irregular: -(으)ㄴ starts with a vowel, so ㅂ → 우 + ㄴ: 춥다 → 추운, 맵다 → 매운 (you met 매운 음식 in Unit 6), 귀엽다 → 귀여운.",
            "있다/없다 words take 는 instead: 맛있다 → 맛있는 음식, 재미있다 → 재미있는 영화, 맛없다 → 맛없는.",
            "Mechanism: a Korean modifier is a tiny relative clause folded in front of the noun. 예쁜 옷 = “clothes [that are pretty].” Bigger clauses fit the same slot: 키가 큰 남자 = “a man [whose height is big]” = a tall man.",
            "Describing people: 키가 크다/작다 (tall/short), 머리가 길다/짧다 (long/short hair), 친절하다 (kind) → 친절한 선생님.",
          ],
          tables: [
            {
              title: "Predicate vs modifier",
              headers: ["Dictionary", "Predicate (end)", "Modifier (before noun)"],
              rows: [["예쁘다", "옷이 예뻐요", "예쁜 옷"], ["작다", "가방이 작아요", "작은 가방"], ["길다", "영화가 길어요", "긴 영화"], ["춥다", "날씨가 추워요", "추운 날씨"], ["맛있다", "음식이 맛있어요", "맛있는 음식"], ["친절하다", "선생님이 친절해요", "친절한 선생님"]],
            },
          ],
          examples: [
            { ko: "예쁜 옷을 샀어요.", en: "I bought pretty clothes." },
            { ko: "맛있는 음식을 먹고 싶어요.", en: "I want to eat delicious food." },
            { ko: "키가 큰 남자가 제 친구예요.", en: "The tall man is my friend." },
            { ko: "추운 날씨를 안 좋아해요.", en: "I don’t like cold weather." },
          ],
          pitfalls: [
            "맛있은 is wrong — 있다/없다 words always take 는: 맛있는.",
            "예뻐 옷 is wrong — the 아/어 form can’t modify a noun: 예쁜 옷.",
          ],
        },
        vocab: [
          { ko: "예쁜", en: "pretty (modifier)", root: "예쁘다 + ㄴ" },
          { ko: "좋은", en: "good (modifier)", root: "좋다 + 은" },
          { ko: "작은", en: "small (modifier)", root: "작다 + 은" },
          { ko: "큰", en: "big, tall (modifier)", root: "크다 + ㄴ" },
          { ko: "긴", en: "long (modifier)", root: "길다: ㄹ drops + ㄴ" },
          { ko: "맛있는", en: "delicious (modifier)", root: "맛있다 + 는" },
          { ko: "재미있는", en: "fun, interesting (modifier)", root: "재미있다 + 는" },
          { ko: "친절한", en: "kind (modifier)", root: "親切 + 하다 → 친절한" },
          { ko: "키", en: "height" },
          { ko: "머리", en: "hair; head" },
          { ko: "짧아요", en: "is short (length)", root: "짧다" },
        ],
        questions: [
          {
            type: "fill", before: "pretty clothes: ", after: " 옷", choices: ["예쁜", "예쁘은", "예뻐", "예쁘는"], answer: "예쁜",
            translation: "pretty clothes", full: "예쁜 옷",
            explanation: "Vowel stem 예쁘 + ㄴ → 예쁜. 예뻐 is the predicate form; it can’t sit before a noun.",
          },
          {
            type: "fill", before: "a small bag: ", after: " 가방", choices: ["작은", "작는", "작아", "작으"], answer: "작은",
            translation: "a small bag", full: "작은 가방",
            explanation: "Consonant stem 작 + 은 → 작은. 는 is for verbs (and 있다/없다 words).",
          },
          {
            type: "fill", before: "a long movie: ", after: " 영화", choices: ["긴", "길은", "길는", "길"], answer: "긴",
            translation: "a long movie", full: "긴 영화",
            explanation: "ㄹ stem: ㄹ drops before ㄴ → 기 + ㄴ → 긴.",
          },
          {
            type: "fill", before: "delicious food: ", after: " 음식", choices: ["맛있는", "맛있은", "맛있어", "맛이는"], answer: "맛있는",
            translation: "delicious food", full: "맛있는 음식",
            explanation: "Words built on 있다/없다 take 는: 맛있는, 재미있는, 맛없는.",
          },
          {
            type: "build", prompt: "I want to eat delicious food.", answer: ["맛있는", "음식을", "먹고", "싶어요"], distractors: ["맛있은", "먹어"],
            explanation: "Modifier + noun + object marker, then -고 싶어요.",
          },
          {
            type: "fill", before: "cold weather: ", after: " 날씨", choices: ["추운", "춥은", "추워", "춥는"], answer: "추운",
            translation: "cold weather", full: "추운 날씨",
            explanation: "-(으)ㄴ starts with a vowel sound, so the ㅂ irregular kicks in: 춥 → 추우 + ㄴ → 추운.",
          },
          {
            type: "listen", audio: "키가 큰 남자가 제 친구예요", prompt: "What do you hear?", choices: ["The tall man is my friend.", "The short man is my friend.", "My friend is a tall woman.", "My friend has a big head."], answer: "The tall man is my friend.",
            explanation: "키가 큰 (whose height is big = tall) modifies 남자 (man).",
          },
        ],
      },
      {
        id: "u10-verbmod",
        title: "Describing People: -는, -(으)ㄴ, -(으)ㄹ",
        subtitle: "“The person drinking coffee,” “the movie I saw,” “the movie I’ll see”",
        grammarNote: {
          title: "Verb modifiers carry their own tense",
          points: [
            "Verbs can modify nouns too, and the modifier ending carries the time: present -는 (커피를 마시는 사람 = the person [who is drinking coffee]), past -(으)ㄴ (어제 본 영화 = the movie [I saw yesterday]), future -(으)ㄹ (내일 볼 영화 = the movie [I’ll watch tomorrow]).",
            "Recognize that last one? It’s the same ㄹ as -(으)ㄹ 거예요 and -(으)ㄹ 수 있다. Mechanism: ㄴ marks something real or settled; ㄹ marks something not yet real.",
            "The big picture: adjectives → -(으)ㄴ (a present state). Verbs → -는 (happening), -(으)ㄴ (done), -(으)ㄹ (to come).",
            "ㄹ stems drop ㄹ before ㄴ: 살다 → 사는 곳 (the place I live), 만들다 → 만든 음식 (food I made).",
            "Wearing things: Korean describes worn items as a completed action (you PUT IT ON), so it uses the past modifier: 안경을 쓴 사람 (the person wearing glasses), 빨간 옷을 입은 여자 (the woman in red). 쓰다 is for glasses and hats; 입다 for clothes.",
            "Personality words: 성격이 좋다 (has a good personality), 착하다 (good-hearted), 조용하다 (quiet), 재미있다 (funny).",
          ],
          tables: [
            {
              title: "One verb, three times",
              headers: ["Time", "Ending", "Example"],
              rows: [["now", "-는", "보는 영화 (the movie I’m watching)"], ["done", "-(으)ㄴ", "본 영화 (the movie I watched)"], ["to come", "-(으)ㄹ", "볼 영화 (the movie I’ll watch)"], ["ㄹ stem, now", "ㄹ drops + 는", "사는 곳 (where I live)"], ["consonant, done", "-은", "먹은 음식 (food I ate)"]],
            },
          ],
          examples: [
            { ko: "커피를 마시는 사람이 제 언니예요.", en: "The person drinking coffee is my older sister." },
            { ko: "어제 본 영화가 재미있었어요.", en: "The movie I saw yesterday was fun." },
            { ko: "안경을 쓴 남자가 선생님이에요.", en: "The man wearing glasses is the teacher." },
            { ko: "제가 사는 곳은 학교 근처예요.", en: "The place I live is near the school." },
          ],
          pitfalls: [
            "어제 보는 영화 is wrong — a finished action takes the past modifier: 어제 본 영화.",
            "살는 is wrong — ㄹ drops: 사는.",
          ],
        },
        vocab: [
          { ko: "안경", en: "glasses", root: "眼鏡 (eye mirror)" },
          { ko: "성격", en: "personality", root: "性格" },
          { ko: "착해요", en: "is good-hearted, nice", root: "착하다" },
          { ko: "조용해요", en: "is quiet", root: "조용하다" },
          { ko: "언니", en: "older sister (said by a woman)" },
          { ko: "누나", en: "older sister (said by a man)" },
          { ko: "형", en: "older brother (said by a man)" },
          { ko: "오빠", en: "older brother (said by a woman)" },
          { ko: "곳", en: "place" },
          { ko: "빨간", en: "red (modifier)", root: "빨갛다 (ㅎ irregular) → 빨간" },
        ],
        questions: [
          {
            type: "fill", before: "the person (who is) drinking coffee: 커피를 ", after: " 사람", choices: ["마시는", "마신", "마실", "마셔"], answer: "마시는",
            translation: "the person drinking coffee", full: "커피를 마시는 사람",
            explanation: "Happening now → -는. 마신 = who drank; 마실 = who will drink.",
          },
          {
            type: "fill", before: "the movie I saw yesterday: 어제 ", after: " 영화", choices: ["본", "보는", "볼", "봐"], answer: "본",
            translation: "the movie I saw yesterday", full: "어제 본 영화",
            explanation: "A finished action → past modifier -(으)ㄴ: 보 + ㄴ → 본.",
          },
          {
            type: "fill", before: "the movie I’ll watch tomorrow: 내일 ", after: " 영화", choices: ["볼", "본", "보는", "봐"], answer: "볼",
            translation: "the movie I’ll watch tomorrow", full: "내일 볼 영화",
            explanation: "Not yet real → -(으)ㄹ: 보 + ㄹ → 볼. The same ㄹ as in 볼 거예요.",
          },
          {
            type: "fill", before: "the place where I live: 제가 ", after: " 곳", choices: ["사는", "살는", "산", "살"], answer: "사는",
            translation: "the place where I live", full: "제가 사는 곳",
            explanation: "Present -는 on an ㄹ stem: ㄹ drops → 사는.",
          },
          {
            type: "build", prompt: "The man wearing glasses is the teacher.", answer: ["안경을", "쓴", "남자가", "선생님이에요"], distractors: ["써", "남자를"],
            explanation: "Wearing = a completed “put on” → past modifier 쓴. The whole phrase “man wearing glasses” is the subject (가).",
          },
          {
            type: "listen", audio: "제 언니는 성격이 정말 좋아요", prompt: "What do you hear?", choices: ["My older sister has a really good personality.", "My older sister is really pretty.", "My older brother is really kind.", "My older sister is really quiet."], answer: "My older sister has a really good personality.",
            explanation: "성격이 좋아요 = (her) personality is good.",
          },
          {
            type: "listen", audio: "빨간 옷을 입은 여자가 제 친구예요", prompt: "What do you hear?", choices: ["The woman in red is my friend.", "My friend bought red clothes.", "The woman in red is my sister.", "My friend doesn’t like red."], answer: "The woman in red is my friend.",
            explanation: "빨간 옷을 입은 (who put on red clothes) modifies 여자.",
          },
        ],
      },
      {
        id: "u10-dialogue",
        type: "dialogue",
        title: "Roleplay: Finding Someone at the Station",
        subtitle: "Describe the weather, yourself, and the person you’re looking for",
        scenario: "Your friend 준 is on the phone. His cousin is coming to pick you up at the station, and you need to describe yourself and spot her.",
        npc: { name: "준", role: "friend (on the phone)" },
        lines: [
          { speaker: "npc", ko: "밖에 날씨가 어때요?", en: "How’s the weather outside?" },
          {
            speaker: "you", mode: "choose", task: "Say it’s really cold.", en: "It’s really cold.",
            options: [
              { ko: "정말 추워요.", correct: true, why: "춥다 → 추워요 (ㅂ → 우, 우 + 어 → 워)." },
              { ko: "정말 춥어요.", why: "ㅂ irregular: before a vowel ㅂ becomes 우 → 추워요." },
              { ko: "정말 추운.", why: "추운 is a modifier — it needs a noun after it (추운 날씨)." },
              { ko: "정말 추워서.", why: "-아서 means “so…” — the sentence is left hanging." },
            ],
          },
          { speaker: "npc", ko: "제 사촌이 역 앞에 있어요. 오늘 무슨 옷을 입었어요?", en: "My cousin is in front of the station. What are you wearing today?" },
          {
            speaker: "you", mode: "build", task: "Say you’re wearing a long coat.", en: "I’m wearing a long coat.",
            answer: ["긴", "코트를", "입었어요"], distractors: ["길은", "입는"],
            explanation: "길다 → 긴 (ㄹ drops + ㄴ). Wearing is a result state → 입었어요.",
          },
          { speaker: "npc", ko: "제 사촌은 키가 크고 안경을 썼어요.", en: "My cousin is tall and wears glasses." },
          {
            speaker: "you", mode: "choose", task: "Ask if she’s the person in front of the convenience store.", en: "Is she the person in front of the convenience store?",
            options: [
              { ko: "편의점 앞에 있는 사람이에요?", correct: true, why: "있다 takes 는 as a modifier: 편의점 앞에 있는 사람 = the person who is in front of the store." },
              { ko: "편의점 앞에 있은 사람이에요?", why: "있다/없다 always take 는 as modifiers: 있는." },
              { ko: "편의점 앞에서 있는 사람이에요?", why: "Just being somewhere is 에, not 에서." },
              { ko: "편의점 앞에 있어요 사람이에요?", why: "A full sentence can’t sit in front of a noun — it needs the modifier form 있는." },
            ],
          },
        ],
      },
    ],
  },

  // ═════════════════════════════ UNIT 11 ═════════════════════════════
  {
    id: "u11",
    number: 11,
    title: "Suggestions, Obligations & Experiences",
    description: "Suggest plans, volunteer to do things, say what you have to do, and talk about what you’ve tried — then plan a trip.",
    glossary: [
      { ko: "먹을까요", en: "shall we eat?", root: "먹다 + 을까요" },
      { ko: "갈까요", en: "shall we go?", root: "가다 + ㄹ까요" },
      { ko: "예약할까요", en: "shall I/we book?", root: "예약하다 + ㄹ까요" },
      { ko: "예약할게요", en: "I’ll book it", root: "예약하다 + ㄹ게요" },
      { ko: "있을까요", en: "shall we stay? / will there be?", root: "있다 + 을까요" },
      { ko: "오니까", en: "is coming (raining), so…", root: "오다 + 니까" },
      { ko: "추우니까", en: "it’s cold, so…", root: "춥다 (ㅂ → 우) + 니까" },
      { ko: "안에서", en: "inside (as the place of an action)", root: "안 + 에서" },
      { ko: "기다릴까요", en: "shall we wait?", root: "기다리다 + ㄹ까요" },
      { ko: "볼까요", en: "shall we watch?", root: "보다 + ㄹ까요" },
      { ko: "살게요", en: "I’ll buy (it)", root: "사다 + ㄹ게요" },
      { ko: "가야", en: "have to go (before 돼요)", root: "가다 → 가 + 야" },
      { ko: "공부", en: "study (noun)" },
      { ko: "들어야", en: "have to listen (before 돼요)", root: "듣다 → 들어 + 야" },
      { ko: "일어나야", en: "have to get up (before 돼요)", root: "일어나다 → 일어나 + 야" },
      { ko: "찍어도", en: "even if (I) take → may I take?", root: "찍다 + 어도" },
      { ko: "피우면", en: "if (you) smoke", root: "피우다 + 면" },
      { ko: "본", en: "tried / seen (past modifier of 보다)" },
      { ko: "적이", en: "occasion, time when (subject)", root: "적 + 이" },
      { ko: "보세요", en: "please try (it)", root: "보다 + 세요" },
      { ko: "봐도", en: "even if (I) try → may I try?", root: "보다 + 아도" },
      { ko: "가", en: "go (아/어 form, before 보다)" },
      { ko: "타", en: "ride (아/어 form, before 보다)" },
      { ko: "봤어요", en: "tried; saw", root: "보다 → 봤어요" },
      { ko: "그", en: "that (before a noun)" },
      { ko: "달", en: "month" },
      { ko: "싸니까", en: "it’s cheap, so…", root: "싸다 + 니까" },
      { ko: "기차로", en: "by train", root: "기차 + 로" },
      { ko: "가요", en: "go; let’s go" },
      { ko: "호텔은", en: "the hotel (topic)" },
      { ko: "누가", en: "who (subject)" },
      { ko: "약을", en: "medicine (object)" },
    ],
    lessons: [
      {
        id: "u11-suggest",
        title: "Shall We? -(으)ㄹ까요, I’ll… -(으)ㄹ게요, and -(으)니까",
        subtitle: "Suggest, volunteer, and give reasons that lead to suggestions",
        grammarNote: {
          title: "-(으)ㄹ까요 proposes; -(으)ㄹ게요 commits",
          points: [
            "-(으)ㄹ까요? with “we” = “Shall we…?”: 같이 영화 볼까요? (Shall we watch a movie together?) With “I” = “Shall I…?”: 제가 예약할까요? (Shall I make the reservation?)",
            "It can also mean “do you think…?”: 내일 비가 올까요? (Do you think it’ll rain tomorrow?)",
            "Form: the same (으)ㄹ rule you’ve used three times now — 갈까요, 먹을까요, 만들까요 (ㄹ stem adds nothing), 들을까요 (ㄷ → ㄹ), 도울까요 (ㅂ → 우).",
            "Answering: accept with 좋아요 / 그래요 or by repeating the verb (봐요! = let’s watch); decline gently with 미안해요, 오늘은 좀 바빠요.",
            "-(으)ㄹ게요 = “I’ll (do it)” — a decision or promise made with the listener in mind. It’s the natural answer to “Shall I/we…?”: 제가 표를 살게요 (I’ll buy the tickets). Only with “I,” never in questions. Pronounced [-ㄹ께요]. Now 가져갈게요 from the Unit 4 café makes sense!",
            "-(으)니까 = because/since — and unlike -아서, it CAN lead into a suggestion or request: 비가 오니까 집에서 영화 볼까요? (It’s raining, so shall we watch a movie at home?) Form: vowel/ㄹ stem + 니까 (ㄹ drops: 살다 → 사니까), consonant + 으니까 (먹으니까), ㅂ → 우니까 (추우니까), ㄷ → 들으니까.",
            "Quick rule for reasons: statement result → -아서 or -니까; suggestion/request result → -니까 only.",
          ],
          tables: [
            {
              title: "Three endings built on the same sound rule",
              headers: ["Verb", "Shall we? -(으)ㄹ까요", "I’ll -(으)ㄹ게요", "Since -(으)니까"],
              rows: [["가다", "갈까요?", "갈게요", "가니까"], ["먹다", "먹을까요?", "먹을게요", "먹으니까"], ["만들다 (ㄹ)", "만들까요?", "만들게요", "만드니까"], ["듣다 (ㄷ)", "들을까요?", "들을게요", "들으니까"], ["춥다 (ㅂ)", "—", "—", "추우니까"]],
            },
          ],
          examples: [
            { ko: "같이 점심 먹을까요?", en: "Shall we have lunch together?" },
            { ko: "제가 표를 살게요.", en: "I’ll buy the tickets." },
            { ko: "추우니까 안에서 기다릴까요?", en: "It’s cold, so shall we wait inside?" },
            { ko: "비가 오니까 우산을 가져가세요.", en: "It’s raining, so take an umbrella." },
          ],
          pitfalls: [
            "비가 와서 우산을 가져가세요 is wrong — a request after a reason needs -니까: 비가 오니까 우산을 가져가세요.",
            "제가 할게요? as a question is wrong — -(으)ㄹ게요 is a commitment, not a question. Ask with 제가 할까요?",
          ],
        },
        vocab: [
          { ko: "볼까요", en: "shall we watch/see?", root: "보다 + ㄹ까요" },
          { ko: "먹을까요", en: "shall we eat?", root: "먹다 + 을까요" },
          { ko: "할게요", en: "I’ll do it", root: "하다 + ㄹ게요", ex: "said [할께요]" },
          { ko: "예약", en: "reservation", root: "豫約" },
          { ko: "표", en: "ticket", root: "票" },
          { ko: "그래요", en: "sure; let’s do that; is that so?" },
          { ko: "우산", en: "umbrella", root: "雨傘 (rain umbrella)" },
          { ko: "가져가세요", en: "please take (it) with you", root: "가지다 + 가다 + 세요" },
          { ko: "기다려요", en: "wait", root: "기다리다" },
          { ko: "오니까", en: "is coming, so… (since)", root: "오다 + 니까" },
        ],
        questions: [
          {
            type: "fill", before: "Shall we eat together? 같이 ", after: "", choices: ["먹을까요?", "먹을게요", "먹어까요?", "먹까요?"], answer: "먹을까요?",
            translation: "Shall we eat together?", full: "같이 먹을까요?",
            explanation: "Consonant stem → 을까요? 먹을게요 would be “I’ll eat” — a commitment, not a suggestion.",
          },
          {
            type: "fill", before: "Shall we go? 같이 ", after: "", choices: ["갈까요?", "가을까요?", "갈게요", "가까요?"], answer: "갈까요?",
            translation: "Shall we go together?", full: "같이 갈까요?",
            explanation: "Vowel stem → ㄹ joins as a final: 갈까요?",
          },
          {
            type: "fill", before: "A: 누가 예약할까요? B: 제가 ", after: ".", choices: ["예약할게요", "예약할까요", "예약하세요", "예약해서"], answer: "예약할게요",
            translation: "A: Who should book it? B: I’ll book it.", full: "제가 예약할게요.",
            explanation: "Volunteering = -(으)ㄹ게요. 예약하세요 would honor yourself — never do that.",
          },
          {
            type: "fill", before: "It’s raining, so shall we stay home? 비가 ", after: " 집에 있을까요?", choices: ["오니까", "와서", "오고", "오지만"], answer: "오니까",
            translation: "It’s raining, so shall we stay home?", full: "비가 오니까 집에 있을까요?",
            explanation: "A reason that leads into a suggestion needs -(으)니까. -아서 can’t be followed by a suggestion.",
          },
          {
            type: "build", prompt: "I’ll buy the tickets.", answer: ["제가", "표를", "살게요"], distractors: ["살까요?", "사세요"],
            explanation: "제가 (I, subject) + 표를 + 살게요 (I’ll buy). 사세요 asks someone ELSE to buy.",
          },
          {
            type: "listen", audio: "추우니까 안에서 기다릴까요?", prompt: "What do you hear?", choices: ["It’s cold, so shall we wait inside?", "It’s cold, so I waited inside.", "It’s hot, so shall we go inside?", "Shall we wait outside in the cold?"], answer: "It’s cold, so shall we wait inside?",
            explanation: "추우니까 (춥다 → 추우 + 니까, since it’s cold) + 안에서 기다릴까요? (shall we wait inside?).",
          },
          {
            type: "listen", audio: "같이 영화 볼까요?", prompt: "What do you hear?", choices: ["Shall we watch a movie together?", "Did you watch a movie together?", "I’ll watch a movie with you.", "Do you want to watch a movie alone?"], answer: "Shall we watch a movie together?",
            explanation: "같이 (together) + 영화 + 볼까요? (shall we watch?).",
          },
        ],
      },
      {
        id: "u11-must",
        title: "Have To, May, Must Not: -아/어야 돼요",
        subtitle: "Obligation, permission, and prohibition as one system",
        grammarNote: {
          title: "-아/어야 돼요 = “it only works out if I do it”",
          points: [
            "Take the 아/어 form (the present without 요), add 야 돼요: 가야 돼요 (I have to go), 먹어야 돼요 (I have to eat), 공부해야 돼요 (I have to study).",
            "Mechanism: 야 = “only if,” and 돼요 = “it works out” (되다). So 가야 돼요 = “it only works out if I go” = I have to go.",
            "-아/어야 해요 means exactly the same thing. 돼요 is slightly more conversational; 해요 is a touch more formal. Both are everywhere.",
            "Irregulars behave exactly as in the present: 들어야 돼요 (ㄷ), 도와야 돼요 (ㅂ), 써야 돼요 (ㅡ).",
            "Past and future go on 되다: 가야 됐어요 (I had to go), 가야 될 거예요 (I’ll have to go).",
            "Its two partners: -아/어도 돼요 = may (“it’s fine even if…”): 사진 찍어도 돼요? (May I take a photo?). -(으)면 안 돼요 = must not (“if you do, it doesn’t work”): 여기서 담배를 피우면 안 돼요.",
            "Don’t have to = -지 않아도 돼요 or 안 -아/어도 돼요: 내일 안 와도 돼요 (You don’t have to come tomorrow).",
            "Spelling: 돼요 (되 + 어요), never 되요.",
          ],
          tables: [
            {
              title: "Must · may · must not",
              headers: ["Meaning", "Pattern", "Example"],
              rows: [["have to", "-아/어야 돼요", "숙제를 해야 돼요"], ["may", "-아/어도 돼요", "여기 앉아도 돼요?"], ["must not", "-(으)면 안 돼요", "여기서 먹으면 안 돼요"], ["don’t have to", "안 -아/어도 돼요", "안 가도 돼요"]],
            },
          ],
          examples: [
            { ko: "내일 일찍 일어나야 돼요.", en: "I have to get up early tomorrow." },
            { ko: "숙제를 해야 돼요.", en: "I have to do my homework." },
            { ko: "여기서 사진 찍어도 돼요?", en: "May I take photos here?" },
            { ko: "여기서 담배를 피우면 안 돼요.", en: "You must not smoke here." },
          ],
          pitfalls: [
            "먹야 돼요 is wrong — start from the 아/어 form: 먹어야 돼요.",
            "가야 되요 is a misspelling — 되 + 어요 → 돼요.",
          ],
        },
        vocab: [
          { ko: "가야 돼요", en: "have to go", root: "가 + 야 + 되다" },
          { ko: "해야 돼요", en: "have to do", root: "해 + 야 + 되다" },
          { ko: "안 돼요", en: "not allowed; no way; it doesn’t work" },
          { ko: "담배", en: "cigarette, tobacco" },
          { ko: "피워요", en: "smoke", root: "피우다" },
          { ko: "약", en: "medicine", root: "藥" },
          { ko: "회의", en: "meeting", root: "會議" },
          { ko: "내요", en: "pay (money); hand in", root: "내다" },
          { ko: "찍어도 돼요", en: "may (I) take (a photo)", root: "찍다 + 어도 되다" },
        ],
        questions: [
          {
            type: "fill", before: "I have to go: ", after: " 돼요.", choices: ["가야", "가아야", "갈야", "가서"], answer: "가야",
            translation: "I have to go.", full: "가야 돼요.",
            explanation: "The 아/어 form of 가다 is 가 (가요 minus 요) → 가 + 야 돼요.",
          },
          {
            type: "fill", before: "I have to study: 공부", after: " 돼요.", choices: ["해야", "하야", "해서", "하고"], answer: "해야",
            translation: "I have to study.", full: "공부해야 돼요.",
            explanation: "하다 → 해, so 공부해 + 야 돼요.",
          },
          {
            type: "fill", before: "I have to listen: ", after: " 돼요.", choices: ["들어야", "듣어야", "들야", "듣야"], answer: "들어야",
            translation: "I have to listen.", full: "들어야 돼요.",
            explanation: "ㄷ irregular: 들어요 → 들어 + 야 돼요.",
          },
          {
            type: "build", prompt: "I have to get up early tomorrow.", answer: ["내일", "일찍", "일어나야", "돼요"], distractors: ["일어나서", "되요"],
            explanation: "내일 (tomorrow) + 일찍 (early) + 일어나야 돼요. 되요 is a misspelling of 돼요.",
          },
          {
            type: "fill", before: "May I take photos here? 여기서 사진 ", after: " 돼요?", choices: ["찍어도", "찍어야", "찍으면", "찍고"], answer: "찍어도",
            translation: "May I take photos here?", full: "여기서 사진 찍어도 돼요?",
            explanation: "-아/어도 돼요 = “is it okay even if…” → permission. 찍어야 would mean “do I have to take photos?”",
          },
          {
            type: "fill", before: "You must not smoke here: 여기서 담배를 ", after: " 안 돼요.", choices: ["피우면", "피워야", "피워도", "피우고"], answer: "피우면",
            translation: "You must not smoke here.", full: "여기서 담배를 피우면 안 돼요.",
            explanation: "-(으)면 안 돼요 = “if you do it, it’s not okay” → must not.",
          },
          {
            type: "listen", audio: "약을 먹어야 돼요", prompt: "What do you hear?", choices: ["I have to take medicine.", "I don’t have to take medicine.", "I took medicine.", "Can I take medicine?"], answer: "I have to take medicine.",
            explanation: "Korean “eats” medicine: 약을 먹다. 먹어야 돼요 = have to.",
          },
        ],
      },
      {
        id: "u11-tried",
        title: "Have You Ever? -아/어 본 적이 있다",
        subtitle: "Trying things and talking about experiences",
        grammarNote: {
          title: "-아/어 보다 = do it and see; 본 적이 있다 = have done it",
          points: [
            "아/어 form + 보다 (see) = try doing something: 먹어 보세요 (try eating it), 입어 볼게요 (I’ll try it on). Literally “do it and see.”",
            "Experience: -아/어 본 적이 있어요 = have (ever) done; 없어요 = have never done. 한국 음식을 먹어 본 적이 있어요? (Have you ever tried Korean food?)",
            "Mechanism: 아/어 보다 (try) + past modifier -(으)ㄴ → 본, + 적 (an occasion) + 이 있다 (exists). “An occasion of having tried exists.” Every piece is something you already know.",
            "For seeing or watching itself, use 보다 directly: 그 영화를 본 적이 있어요 (I’ve seen that movie). 봐 본 적 is redundant.",
            "Plain past modifier works too: 부산에 간 적이 있어요 (I’ve been to Busan). 가 본 적 stresses “tried going/visited.”",
            "Answers: 네, 있어요 / 아니요, 없어요 / 한 번 있어요 (once). Times = native number + 번: 한 번, 두 번.",
            "Encouraging: 한번 먹어 보세요! (Give it a try!) — 한번 written together means “sometime / just try.” Spaced, 한 번 means “one time” (a count): 한 번 가 봤어요 = I’ve been once.",
            "May I try? = -아/어 봐도 돼요? (permission, from the last lesson): 이거 입어 봐도 돼요? (May I try this on?)",
          ],
          tables: [
            {
              title: "Trying and experience",
              headers: ["Meaning", "Form", "Example"],
              rows: [["try doing (request)", "-아/어 보세요", "먹어 보세요"], ["I’ll try", "-아/어 볼게요", "입어 볼게요"], ["have done", "-아/어 본 적이 있어요", "가 본 적이 있어요"], ["have never done", "-아/어 본 적이 없어요", "타 본 적이 없어요"], ["may I try?", "-아/어 봐도 돼요?", "입어 봐도 돼요?"]],
            },
          ],
          examples: [
            { ko: "한국에 가 본 적이 있어요?", en: "Have you ever been to Korea?" },
            { ko: "김치를 먹어 본 적이 없어요.", en: "I’ve never tried kimchi." },
            { ko: "이거 입어 봐도 돼요?", en: "May I try this on?" },
            { ko: "제주도에 한 번 가 봤어요.", en: "I’ve been to Jeju Island once." },
          ],
          pitfalls: [
            "본 적을 있어요 is wrong — 적 is the subject of 있다: 본 적이 있어요.",
            "Use 없어요 for “never,” not 안 있어요.",
          ],
        },
        vocab: [
          { ko: "적", en: "occasion, time (when)" },
          { ko: "번", en: "time(s) — counter", root: "番" },
          { ko: "한번", en: "sometime; (just) try — for “one time” write 한 번" },
          { ko: "제주도", en: "Jeju Island", root: "濟州道" },
          { ko: "부산", en: "Busan", root: "釜山" },
          { ko: "바다", en: "sea, ocean" },
          { ko: "비행기", en: "airplane", root: "飛行機 (fly-go-machine)" },
          { ko: "기차", en: "train", root: "汽車 (steam vehicle)" },
          { ko: "호텔", en: "hotel" },
        ],
        questions: [
          {
            type: "fill", before: "Have you ever been to Korea? 한국에 가 ", after: " 있어요?", choices: ["본 적이", "봐 적이", "볼 적이", "본 적을"], answer: "본 적이",
            translation: "Have you ever been to Korea?", full: "한국에 가 본 적이 있어요?",
            explanation: "보다 + past modifier → 본, + 적 + subject marker 이, then 있어요.",
          },
          {
            type: "fill", before: "Try eating it! 한번 먹어 ", after: "!", choices: ["보세요", "봤어요", "볼까요", "보면"], answer: "보세요",
            translation: "Give it a try!", full: "한번 먹어 보세요!",
            explanation: "-아/어 보세요 = please try doing it.",
          },
          {
            type: "fill", before: "I’ve never eaten kimchi: 김치를 먹어 본 적이 ", after: ".", choices: ["없어요", "안 있어요", "아니에요", "못 있어요"], answer: "없어요",
            translation: "I’ve never tried kimchi.", full: "김치를 먹어 본 적이 없어요.",
            explanation: "“Never” = the occasion doesn’t exist → 없어요.",
          },
          {
            type: "build", prompt: "I’ve been to Jeju Island once.", answer: ["제주도에", "한", "번", "가", "봤어요"], alternatives: [["제주도에", "한", "번", "갔어요"]], distractors: ["하나", "갔어요"],
            explanation: "한 번 (once — native 하나 shortens before 번) + 가 봤어요 (have tried going). 한 번 갔어요 also works.",
          },
          {
            type: "listen", audio: "그 영화를 본 적이 있어요?", prompt: "What do you hear?", choices: ["Have you ever seen that movie?", "Do you want to see that movie?", "Shall we see that movie?", "You saw that movie, right?"], answer: "Have you ever seen that movie?",
            explanation: "본 적이 있어요? = have you ever seen? (보다 directly, no 봐 본).",
          },
          {
            type: "fill", before: "Ask the clerk — May I try this on? 이거 입어 ", after: " 돼요?", choices: ["봐도", "봐야", "보면", "봐서"], answer: "봐도",
            translation: "May I try this on?", full: "이거 입어 봐도 돼요?",
            explanation: "입어 보다 (try on) + -아도 돼요 (may I?).",
          },
          {
            type: "listen", audio: "비행기를 타 본 적이 없어요", prompt: "What do you hear?", choices: ["I’ve never been on an airplane.", "I’ve been on an airplane once.", "I want to ride an airplane.", "I have to take a plane."], answer: "I’ve never been on an airplane.",
            explanation: "타 본 적이 없어요 = have never tried riding.",
          },
        ],
      },
      {
        id: "u11-dialogue",
        type: "dialogue",
        title: "Roleplay: Planning a Trip to Busan",
        subtitle: "Accept, choose transport with a reason, and volunteer",
        scenario: "Your friend 지수 wants to plan a trip to Busan next month. You’ve never been, the train is cheaper, and you’re happy to handle the hotel.",
        npc: { name: "지수", role: "friend" },
        lines: [
          { speaker: "npc", ko: "다음 달에 같이 부산에 갈까요?", en: "Shall we go to Busan together next month?" },
          {
            speaker: "you", mode: "choose", task: "Say yes — you’ve never been to Busan.", en: "Sounds good! I’ve never been to Busan.",
            options: [
              { ko: "좋아요! 부산에 가 본 적이 없어요.", correct: true, why: "가 본 적이 없어요 = have never been." },
              { ko: "좋아요! 부산에 가 본 적을 없어요.", why: "적 is the subject of 없다 → 적이." },
              { ko: "좋아요! 부산에 갈 적이 없어요.", why: "Experience uses the PAST modifier: 가 본 적 / 간 적." },
              { ko: "좋아요! 부산에 가 본 적이 있어요.", why: "That says you HAVE been — the opposite of the task." },
            ],
          },
          { speaker: "npc", ko: "그럼 기차로 갈까요, 비행기로 갈까요?", en: "Then shall we go by train or by plane?" },
          {
            speaker: "you", mode: "build", task: "Suggest the train — it’s cheap, so let’s take the train.", en: "The train is cheap, so let’s go by train.",
            answer: ["기차가", "싸니까", "기차로", "가요"], distractors: ["싸서", "기차를"],
            explanation: "A reason leading to a suggestion needs -니까 (싸니까). 가요 here = “let’s go.” Means of transport → 로.",
          },
          { speaker: "npc", ko: "좋아요. 호텔은 누가 예약할까요?", en: "Okay. Who should book the hotel?" },
          {
            speaker: "you", mode: "choose", task: "Volunteer to book it.", en: "I’ll book it.",
            options: [
              { ko: "제가 예약할게요.", correct: true, why: "-(으)ㄹ게요 = “I’ll do it” — a commitment to the listener." },
              { ko: "제가 예약하세요.", why: "-세요 honors the subject — never use it about yourself." },
              { ko: "저를 예약할게요.", why: "저를 makes YOU the thing being booked." },
              { ko: "제가 예약할게요?", why: "-(으)ㄹ게요 is never a question. To ask, say 제가 예약할까요?" },
            ],
          },
        ],
      },
    ],
  },

  // ═════════════════════════════ UNIT 12 ═════════════════════════════
  {
    id: "u12",
    number: 12,
    title: "반말, Honorifics & Real-World Conversation Capstone",
    description: "Switch safely to casual speech with close friends, show respect with -(으)시- and honorific verbs, and put all 12 units together.",
    glossary: [
      { ko: "뭐", en: "what" },
      { ko: "해", en: "do (casual)", root: "해요 − 요" },
      { ko: "나는", en: "I (casual, topic)", root: "나 + 는" },
      { ko: "학생이야", en: "am a student (casual)", root: "학생 + 이야" },
      { ko: "준", en: "Jun (a given name)" },
      { ko: "어디", en: "where" },
      { ko: "가", en: "go (casual); stem of 가다" },
      { ko: "나도", en: "me too", root: "나 + 도 (also)" },
      { ko: "갈", en: "(will) go — future/modifier form" },
      { ko: "거야", en: "is (a will-do thing) — casual of 거예요", root: "거 + 야" },
      { ko: "보자", en: "let’s watch/see (casual)", root: "보다 + 자" },
      { ko: "할게", en: "I’ll do it (casual)", root: "하다 + ㄹ게" },
      { ko: "할머니께서", en: "grandmother (honorific subject)", root: "할머니 + 께서" },
      { ko: "점심", en: "lunch" },
      { ko: "아버지는", en: "father (topic)" },
      { ko: "가셨어요", en: "went (honorific)", root: "가 + 시 + 었 + 어요" },
      { ko: "어떻게", en: "how" },
      { ko: "되세요", en: "is (honorific of 되다) — in 성함이 어떻게 되세요?", root: "되다 + 세요" },
      { ko: "할아버지께서", en: "grandfather (honorific subject)" },
      { ko: "신문", en: "newspaper", root: "新聞" },
      { ko: "읽으세요", en: "is reading (honorific); please read", root: "읽다 + 으세요" },
      { ko: "생일이어서", en: "it was (my) birthday, so…", root: "생일 + 이어서 (copula + 어서)" },
      { ko: "줬어요", en: "gave", root: "주다 → 줘요 → 줬어요" },
      { ko: "싶었지만", en: "wanted to, but…", root: "싶었다 + 지만" },
      { ko: "바빠서", en: "busy, so…" },
      { ko: "축하해", en: "congratulations (casual)", root: "축하하다 → 축하해" },
      { ko: "어머니가", en: "mother (subject)" },
      { ko: "오셨어요", en: "came (honorific)", root: "오 + 시 + 었 + 어요" },
      { ko: "걱정하지", en: "worry + 지 (before 마세요)", root: "걱정하다 + 지" },
      { ko: "마세요", en: "please don’t", root: "말다 + 세요" },
      { ko: "어려웠지만", en: "was difficult, but…", root: "어렵다 → 어려웠다 + 지만" },
      { ko: "봤어요", en: "saw; took (an exam: 시험을 보다)" },
      { ko: "씨", en: "Mr./Ms. (after a name)" },
      { ko: "동갑이에요", en: "are the same age", root: "同甲 + 이에요" },
      { ko: "편하게", en: "comfortably, casually", root: "편하다 + 게" },
      { ko: "할까요", en: "shall we do?" },
      { ko: "좋아", en: "good, sounds good (casual)" },
      { ko: "하자", en: "let’s do (casual)", root: "하다 + 자" },
      { ko: "준이라고", en: "(call me) “Jun”", root: "준 + 이라고 (quoting)" },
      { ko: "불러", en: "call (casual)", root: "부르다 (르 irregular) → 불러" },
      { ko: "했어", en: "did (casual)", root: "했어요 − 요" },
      { ko: "와서", en: "came, so…" },
      { ko: "집에서", en: "at home (place of an action)" },
      { ko: "공부했어", en: "studied (casual)" },
      { ko: "있었어", en: "was (there) (casual)" },
      { ko: "놀자", en: "let’s hang out (casual)", root: "놀다 + 자" },
      { ko: "만나자", en: "let’s meet (casual)", root: "만나다 + 자" },
      { ko: "여기예요", en: "(I’m) over here", root: "여기 + 예요" },
      { ko: "오래", en: "for a long time" },
      { ko: "기다렸어요", en: "waited", root: "기다리다 → 기다렸어요" },
      { ko: "방금", en: "just now", root: "方今" },
      { ko: "왔어요", en: "came" },
      { ko: "갈까요", en: "shall we go?" },
      { ko: "빠르니까", en: "is fast, so…", root: "빠르다 + 니까 (르 changes only before 아/어)" },
      { ko: "생일이에요", en: "is (my) birthday" },
      { ko: "먹고", en: "eat + -고" },
      { ko: "그런데", en: "but; by the way" },
      { ko: "엄마가", en: "mom (subject)", root: "엄마 + 가" },
      { ko: "오세요", en: "is coming (honorific)" },
      { ko: "어머니께서", en: "mother (honorific subject)" },
      { ko: "좋아하세요", en: "likes (honorific)", root: "좋아하다 + 세요" },
      { ko: "먹을까요", en: "shall we eat?" },
      { ko: "예약해야", en: "have to book (before 돼요)", root: "예약하다 → 예약해 + 야" },
      { ko: "연락", en: "contact (call or message)", root: "連絡" },
      { ko: "했어요", en: "did" },
      { ko: "전화를", en: "phone call (object)", root: "電話 + 를" },
      { ko: "나가야", en: "have to go out (before 돼요)", root: "나가다 → 나가 + 야" },
      { ko: "아름다워요", en: "is beautiful", root: "아름답다 (ㅂ irregular)" },
      { ko: "찍어", en: "take (a photo) — 아/어 form", root: "찍다 → 찍어" },
      { ko: "줄까요", en: "shall I give / do it for you?", root: "주다 + ㄹ까요" },
      { ko: "경복궁에", en: "to Gyeongbokgung", root: "경복궁 + 에" },
      { ko: "경복궁역이에요", en: "is Gyeongbokgung Station" },
      { ko: "와", en: "wow (interjection); come (아/어 form)" },
      { ko: "분", en: "person (honorific)", homograph: true },
      { ko: "드려요", en: "give (humble)", root: "드리다 — humble of 주다" },
      { ko: "에", en: "to / at / in (particle)" },
      { ko: "샀어요", en: "bought", root: "사다 → 사요 → 샀어요" },
      { ko: "재미있었어요", en: "was fun", root: "재미있다 → 재미있었어요" },
      { ko: "먹어야", en: "have to eat (before 돼요)", root: "먹다 → 먹어 + 야" },
      { ko: "먹어", en: "eat (아/어 form; casual)", root: "먹다 → 먹어" },
      { ko: "입어", en: "wear (아/어 form; casual)", root: "입다 → 입어" },
      { ko: "한", en: "one (native, before a counter)", root: "하나 → 한" },
      { ko: "있어", en: "am/is (there); have (casual)", root: "있어요 − 요" },
      { ko: "말", en: "speech, words; (also: horse)" },
      { ko: "고마워요", en: "thank you (polite)", root: "고맙다 (ㅂ irregular) → 고마워요" },
      { ko: "고마워", en: "thanks (casual)", root: "고마워요 − 요" },
    ],
    lessons: [
      {
        id: "u12-banmal",
        title: "Casual Speech: 반말",
        subtitle: "When to switch, and how every ending changes",
        grammarNote: {
          title: "반말 is 해요체 minus 요 — but switching is a social event",
          points: [
            "반말 (半말, “half speech”) is for close friends your age or younger, younger siblings, and children. Using it with anyone else — strangers, staff, older people, teachers — is rude.",
            "Switching is negotiated, usually proposed by the older or higher-status person: 말 편하게 하세요 (“speak comfortably”). Between peers of the same age (동갑), either can suggest it: 우리 말 놓을까요? Wait to be invited if there’s any age or status gap.",
            "The core rule: take any 해요체 form and drop 요. 가요 → 가, 먹었어요 → 먹었어, 갈 거예요 → 갈 거야, 먹고 싶어요 → 먹고 싶어.",
            "The copula changes shape: 이에요/예요 → 이야/야 (학생이야, 의사야); 아니에요 → 아니야.",
            "Yes/no: 네 → 응 (or 어), 아니요 → 아니.",
            "Pronouns: 저 → 나, 제가 → 내가, 제 → 내. “You” = 너 (너 + 가 → 네가, usually said [니가]), but using the person’s name is often warmer.",
            "Calling a friend: name + 아 after a consonant (준아), + 야 after a vowel (지수야).",
            "Casual “let’s” = -자: 가자, 먹자, 보자. Casual “shall we?” = -(으)ㄹ까?: 갈까? Casual “I’ll” = -(으)ㄹ게: 내가 할게.",
          ],
          tables: [
            {
              title: "해요체 → 반말",
              headers: ["해요체", "반말", "Meaning"],
              rows: [["뭐 해요?", "뭐 해?", "What are you doing?"], ["학생이에요", "학생이야", "I’m a student"], ["네 / 아니요", "응 / 아니", "yes / no"], ["저도 갈 거예요", "나도 갈 거야", "I’ll go too"], ["같이 가요", "같이 가자", "let’s go together"], ["제가 할게요", "내가 할게", "I’ll do it"]],
            },
          ],
          examples: [
            { ko: "뭐 해? — 그냥 집에 있어.", en: "What are you doing? — Just at home." },
            { ko: "내일 영화 보자!", en: "Let’s see a movie tomorrow!" },
            { ko: "지수야, 어디 가?", en: "Jisu, where are you going?" },
            { ko: "응, 나도 갈 거야.", en: "Yeah, I’m going too." },
          ],
          pitfalls: [
            "저는 학생이야 mixes levels — humble 저 with a casual ending. Casual is 나는 학생이야.",
            "Never switch to 반말 with a shop clerk or someone older just because they seem friendly. When unsure, stay in 해요체.",
          ],
        },
        vocab: [
          { ko: "응", en: "yeah, yes (casual)" },
          { ko: "아니", en: "no (casual)" },
          { ko: "나", en: "I, me (casual)" },
          { ko: "내가", en: "I (casual subject)", root: "나 + 가 → 내가" },
          { ko: "너", en: "you (casual)" },
          { ko: "우리", en: "we, us; our" },
          { ko: "그냥", en: "just, simply" },
          { ko: "진짜", en: "really (casual)", root: "眞짜" },
          { ko: "가자", en: "let’s go (casual)", root: "가다 + 자" },
          { ko: "반말", en: "casual speech", root: "半 (half) + 말 (speech)" },
          { ko: "동갑", en: "the same age", root: "同甲" },
        ],
        questions: [
          {
            type: "fill", before: "To a close friend: 뭐 ", after: "?", choices: ["해", "해요", "합니까", "하세요"], answer: "해",
            translation: "What are you doing?", full: "뭐 해?",
            explanation: "반말 = 해요체 minus 요: 해요 → 해.",
          },
          {
            type: "fill", before: "Casual copula: 나는 학생", after: ".", choices: ["이야", "야", "이에요", "입니다"], answer: "이야",
            translation: "I’m a student.", full: "나는 학생이야.",
            explanation: "학생 ends in a consonant → 이야 (vowel nouns take 야). 이에요 and 입니다 aren’t casual.",
          },
          {
            type: "fill", before: "Casual “let’s go”: 같이 ", after: "!", choices: ["가자", "가요", "갈까요", "가세요"], answer: "가자",
            translation: "Let’s go together!", full: "같이 가자!",
            explanation: "-자 = casual “let’s.” The other options are all polite.",
          },
          {
            type: "fill", before: "Calling your friend 준: 준", after: ", 어디 가?", choices: ["아", "야", "씨", "님"], answer: "아",
            translation: "Jun, where are you going?", full: "준아, 어디 가?",
            explanation: "Name ending in a consonant + 아; vowel + 야 (지수야). 씨 and 님 are polite, not friendly-casual.",
          },
          {
            type: "build", prompt: "(Casual) Yeah, I’m going too.", answer: ["응,", "나도", "갈", "거야"], distractors: ["네,", "저도"],
            explanation: "Casual all the way: 응 (yeah), 나도 (me too), 갈 거야 (갈 거예요 minus the polite copula).",
          },
          {
            type: "listen", audio: "내일 영화 보자!", prompt: "What do you hear?", choices: ["Let’s see a movie tomorrow!", "I saw a movie yesterday.", "Did you see the movie?", "Shall I see a movie tomorrow?"], answer: "Let’s see a movie tomorrow!",
            explanation: "보자 = 보다 + 자 (casual “let’s”).",
          },
          {
            type: "fill", before: "Casual “I” as the subject: ", after: " 할게.", choices: ["내가", "나가", "제가", "저가"], answer: "내가",
            translation: "I’ll do it.", full: "내가 할게.",
            explanation: "나 + 가 merges into 내가, just as 저 + 가 → 제가. 제가 is polite — wrong level for 할게.",
          },
        ],
      },
      {
        id: "u12-honor",
        title: "Honorifics: -(으)시- & Special Verbs",
        subtitle: "Respect for the person you’re talking ABOUT",
        grammarNote: {
          title: "Speech level respects the listener; -(으)시- respects the subject",
          points: [
            "Korean has two separate respect systems. Speech level (해요체, 반말, 합니다체) is about the LISTENER. Honorifics (-(으)시-) are about the SUBJECT of the sentence. So you can talk casually to a friend while still honoring your grandmother: 할머니가 주무셔 (Grandma’s sleeping — casual + honorific).",
            "-(으)시- goes right after the stem, before tense: vowel stem + 시, consonant stem + 으시. Present polite: 가세요, 읽으세요. Past: 가셨어요 (가 + 시 + 었 + 어요), 읽으셨어요. Future: 가실 거예요.",
            "You already know it: -(으)세요 requests honor the listener as the subject of the action. 앉으세요 = “(you, honored) sit.”",
            "Use it when an older person, teacher, boss, customer, or stranger is the subject. Never for yourself.",
            "Some verbs swap entirely: 먹다/마시다 → 드시다 (드세요, 드셨어요); 자다 → 주무시다 (주무세요); 있다 (be somewhere) → 계시다 (계세요); 말하다 → 말씀하시다; 아프다 → 편찮으시다.",
            "Honorific nouns and particles: 집 → 댁, 이름 → 성함, 나이 → 연세, 사람 → 분; subject 이/가 → 께서. 성함이 어떻게 되세요? = What is your name? (very polite).",
            "있으세요 vs 계세요: 계세요 = (a person) is somewhere; 있으세요 = (someone) has something: 시간 있으세요? (Do you have time?)",
            "Humble partner: 드리다 (humble 주다, “give up to someone”): 할머니께 선물을 드렸어요 (I gave Grandma a present).",
          ],
          tables: [
            {
              title: "Plain → honorific",
              headers: ["Plain", "Honorific", "Example"],
              rows: [["가다", "가시다", "선생님이 가셨어요"], ["먹다 / 마시다", "드시다", "점심 드셨어요?"], ["자다", "주무시다", "할머니께서 주무세요"], ["있다 (be)", "계시다", "아버지는 집에 계세요"], ["집 / 이름 / 나이", "댁 / 성함 / 연세", "성함이 어떻게 되세요?"], ["이/가", "께서", "할아버지께서 읽으세요"]],
            },
          ],
          examples: [
            { ko: "할머니께서 주무세요.", en: "Grandma is sleeping." },
            { ko: "선생님, 점심 드셨어요?", en: "Teacher, did you have lunch?" },
            { ko: "아버지는 지금 집에 계세요.", en: "My father is at home now." },
            { ko: "성함이 어떻게 되세요?", en: "May I ask your name?" },
          ],
          pitfalls: [
            "저는 어제 드셨어요 is wrong — never honor yourself: 저는 어제 먹었어요.",
            "할머니가 자요 sounds disrespectful — use 주무세요 for elders.",
          ],
        },
        vocab: [
          { ko: "드셨어요", en: "ate/drank (honorific)", root: "드시다 → 드셨어요" },
          { ko: "주무세요", en: "sleeps; good night (honorific)", root: "주무시다" },
          { ko: "계세요", en: "is (somewhere) (honorific)", root: "계시다 — honorific 있다" },
          { ko: "께서", en: "subject marker (honorific)" },
          { ko: "성함", en: "name (honorific)", root: "姓銜" },
          { ko: "연세", en: "age (honorific)", root: "年歲" },
          { ko: "댁", en: "home (honorific)", root: "宅" },
          { ko: "할머니", en: "grandmother" },
          { ko: "할아버지", en: "grandfather" },
          { ko: "아버지", en: "father" },
          { ko: "어머니", en: "mother" },
          { ko: "드려요", en: "give (humble, to someone higher)", root: "드리다" },
        ],
        questions: [
          {
            type: "fill", before: "Grandma is sleeping: 할머니께서 ", after: ".", choices: ["주무세요", "자요", "자세요", "잤어요"], answer: "주무세요",
            translation: "Grandma is sleeping.", full: "할머니께서 주무세요.",
            explanation: "자다 has its own honorific verb, 주무시다. 자세요 just adds -시- to the plain verb — not what Koreans say.",
          },
          {
            type: "fill", before: "Teacher, did you have lunch? 선생님, 점심 ", after: "?", choices: ["드셨어요", "먹었어요", "드세요", "먹어"], answer: "드셨어요",
            translation: "Teacher, did you have lunch?", full: "선생님, 점심 드셨어요?",
            explanation: "Eating → honorific 드시다, in the past: 드셨어요. 먹었어요 doesn’t show respect; 먹어 is casual.",
          },
          {
            type: "fill", before: "My father is at home now: 아버지는 지금 집에 ", after: ".", choices: ["계세요", "있으세요", "있어요", "계셔"], answer: "계세요",
            translation: "My father is at home now.", full: "아버지는 지금 집에 계세요.",
            explanation: "A respected person being somewhere = 계시다. 있으세요 is for having something.",
          },
          {
            type: "fill", before: "The teacher went to Busan: 선생님은 부산에 ", after: ".", choices: ["가셨어요", "갔어요", "가세요", "가실게요"], answer: "가셨어요",
            translation: "The teacher went to Busan.", full: "선생님은 부산에 가셨어요.",
            explanation: "가 + 시 (honorific) + 었 (past) + 어요 → 가셨어요. The honorific comes before the tense.",
          },
          {
            type: "build", prompt: "May I ask your name? (very polite)", answer: ["성함이", "어떻게", "되세요?"], distractors: ["이름이", "뭐예요?"],
            explanation: "성함 (honorific “name”) + 어떻게 되세요? (how does it go?). 이름이 뭐예요? is fine but not “very polite.”",
          },
          {
            type: "listen", audio: "할아버지께서 신문을 읽으세요", prompt: "What do you hear?", choices: ["Grandpa is reading the newspaper.", "Grandpa, please read the newspaper.", "I read the newspaper to Grandpa.", "Grandma is reading the newspaper."], answer: "Grandpa is reading the newspaper.",
            explanation: "께서 (honorific subject) + 읽으세요 (honorific present). With 께서, it’s a statement about Grandpa, not a request.",
          },
          {
            type: "fill", before: "About yourself: 저는 어제 부산에 ", after: ".", choices: ["갔어요", "가셨어요", "가세요", "가실 거예요"], answer: "갔어요",
            translation: "I went to Busan yesterday.", full: "저는 어제 부산에 갔어요.",
            explanation: "Never honor yourself. Plain past: 갔어요.",
          },
        ],
      },
      {
        id: "u12-review",
        title: "Putting It All Together",
        subtitle: "Stacking endings: honorific → tense → connector or ending",
        grammarNote: {
          title: "A Korean predicate is a stack, built in a fixed order",
          points: [
            "Every predicate you’ve learned is a stack on the stem, always in the same order: STEM → (honorific 시) → (tense 았/었 or (으)ㄹ) → (connector or final ending). 가셨어요 = 가 + 시 + 었 + 어요.",
            "Tense: past -았/었- (Unit 5), future -(으)ㄹ 거예요 (Unit 6). Negation: 안 / 못 (Unit 6).",
            "Meaning add-ons: -고 싶다 (want), -(으)ㄹ 수 있다 (can), -아/어야 되다 (must), -아/어 본 적이 있다 (have done) — each one ends in a verb you already conjugate (싶다, 있다, 되다).",
            "Connectors: -고 (and), -아서 (so — no tense, no commands after), -지만 (but — can take tense), -(으)니까 (since — can lead into requests).",
            "Modifiers: -(으)ㄴ (adjective / past verb), -는 (present verb), -(으)ㄹ (future).",
            "Please don’t = -지 마세요: 걱정하지 마세요 (Don’t worry). It uses -지 like long negation, plus 말다 (stop) + 세요.",
            "Sentence order stays Topic – Time – Place – Object – Predicate: 저는 어제 카페에서 친구를 만났어요.",
            "Speech level is chosen once per conversation — stay consistent, and switch to 반말 only when invited.",
          ],
          tables: [
            {
              title: "The ending stack",
              headers: ["Stem", "Honorific", "Tense", "Ending", "Result"],
              rows: [["가", "시", "었", "어요", "가셨어요 (he went)"], ["먹", "—", "었", "지만", "먹었지만 (I ate, but)"], ["하", "—", "ㄹ", "거예요", "할 거예요 (I’ll do)"], ["읽", "으시", "—", "니까", "읽으시니까 (since you read)"], ["바쁘", "—", "—", "아서", "바빠서 (busy, so)"]],
            },
          ],
          examples: [
            { ko: "어제 제 생일이어서 친구가 선물을 줬어요.", en: "It was my birthday yesterday, so my friend gave me a present." },
            { ko: "가고 싶었지만 바빠서 못 갔어요.", en: "I wanted to go, but I was busy, so I couldn’t." },
            { ko: "걱정하지 마세요. 할 수 있어요.", en: "Don’t worry. I can do it." },
            { ko: "시험이 어려웠지만 잘 봤어요.", en: "The exam was hard, but I did well." },
          ],
          pitfalls: [
            "Stack order matters: 가셨어요, never 갔시어요.",
            "Two connectors in a row need the right tense rules for each: 싶었지만 (tense OK) … 바빠서 (no tense).",
          ],
        },
        vocab: [
          { ko: "시험", en: "exam, test", root: "試驗" },
          { ko: "준비", en: "preparation", root: "準備" },
          { ko: "생일", en: "birthday", root: "生日" },
          { ko: "선물", en: "gift, present", root: "膳物" },
          { ko: "축하해요", en: "congratulations", root: "祝賀 + 하다" },
          { ko: "걱정", en: "worry", root: "걱정 (native)" },
          { ko: "마세요", en: "please don’t (after -지)", root: "말다 + 세요" },
          { ko: "졸업", en: "graduation", root: "卒業" },
        ],
        questions: [
          {
            type: "fill", before: "I’m going to prepare for the exam: 시험 준비를 ", after: ".", choices: ["할 거예요", "했어요", "하고 싶어 해요", "해서"], answer: "할 거예요",
            translation: "I’m going to prepare for the exam.", full: "시험 준비를 할 거예요.",
            explanation: "Future plan → -(으)ㄹ 거예요. 싶어 해요 is for someone else’s wants.",
          },
          {
            type: "build", prompt: "It was my birthday yesterday, so my friend gave me a present.", answer: ["어제", "제", "생일이어서", "친구가", "선물을", "줬어요"], distractors: ["생일이지만", "줬어서"],
            explanation: "Copula + 어서 → 생일이어서 (no tense before -아서), then the result in the past: 줬어요.",
          },
          {
            type: "fill", before: "I wanted to go, but I was busy, so I couldn’t: 가고 ", after: " 바빠서 못 갔어요.", choices: ["싶었지만", "싶어서", "싶고", "싶으니까"], answer: "싶었지만",
            translation: "I wanted to go, but I was busy, so I couldn’t.", full: "가고 싶었지만 바빠서 못 갔어요.",
            explanation: "-지만 contrasts and can take past tense (싶었지만). Then -아서 gives the reason (no tense), and 못 shows inability.",
          },
          {
            type: "listen", audio: "생일 축하해!", prompt: "What do you hear?", choices: ["Happy birthday! (casual)", "Happy birthday! (formal)", "It’s my birthday!", "When is your birthday?"], answer: "Happy birthday! (casual)",
            explanation: "축하해 = 축하해요 minus 요 → casual. Formal: 생일 축하합니다.",
          },
          {
            type: "fill", before: "Honorific past of 오다: 어머니가 ", after: ".", choices: ["오셨어요", "왔어요", "오세요", "오실게요"], answer: "오셨어요",
            translation: "Mother came.", full: "어머니가 오셨어요.",
            explanation: "오 + 시 + 었 + 어요 → 오셨어요. 오세요 is present (or a request).",
          },
          {
            type: "build", prompt: "Don’t worry. I can do it.", answer: ["걱정하지", "마세요", "할", "수", "있어요"], distractors: ["않아요", "없어요"],
            explanation: "-지 마세요 = please don’t. Then -(으)ㄹ 수 있어요 = can.",
          },
          {
            type: "listen", audio: "시험이 어려웠지만 잘 봤어요", prompt: "What do you hear?", choices: ["The exam was hard, but I did well.", "The exam was easy, so I did well.", "The exam will be hard.", "I didn’t take the exam."], answer: "The exam was hard, but I did well.",
            explanation: "어려웠지만 (was hard, but) + 잘 봤어요 (시험을 잘 보다 = do well on an exam).",
          },
        ],
      },
      {
        id: "u12-dialogue",
        type: "dialogue",
        title: "Roleplay: Switching to 반말",
        subtitle: "Accept the switch and stay in casual speech",
        scenario: "Your classmate 준 just found out you’re the same age. He suggests dropping the formal speech. Accept — and then stay in 반말.",
        npc: { name: "준", role: "classmate, same age" },
        lines: [
          { speaker: "npc", ko: "민수 씨, 우리 동갑이에요. 말 편하게 할까요?", en: "Minsu, we’re the same age. Shall we speak casually?" },
          {
            speaker: "you", mode: "choose", task: "Agree — and switch to 반말 right away.", en: "Yeah, sounds good! Let’s speak casually.",
            options: [
              { ko: "응, 좋아! 말 편하게 하자.", correct: true, why: "응 + 좋아 + -자 (casual “let’s”) — fully casual." },
              { ko: "응, 좋아요! 말 편하게 하세요.", why: "Mixed levels: casual 응 with polite 좋아요 and an honorific command." },
              { ko: "네, 좋습니다.", why: "합니다체 is the most formal level — the opposite of switching." },
              { ko: "응, 좋아! 말 편하게 하세요.", why: "하세요 is an honorific request — not casual." },
            ],
          },
          { speaker: "npc", ko: "좋아! 그럼 준이라고 불러. 주말에 뭐 했어?", en: "Great! Then just call me Jun. What did you do on the weekend?" },
          {
            speaker: "you", mode: "build", task: "(Casual) Say it rained, so you studied at home.", en: "It rained, so I studied at home.",
            answer: ["비가", "와서", "집에서", "공부했어"], distractors: ["공부했어요", "오고"],
            explanation: "Reason with -아서 (와서), result in casual past: 공부했어 (no 요).",
          },
          { speaker: "npc", ko: "나도 집에 있었어. 다음 주말에 같이 놀자!", en: "I was home too. Let’s hang out next weekend!" },
          {
            speaker: "you", mode: "choose", task: "Agree and suggest meeting on Saturday (casual).", en: "Sure, let’s meet on Saturday!",
            options: [
              { ko: "좋아, 토요일에 만나자!", correct: true, why: "만나다 + 자 = casual “let’s meet.” Consistent 반말." },
              { ko: "좋아요, 토요일에 만나요!", why: "You just switched to 반말 — going back to 해요체 sounds distant." },
              { ko: "좋아, 토요일에 만나세요!", why: "-세요 is a polite, honorific request." },
              { ko: "좋아, 토요일에 만났어!", why: "만났어 is past — “we met on Saturday.”" },
            ],
          },
        ],
      },
      {
        id: "u12-capstone",
        type: "dialogue",
        title: "Capstone: A Day Out in Seoul",
        subtitle: "10 turns using everything from Units 1–12",
        scenario: "You’re meeting your friend 지수 for a day out in Seoul. You still speak 해요체 with each other. Plan where to go, get there, talk about her birthday and her mother’s visit, handle a reservation, explain why you didn’t call, and find the right exit. Use everything: past, future, reasons, suggestions, requests, honorifics, and modifiers.",
        npc: { name: "지수", role: "friend (해요체)" },
        lines: [
          { speaker: "npc", ko: "민수 씨! 여기예요. 오래 기다렸어요?", en: "Minsu! Over here. Did you wait long?" },
          {
            speaker: "you", mode: "choose", task: "Say no — you just got here too.", en: "No, I just got here too.",
            options: [
              { ko: "아니요, 저도 방금 왔어요.", correct: true, why: "방금 (just now) + past 왔어요." },
              { ko: "아니요, 저도 방금 올 거예요.", why: "Future tense — “I will come just now” makes no sense." },
              { ko: "네, 저도 방금 왔어요.", why: "네 says “yes, I waited long,” then 방금 왔어요 contradicts it." },
              { ko: "아니요, 저도 방금 와요.", why: "Arriving already happened → past: 왔어요." },
            ],
          },
          { speaker: "npc", ko: "오늘 어디에 갈까요?", en: "Where shall we go today?" },
          {
            speaker: "you", mode: "build", task: "Say you’ve never been to Gyeongbokgung Palace.", en: "I’ve never been to Gyeongbokgung.",
            answer: ["경복궁에", "가", "본", "적이", "없어요"], distractors: ["갈", "있어요"],
            explanation: "가 본 적이 없어요 = have never been (Unit 11).",
          },
          { speaker: "npc", ko: "그럼 경복궁에 가요! 지하철로 갈까요, 버스로 갈까요?", en: "Then let’s go to Gyeongbokgung! Shall we take the subway or the bus?" },
          {
            speaker: "you", mode: "choose", task: "Pick the subway because it’s faster — as a suggestion.", en: "The subway is faster, so let’s take the subway.",
            options: [
              { ko: "지하철이 빠르니까 지하철로 가요.", correct: true, why: "-(으)니까 can lead into a suggestion (가요 = let’s go). 르 only changes before 아/어, so 빠르니까." },
              { ko: "지하철이 빨라서 지하철로 가요.", why: "-아서 can’t be followed by a suggestion — use -(으)니까." },
              { ko: "지하철이 빠르니까 지하철을 가요.", why: "A means of transport takes (으)로: 지하철로." },
              { ko: "지하철이 빠르지만 지하철로 가요.", why: "-지만 means “but” — there’s no contrast here." },
            ],
          },
          { speaker: "npc", ko: "좋아요. 아, 내일 제 생일이에요!", en: "Okay. Oh, tomorrow’s my birthday!" },
          {
            speaker: "you", mode: "choose", task: "Congratulate her and ask what she wants to do.", en: "Happy birthday! What do you want to do?",
            options: [
              { ko: "생일 축하해요! 뭐 하고 싶어요?", correct: true, why: "Polite 축하해요 and -고 싶어요 for “you” in a question." },
              { ko: "생일 축하해! 뭐 하고 싶어요?", why: "Mixed levels — you two haven’t switched to 반말." },
              { ko: "생일 축하해요! 뭐 하고 싶어 해요?", why: "싶어 해요 describes a third person’s wants — you’re asking her directly." },
              { ko: "생일 축하해요! 뭐 했어요?", why: "Her birthday is tomorrow — asking what she did doesn’t fit." },
            ],
          },
          { speaker: "npc", ko: "맛있는 한국 음식을 먹고 싶어요. 그런데 저녁에 엄마가 오세요.", en: "I want to eat delicious Korean food. But my mom is coming this evening." },
          {
            speaker: "you", mode: "choose", task: "Ask politely whether her mother likes spicy food.", en: "Does your mother like spicy food?",
            options: [
              { ko: "어머니께서 매운 음식을 좋아하세요?", correct: true, why: "Elder as subject → 께서 + -(으)시- (좋아하세요). 맵다 → 매운 (ㅂ → 우 + ㄴ)." },
              { ko: "어머니께서 매운 음식을 좋아해요?", why: "With an elder as the subject, the verb needs -(으)시-: 좋아하세요." },
              { ko: "어머니께서 맵은 음식을 좋아하세요?", why: "ㅂ irregular before -(으)ㄴ: 맵 → 매운." },
              { ko: "어머니가 매운 음식을 좋아해?", why: "반말 and no honorific — doubly wrong here." },
            ],
          },
          { speaker: "npc", ko: "네, 좋아하세요. 그런데 저는 매운 음식을 잘 못 먹어요.", en: "Yes, she does. But I can’t eat spicy food very well." },
          {
            speaker: "you", mode: "build", task: "Suggest eating bulgogi, then.", en: "Then shall we eat bulgogi?",
            answer: ["그럼", "불고기를", "먹을까요?"], distractors: ["먹을게요", "불고기가"],
            explanation: "그럼 (then) + object + -(으)ㄹ까요? (shall we). 먹을게요 would be “I’ll eat.”",
          },
          { speaker: "npc", ko: "좋아요! 식당을 예약해야 돼요.", en: "Great! We have to book a restaurant." },
          {
            speaker: "you", mode: "choose", task: "Volunteer to make the reservation.", en: "I’ll book it.",
            options: [
              { ko: "제가 예약할게요.", correct: true, why: "-(으)ㄹ게요 = I’ll do it (a promise to the listener)." },
              { ko: "제가 예약하세요.", why: "Never honor yourself with -세요." },
              { ko: "저를 예약할게요.", why: "저를 makes you the thing being booked." },
              { ko: "제가 예약할게요?", why: "-(으)ㄹ게요 isn’t used in questions; ask with 예약할까요?" },
            ],
          },
          { speaker: "npc", ko: "고마워요. 그런데 어제 왜 연락 안 했어요?", en: "Thanks. By the way, why didn’t you get in touch yesterday?" },
          {
            speaker: "you", mode: "build", task: "Explain: you were busy, so you couldn’t call.", en: "I was busy, so I couldn’t call.",
            answer: ["바빠서", "전화를", "못", "했어요"], distractors: ["안", "바빴어서"],
            explanation: "Reason with -아서 (no tense: 바빠서), inability with 못 (not 안 — you wanted to call).",
          },
          { speaker: "npc", ko: "괜찮아요. 아, 경복궁역이에요! 몇 번 출구로 나가야 돼요?", en: "It’s fine. Oh, this is Gyeongbokgung Station! Which exit do we have to take?" },
          {
            speaker: "you", mode: "choose", task: "Say you have to go out through Exit 5.", en: "We have to go out Exit 5.",
            options: [
              { ko: "오 번 출구로 나가야 돼요.", correct: true, why: "Exit numbers are Sino-Korean (오 번), (으)로 for “via,” -아야 돼요 for “have to.”" },
              { ko: "다섯 번 출구로 나가야 돼요.", why: "Exit numbers are labels → Sino-Korean: 오 번." },
              { ko: "오 번 출구로 나가야 되요.", why: "Spelling: 되 + 어요 → 돼요." },
              { ko: "오 번 출구로 나가서 돼요.", why: "“Have to” is -아/어야 돼요, not -아서." },
            ],
          },
          { speaker: "npc", ko: "와, 경복궁이 정말 아름다워요! 사진 찍어 줄까요?", en: "Wow, Gyeongbokgung is really beautiful! Shall I take a picture for you?" },
          {
            speaker: "you", mode: "choose", task: "Accept and say thank you (해요체).", en: "Yes, please take one! Thanks.",
            options: [
              { ko: "네, 찍어 주세요! 고마워요.", correct: true, why: "-아/어 주세요 = please do it for me; 고마워요 keeps 해요체." },
              { ko: "네, 찍어 주세요! 고마워.", why: "고마워 is 반말 — inconsistent with the rest of the conversation." },
              { ko: "네, 찍을 거예요! 고마워요.", why: "That says YOU will take it." },
              { ko: "아니요, 찍어 주세요! 고마워요.", why: "아니요 refuses, then “please take it” contradicts." },
            ],
          },
        ],
      },
    ],
  },
];
// ================= END CURRICULUM DATA =================

// Vocabulary from version 1 of this app. Cards you already started keep working even when a
// word isn't in the current curriculum. Safe to leave as is.
const LEGACY_V1_VOCAB = [
  ["나무", "tree"], ["아이", "child"], ["우유", "milk"], ["오이", "cucumber"], ["가방", "bag"], ["책", "book"],
  ["밥", "cooked rice; meal"], ["밤", "night"], ["옷", "clothes"], ["강", "river"], ["방", "room"], ["한국어", "Korean (language)"],
  ["부엌", "kitchen"], ["안녕하세요", "hello"], ["감사합니다", "thank you (formal)"], ["고맙습니다", "thank you (formal, native Korean)"],
  ["네", "yes"], ["아니요", "no"], ["안녕히 가세요", "goodbye (to someone leaving)"], ["안녕히 계세요", "goodbye (to someone staying)"],
  ["만나서 반갑습니다", "nice to meet you"], ["죄송합니다", "I’m sorry (formal)"], ["저", "I, me (humble)"], ["먹어요", "eat(s)"],
  ["마셔요", "drink(s)"], ["봐요", "watch / see"], ["읽어요", "read(s)"], ["커피", "coffee"], ["영화", "movie"], ["빵", "bread"],
  ["학생", "student"], ["선생님", "teacher"], ["한국 사람", "Korean (person)"], ["이름", "name"], ["친구", "friend"], ["의사", "doctor"],
  ["좋아해요", "like(s)"], ["제", "my (humble)"], ["있어요", "there is / have"], ["없어요", "there isn’t / don’t have"], ["시간", "time"],
  ["물", "water"], ["누가", "who (as subject)"], ["뭐", "what"], ["차", "tea"], ["가요", "go(es)"], ["와요", "come(s)"], ["살아요", "live(s)"],
  ["만나요", "meet(s)"], ["공부해요", "study / studies"], ["일해요", "work(s)"], ["학교", "school"], ["고마워", "thanks (casual)"],
  ["어디", "where"], ["지금", "now"], ["날씨", "weather"], ["나", "I, me (casual)"], ["좋아요", "is good; OK!"], ["입니다", "is (formal)"],
  ["배워요", "learn(s)"], ["써요", "write(s)"], ["일어나요", "get(s) up"], ["자요", "sleep(s)"], ["아침", "morning; breakfast"], ["커요", "is big"],
];

// Lesson IDs from version 1 → their closest equivalents now. Only clear matches are credited.
const LEGACY_LESSON_MAP = {
  "u1-l1": ["u1-vowels"],
  "u1-l2": ["u1-batchim"],
  "u1-l3": ["u1-greetings"],
  "u2-l3": ["u2-topic"],
  "u3-l1": ["u3-present"],
  "u3-l2": ["u3-formal"],
};

// ================= HANJA ROOTS DATA (한자어) =================
// Word tuple: [korean, hanja, english, parts, example, exampleEnglish]
// parts: "syllable=HANJA=meaning|…"  — use * for native Korean pieces (hybrid words).
// A part whose Hanja matches a root below is that root; anything else is a "partner" syllable.
// Same Hangul ≠ same root: 병 病 (illness) and 병 甁 (bottle) are different roots.
const HANJA_CATEGORIES = ["People & Society", "Study & Work", "Time & Place", "Body & Nature", "Actions & States"];
const HANJA_ROOTS_RAW = [
  { syl: "인", hj: "人", meaning: "person", cat: "People & Society", words: [
    ["인간", "人間", "human being", "인=人=person|간=間=between", "인간은 혼자 살 수 없어요.", "Humans can’t live alone."],
    ["한국인", "韓國人", "a Korean (person)", "한=韓=Korea|국=國=country|인=人=person", "저는 한국인 친구가 있어요.", "I have a Korean friend."],
    ["성인", "成人", "adult", "성=成=become, complete|인=人=person", "성인 표는 만 원이에요.", "An adult ticket is 10,000 won."],
    ["인기", "人氣", "popularity", "인=人=person|기=氣=energy, air", "이 가수는 인기가 많아요.", "This singer is very popular."],
    ["개인", "個人", "individual; personal", "개=個=single, individual|인=人=person", "개인 정보를 조심하세요.", "Be careful with personal information."],
    ["인구", "人口", "population", "인=人=person|구=口=mouth", "서울은 인구가 많아요.", "Seoul has a large population."],
  ] },
  { syl: "생", hj: "生", meaning: "life, birth; raw", cat: "People & Society", note: "생 can also mean “raw, fresh”: 생수 (bottled water), 생선 (fish).", words: [
    ["학생", "學生", "student", "학=學=study|생=生=person (one who lives)", "그 학생은 정말 착해요.", "That student is really nice."],
    ["선생님", "先生님", "teacher", "선=先=before|생=生=born|님=*=honorific (native)", "선생님, 질문이 있어요.", "Teacher, I have a question."],
    ["생일", "生日", "birthday", "생=生=birth|일=日=day", "내일은 제 생일이에요.", "Tomorrow is my birthday."],
    ["생활", "生活", "daily life", "생=生=life|활=活=living, active", "한국 생활은 어때요?", "How’s life in Korea?"],
    ["인생", "人生", "(one’s) life", "인=人=person|생=生=life", "인생은 짧아요.", "Life is short."],
    ["생수", "生水", "bottled (fresh) water", "생=生=raw, fresh|수=水=water", "생수 한 병 주세요.", "One bottle of water, please."],
  ] },
  { syl: "자", hj: "者", meaning: "person who does …, -er", cat: "People & Society", words: [
    ["환자", "患者", "patient", "환=患=suffer, illness|자=者=person", "환자가 많아서 기다려야 돼요.", "There are many patients, so we have to wait."],
    ["기자", "記者", "reporter", "기=記=record|자=者=person", "제 친구는 신문 기자예요.", "My friend is a newspaper reporter."],
    ["운전자", "運轉者", "driver", "운=運=move|전=轉=turn|자=者=person", "운전자는 술을 마시면 안 돼요.", "Drivers must not drink."],
    ["과학자", "科學者", "scientist", "과=科=branch, subject|학=學=study|자=者=person", "동생이 과학자가 되고 싶어 해요.", "My younger sibling wants to become a scientist."],
    ["독자", "讀者", "reader", "독=讀=read|자=者=person", "이 책은 독자가 많아요.", "This book has many readers."],
    ["학자", "學者", "scholar", "학=學=study|자=者=person", "세종대왕은 학자들하고 한글을 만들었어요.", "King Sejong created Hangul with scholars."],
  ] },
  { syl: "원", hj: "員", meaning: "member, staff", cat: "People & Society", note: "원 has three common roots: 院 (institution: 병원), 園 (garden: 공원), and 員 (member: 직원).", words: [
    ["직원", "職員", "employee, staff member", "직=職=job, post|원=員=member", "저기 직원이 있어요. 물어볼까요?", "There’s a staff member over there. Shall we ask?"],
    ["회사원", "會社員", "office worker", "회사=會社=company|원=員=member", "제 친구는 회사원이에요.", "My friend is an office worker."],
    ["은행원", "銀行員", "bank teller", "은행=銀行=bank|원=員=member", "은행원이 정말 친절했어요.", "The bank teller was really kind."],
    ["공무원", "公務員", "civil servant", "공=公=public|무=務=duty|원=員=member", "아버지는 공무원이세요.", "My father is a civil servant."],
    ["회원", "會員", "member (of a club)", "회=會=meeting, association|원=員=member", "회원 카드 있으세요?", "Do you have a membership card?"],
    ["점원", "店員", "store clerk", "점=店=shop|원=員=member", "점원이 이 옷을 추천했어요.", "The clerk recommended these clothes."],
  ] },
  { syl: "국", hj: "國", meaning: "country, nation", cat: "People & Society", note: "국 is also 局 (office: 약국 pharmacy, 우체국 post office) — and native 국 means soup.", words: [
    ["한국", "韓國", "Korea", "한=韓=Korea, Han|국=國=country", "한국에 가 본 적이 있어요?", "Have you ever been to Korea?"],
    ["미국", "美國", "the USA", "미=美=beautiful|국=國=country", "제 친구는 미국 사람이에요.", "My friend is American."],
    ["외국", "外國", "foreign country", "외=外=outside|국=國=country", "외국에서 살아 본 적이 있어요?", "Have you ever lived abroad?"],
    ["국제", "國際", "international", "국=國=country|제=際=border, between", "인천 국제공항에 도착했어요.", "I arrived at Incheon International Airport."],
    ["국내", "國內", "domestic", "국=國=country|내=內=inside", "국내 여행이 더 싸요.", "Domestic travel is cheaper."],
    ["국가", "國家", "nation, state", "국=國=country|가=家=house, family", "그 선수는 국가 대표예요.", "That athlete is on the national team."],
  ] },
  { syl: "동", hj: "同", meaning: "same, together", cat: "People & Society", note: "동 is also 動 (move: 운동) and 東 (east: 동쪽). 동생 is 同, “born of the same (parents).”", words: [
    ["동생", "同生", "younger sibling", "동=同=same|생=生=born", "제 동생은 고등학생이에요.", "My younger sibling is a high-school student."],
    ["동갑", "同甲", "the same age", "동=同=same|갑=甲=year in the 60-year cycle", "우리 동갑이에요!", "We’re the same age!"],
    ["동시", "同時", "the same time", "동=同=same|시=時=time", "두 사람이 동시에 말했어요.", "The two people spoke at the same time."],
    ["동료", "同僚", "colleague", "동=同=same|료=僚=official, companion", "회사 동료하고 점심을 먹었어요.", "I had lunch with a coworker."],
    ["동의", "同意", "agreement, consent", "동=同=same|의=意=intention, meaning", "수술 전에 동의서를 써야 돼요.", "You have to sign a consent form before surgery."],
  ] },
  { syl: "학", hj: "學", meaning: "study, learning", cat: "Study & Work", words: [
    ["학교", "學校", "school", "학=學=study|교=校=school", "학교에 걸어서 가요.", "I walk to school."],
    ["학원", "學院", "private academy", "학=學=study|원=院=institution", "동생이 영어 학원에 다녀요.", "My younger sibling goes to an English academy."],
    ["대학", "大學", "university", "대=大=big|학=學=study", "제 친구는 대학 사 학년이에요.", "My friend is a fourth-year at university."],
    ["과학", "科學", "science", "과=科=branch, subject|학=學=study", "과학 시간이 제일 재미있어요.", "Science class is the most fun."],
    ["의학", "醫學", "medicine (field)", "의=醫=medicine, healing|학=學=study", "의학은 어렵지만 재미있어요.", "Medicine is hard but fascinating."],
    ["방학", "放學", "school vacation", "방=放=release|학=學=study", "방학에 여행을 갈 거예요.", "I’m going to travel during vacation."],
  ] },
  { syl: "어", hj: "語", meaning: "language, word", cat: "Study & Work", words: [
    ["한국어", "韓國語", "Korean (language)", "한=韓=Korea|국=國=country|어=語=language", "매일 한국어를 공부해요.", "I study Korean every day."],
    ["영어", "英語", "English (language)", "영=英=England|어=語=language", "영어로 말해도 돼요?", "May I speak in English?"],
    ["단어", "單語", "word, vocabulary item", "단=單=single|어=語=word", "오늘 단어를 스무 개 외웠어요.", "I memorized twenty words today."],
    ["외국어", "外國語", "foreign language", "외=外=outside|국=國=country|어=語=language", "새 외국어를 배우고 싶어요.", "I want to learn a new foreign language."],
    ["모국어", "母國語", "mother tongue", "모=母=mother|국=國=country|어=語=language", "제 모국어는 영어예요.", "My native language is English."],
    ["어학", "語學", "language study", "어=語=language|학=學=study", "어학 공부는 매일 해야 돼요.", "You have to study languages every day."],
  ] },
  { syl: "문", hj: "文", meaning: "writing, culture", cat: "Study & Work", note: "질문 (question) uses 問 “ask,” not 文. 문 (door) is 門 — and 문병 (visiting the sick) is 問 again.", words: [
    ["문화", "文化", "culture", "문=文=writing, culture|화=化=change, become", "한국 문화에 관심이 많아요.", "I’m very interested in Korean culture."],
    ["문학", "文學", "literature", "문=文=writing|학=學=study", "대학에서 문학을 공부했어요.", "I studied literature at university."],
    ["주문", "注文", "order (food, goods)", "주=注=pour, note down|문=文=writing", "커피를 주문했어요.", "I ordered coffee."],
    ["문법", "文法", "grammar", "문=文=writing|법=法=law, method", "한국어 문법은 생각보다 쉬워요.", "Korean grammar is easier than I thought."],
    ["문자", "文字", "text message; letters", "문=文=writing|자=字=letter, character", "이따가 문자 보낼게요.", "I’ll text you later."],
    ["논문", "論文", "thesis, research paper", "논=論=discuss|문=文=writing", "의학 논문을 읽어야 돼요.", "I have to read a medical paper."],
  ] },
  { syl: "실", hj: "室", meaning: "room", cat: "Time & Place", note: "실 is also 實 (real): 실험 (experiment).", words: [
    ["교실", "敎室", "classroom", "교=敎=teach|실=室=room", "교실에 학생이 열 명 있어요.", "There are ten students in the classroom."],
    ["화장실", "化粧室", "restroom", "화장=化粧=makeup|실=室=room", "화장실이 어디에 있어요?", "Where is the restroom?"],
    ["사무실", "事務室", "office", "사무=事務=office work|실=室=room", "친구는 사무실에서 일해요.", "My friend works in an office."],
    ["연구실", "硏究室", "lab, research room", "연구=硏究=research|실=室=room", "연구실에서 실험을 해요.", "I do experiments in the lab."],
    ["대기실", "待機室", "waiting room", "대기=待機=waiting|실=室=room", "대기실에서 잠깐만 기다려 주세요.", "Please wait a moment in the waiting room."],
    ["병실", "病室", "hospital room, ward", "병=病=illness|실=室=room", "할머니는 삼 층 병실에 계세요.", "Grandma is in a ward on the third floor."],
  ] },
  { syl: "장", hj: "場", meaning: "place, field", cat: "Time & Place", note: "장 is also 長 (head: 사장 company president) and 臟 (organ: 심장 heart).", words: [
    ["시장", "市場", "market", "시=市=market, city|장=場=place", "시장에서 과일을 샀어요.", "I bought fruit at the market."],
    ["운동장", "運動場", "sports field, playground", "운동=運動=exercise|장=場=place", "아이들이 운동장에서 놀아요.", "The kids are playing on the field."],
    ["주차장", "駐車場", "parking lot", "주=駐=stay, park|차=車=vehicle|장=場=place", "주차장이 어디에 있어요?", "Where is the parking lot?"],
    ["수영장", "水泳場", "swimming pool", "수=水=water|영=泳=swim|장=場=place", "주말에 수영장에 갔어요.", "I went to the pool on the weekend."],
    ["장소", "場所", "place, venue", "장=場=place|소=所=place, spot", "만날 장소를 정했어요?", "Did you decide where to meet?"],
    ["공장", "工場", "factory", "공=工=work, craft|장=場=place", "이 공장에서 자동차를 만들어요.", "They make cars in this factory."],
  ] },
  { syl: "원", hj: "院", meaning: "institution (building)", cat: "Time & Place", note: "원 has three common roots: 院 (institution), 園 (garden), 員 (member).", words: [
    ["병원", "病院", "hospital, clinic", "병=病=illness|원=院=institution", "감기에 걸려서 병원에 갔어요.", "I caught a cold, so I went to the clinic."],
    ["학원", "學院", "private academy", "학=學=study|원=院=institution", "저녁에 학원에 가야 돼요.", "I have to go to the academy this evening."],
    ["대학원", "大學院", "graduate school", "대학=大學=university|원=院=institution", "대학원에서 공부하고 싶어요.", "I want to study in graduate school."],
    ["법원", "法院", "court of law", "법=法=law|원=院=institution", "법원은 시청 옆에 있어요.", "The court is next to City Hall."],
    ["한의원", "韓醫院", "Korean-medicine clinic", "한=韓=Korean|의=醫=medicine|원=院=institution", "허리가 아파서 한의원에 갔어요.", "My back hurt, so I went to a Korean-medicine clinic."],
    ["입원", "入院", "hospitalization", "입=入=enter|원=院=institution", "할아버지가 어제 입원하셨어요.", "Grandpa was admitted to the hospital yesterday."],
  ] },
  { syl: "원", hj: "園", meaning: "garden, park", cat: "Time & Place", note: "Watch the sound-alikes: 院 institution, 園 garden, 員 member. 식물원 uses 植 (plant), not 食 (eat).", words: [
    ["공원", "公園", "park", "공=公=public|원=園=garden", "공원에서 산책했어요.", "I took a walk in the park."],
    ["동물원", "動物園", "zoo", "동=動=move|물=物=thing|원=園=garden", "동물원에 판다가 있어요.", "There are pandas at the zoo."],
    ["유치원", "幼稚園", "kindergarten", "유치=幼稚=young|원=園=garden", "조카가 유치원에 다녀요.", "My niece goes to kindergarten."],
    ["정원", "庭園", "garden", "정=庭=courtyard|원=園=garden", "할머니 집에 예쁜 정원이 있어요.", "Grandma’s house has a pretty garden."],
    ["식물원", "植物園", "botanical garden", "식=植=plant|물=物=thing|원=園=garden", "식물원에 꽃이 많아요.", "There are lots of flowers at the botanical garden."],
    ["놀이공원", "놀이公園", "amusement park", "놀이=*=play (native)|공=公=public|원=園=garden", "주말에 놀이공원에 가자!", "Let’s go to the amusement park this weekend!"],
  ] },
  { syl: "관", hj: "館", meaning: "(public) building, hall", cat: "Time & Place", note: "관 is also 關 (relate): 관심 (interest).", words: [
    ["도서관", "圖書館", "library", "도서=圖書=books|관=館=building", "도서관에서 공부해요.", "I study at the library."],
    ["박물관", "博物館", "museum", "박=博=broad|물=物=things|관=館=building", "박물관은 월요일에 문을 닫아요.", "The museum is closed on Mondays."],
    ["영화관", "映畫館", "movie theater", "영화=映畫=movie|관=館=building", "영화관에서 팝콘을 먹었어요.", "I ate popcorn at the movie theater."],
    ["미술관", "美術館", "art museum", "미술=美術=fine art|관=館=building", "미술관에서 사진을 찍으면 안 돼요.", "You can’t take photos in the art museum."],
    ["회관", "會館", "hall, community center", "회=會=meeting|관=館=building", "학생 회관에서 점심을 먹어요.", "I eat lunch at the student center."],
    ["대사관", "大使館", "embassy", "대사=大使=ambassador|관=館=building", "미국 대사관은 어디에 있어요?", "Where is the U.S. Embassy?"],
  ] },
  { syl: "일", hj: "日", meaning: "day, sun", cat: "Time & Place", note: "일 is also 一 (one: 일월 January) — and native 일 means work.", words: [
    ["일요일", "日曜日", "Sunday", "일=日=sun|요일=曜日=day of the week", "일요일에는 집에서 쉬어요.", "On Sundays I rest at home."],
    ["매일", "每日", "every day", "매=每=every|일=日=day", "매일 한국어를 공부해요.", "I study Korean every day."],
    ["휴일", "休日", "holiday, day off", "휴=休=rest|일=日=day", "휴일에는 늦게 일어나요.", "On days off I get up late."],
    ["일기", "日記", "diary", "일=日=day|기=記=record", "한국어로 일기를 써요.", "I keep a diary in Korean."],
    ["내일", "來日", "tomorrow", "내=來=come|일=日=day", "내일 만나요!", "See you tomorrow!"],
    ["평일", "平日", "weekday", "평=平=ordinary, flat|일=日=day", "평일에는 바빠요.", "I’m busy on weekdays."],
  ] },
  { syl: "월", hj: "月", meaning: "month, moon", cat: "Time & Place", words: [
    ["월요일", "月曜日", "Monday", "월=月=moon|요일=曜日=day of the week", "월요일은 항상 바빠요.", "Mondays are always busy."],
    ["일월", "一月", "January", "일=一=one|월=月=month", "일월은 정말 추워요.", "January is really cold."],
    ["세월", "歲月", "time, the years (passing)", "세=歲=year, age|월=月=month", "세월이 정말 빨라요.", "Time really flies."],
    ["매월", "每月", "every month", "매=每=every|월=月=month", "매월 첫째 주에 회의가 있어요.", "There’s a meeting the first week of every month."],
    ["월급", "月給", "monthly salary", "월=月=month|급=給=pay, supply", "오늘은 월급날이에요!", "Today is payday!"],
  ] },
  { syl: "차", hj: "車", meaning: "vehicle", cat: "Time & Place", note: "The same 車 is read 거 in 자전거 (bicycle). 차 meaning tea is a different root, 茶.", words: [
    ["자동차", "自動車", "car", "자=自=self|동=動=move|차=車=vehicle", "자동차가 있어요?", "Do you have a car?"],
    ["기차", "汽車", "train", "기=汽=steam|차=車=vehicle", "기차로 부산에 갔어요.", "I went to Busan by train."],
    ["주차", "駐車", "parking", "주=駐=stay|차=車=vehicle", "여기에 주차해도 돼요?", "May I park here?"],
    ["차표", "車票", "(bus/train) ticket", "차=車=vehicle|표=票=ticket", "차표를 미리 샀어요.", "I bought the ticket in advance."],
    ["하차", "下車", "getting off (a vehicle)", "하=下=down|차=車=vehicle", "뒷문으로 하차하세요.", "Please exit through the rear door."],
  ] },
  { syl: "식", hj: "食", meaning: "eat, food", cat: "Body & Nature", note: "식 in 식물 (plant) is 植 — a different root.", words: [
    ["음식", "飮食", "food", "음=飮=drink|식=食=eat", "한국 음식을 좋아해요.", "I like Korean food."],
    ["식당", "食堂", "restaurant", "식=食=eat|당=堂=hall", "이 식당은 싸고 맛있어요.", "This restaurant is cheap and delicious."],
    ["식사", "食事", "meal", "식=食=eat|사=事=matter, affair", "식사하셨어요?", "Have you eaten? (honorific)"],
    ["아침식사", "아침食事", "breakfast", "아침=*=morning (native)|식=食=eat|사=事=matter", "아침식사는 일곱 시에 해요.", "I have breakfast at seven."],
    ["간식", "間食", "snack", "간=間=between|식=食=eat", "간식으로 과일을 먹어요.", "I eat fruit as a snack."],
  ] },
  { syl: "병", hj: "病", meaning: "illness, disease", cat: "Body & Nature", note: "병 meaning bottle (물병) is a different root, 甁. And 문병 uses 問 “ask”: asking after the sick.", words: [
    ["병원", "病院", "hospital, clinic", "병=病=illness|원=院=institution", "병원은 몇 시에 문을 열어요?", "What time does the clinic open?"],
    ["질병", "疾病", "disease", "질=疾=disease|병=病=illness", "손을 자주 씻으면 질병을 막을 수 있어요.", "Washing your hands often can prevent disease."],
    ["병실", "病室", "hospital room, ward", "병=病=illness|실=室=room", "병실에서는 조용히 하세요.", "Please be quiet in the ward."],
    ["병가", "病暇", "sick leave", "병=病=illness|가=暇=leisure, time off", "오늘 병가를 냈어요.", "I took sick leave today."],
    ["성인병", "成人病", "lifestyle (adult-onset) disease", "성인=成人=adult|병=病=illness", "운동하면 성인병을 막을 수 있어요.", "Exercise can prevent lifestyle diseases."],
  ] },
  { syl: "병", hj: "甁", meaning: "bottle", cat: "Body & Nature", note: "This is the counter you learned in Unit 4: 물 세 병. Different root from 病 (illness).", words: [
    ["물병", "물甁", "water bottle", "물=*=water (native)|병=甁=bottle", "물병을 가져가세요.", "Take a water bottle."],
    ["맥주병", "麥酒甁", "beer bottle", "맥주=麥酒=beer|병=甁=bottle", "맥주병을 열어 주세요.", "Please open the beer bottle."],
    ["꽃병", "꽃甁", "vase", "꽃=*=flower (native)|병=甁=bottle", "꽃병에 꽃을 넣었어요.", "I put the flowers in the vase."],
    ["유리병", "琉璃甁", "glass bottle", "유리=琉璃=glass|병=甁=bottle", "유리병은 조심하세요.", "Be careful with glass bottles."],
    ["빈 병", "빈 甁", "empty bottle", "빈=*=empty (native)|병=甁=bottle", "빈 병은 여기에 버리세요.", "Throw empty bottles away here."],
  ] },
  { syl: "약", hj: "藥", meaning: "medicine", cat: "Body & Nature", note: "약속 (promise) uses 約 “bind,” not 藥. And the 국 in 약국 is 局 (office), not 國 (country).", words: [
    ["약국", "藥局", "pharmacy", "약=藥=medicine|국=局=office", "약국은 병원 옆에 있어요.", "The pharmacy is next to the clinic."],
    ["감기약", "感氣藥", "cold medicine", "감기=感氣=a cold|약=藥=medicine", "감기약을 먹고 일찍 잤어요.", "I took cold medicine and went to bed early."],
    ["알약", "알藥", "pill, tablet", "알=*=grain, pellet (native)|약=藥=medicine", "알약을 물하고 같이 드세요.", "Please take the pill with water."],
    ["한약", "韓藥", "traditional Korean medicine", "한=韓=Korean|약=藥=medicine", "한약은 맛이 써요.", "Korean herbal medicine tastes bitter."],
    ["약사", "藥師", "pharmacist", "약=藥=medicine|사=師=expert, teacher", "약사가 먹는 방법을 설명해 줬어요.", "The pharmacist explained how to take it."],
  ] },
  { syl: "심", hj: "心", meaning: "heart, mind", cat: "Body & Nature", note: "마음 (heart, mind) is native Korean — not this root.", words: [
    ["중심", "中心", "center", "중=中=middle|심=心=heart", "서울의 중심은 어디예요?", "Where is the center of Seoul?"],
    ["관심", "關心", "interest", "관=關=relate, concern|심=心=mind", "한국 역사에 관심이 있어요.", "I’m interested in Korean history."],
    ["조심", "操心", "caution, care", "조=操=handle|심=心=mind", "길이 미끄러우니까 조심하세요.", "The road is slippery, so be careful."],
    ["안심", "安心", "relief, peace of mind", "안=安=peace|심=心=mind", "시험이 끝나서 안심했어요.", "I was relieved that the exam was over."],
    ["진심", "眞心", "sincerity", "진=眞=true|심=心=heart", "진심으로 고마워요.", "I’m truly grateful."],
    ["심장", "心臟", "heart (organ)", "심=心=heart|장=臟=organ", "운동하면 심장이 빨리 뛰어요.", "When you exercise, your heart beats fast."],
  ] },
  { syl: "수", hj: "水", meaning: "water", cat: "Body & Nature", note: "수 is also 手 (hand), 數 (number), and 首 (head) — 수도 can mean “water supply” (水道) or “capital city” (首都).", words: [
    ["수영", "水泳", "swimming", "수=水=water|영=泳=swim", "수영할 수 있어요?", "Can you swim?"],
    ["음료수", "飮料水", "soft drink", "음료=飮料=beverage|수=水=water", "음료수 두 병 주세요.", "Two drinks, please."],
    ["생수", "生水", "bottled (fresh) water", "생=生=raw, fresh|수=水=water", "편의점에서 생수를 샀어요.", "I bought bottled water at the convenience store."],
    ["홍수", "洪水", "flood", "홍=洪=vast, flood|수=水=water", "비가 많이 와서 홍수가 났어요.", "It rained a lot, so there was a flood."],
    ["수도", "水道", "water supply, tap", "수=水=water|도=道=road, way", "수도에서 물이 안 나와요.", "No water is coming from the tap."],
    ["수요일", "水曜日", "Wednesday", "수=水=water|요일=曜日=day of the week", "수요일에 회의가 있어요.", "There’s a meeting on Wednesday."],
  ] },
  { syl: "화", hj: "火", meaning: "fire; anger", cat: "Body & Nature", note: "소화기 can be 消火器 (fire extinguisher) or 消化器 (digestive system) — same sound, different roots!", words: [
    ["화요일", "火曜日", "Tuesday", "화=火=fire|요일=曜日=day of the week", "화요일에 수업이 있어요.", "I have class on Tuesday."],
    ["화재", "火災", "fire (disaster)", "화=火=fire|재=災=disaster", "화재가 나면 119에 전화하세요.", "If there’s a fire, call 119."],
    ["화산", "火山", "volcano", "화=火=fire|산=山=mountain", "제주도는 화산섬이에요.", "Jeju is a volcanic island."],
    ["소화기", "消火器", "fire extinguisher", "소=消=extinguish|화=火=fire|기=器=device", "소화기는 문 옆에 있어요.", "The fire extinguisher is next to the door."],
    ["화나다", "火나다", "to get angry", "화=火=fire, anger|나다=*=come out (native)", "친구가 늦어서 화났어요.", "My friend was late, so I got angry."],
  ] },
  { syl: "산", hj: "山", meaning: "mountain", cat: "Body & Nature", note: "산책 (a walk) uses 散 “scatter,” and 생산 uses 産 “produce” — different roots.", words: [
    ["등산", "登山", "hiking", "등=登=climb|산=山=mountain", "주말에 등산을 갔어요.", "I went hiking on the weekend."],
    ["화산", "火山", "volcano", "화=火=fire|산=山=mountain", "한라산은 화산이에요.", "Hallasan is a volcano."],
    ["남산", "南山", "Namsan (a mountain in Seoul)", "남=南=south|산=山=mountain", "남산 타워에 가 봤어요?", "Have you been to N Seoul Tower on Namsan?"],
    ["산길", "山길", "mountain path", "산=山=mountain|길=*=road (native)", "산길은 좁고 위험해요.", "Mountain paths are narrow and dangerous."],
    ["산속", "山속", "deep in the mountains", "산=山=mountain|속=*=inside (native)", "산속에 작은 절이 있어요.", "There’s a small temple deep in the mountains."],
    ["설악산", "雪嶽山", "Seoraksan (mountain)", "설악=雪嶽=snowy peaks|산=山=mountain", "가을에는 설악산이 정말 아름다워요.", "Seoraksan is really beautiful in autumn."],
  ] },
  { syl: "천", hj: "天", meaning: "sky, heaven", cat: "Body & Nature", note: "천 is also 千 (thousand: 천 원, 천만에요) and 川 (stream: 하천, 청계천).", words: [
    ["천국", "天國", "heaven, paradise", "천=天=heaven|국=國=country", "여기는 쇼핑 천국이에요!", "This place is a shopping paradise!"],
    ["천재", "天才", "genius", "천=天=heaven|재=才=talent", "그 아이는 수학 천재예요.", "That kid is a math genius."],
    ["천사", "天使", "angel", "천=天=heaven|사=使=messenger", "간호사 선생님이 천사 같아요.", "The nurse is like an angel."],
    ["천문학", "天文學", "astronomy", "천=天=sky|문=文=pattern, writing|학=學=study", "천문학은 별을 연구해요.", "Astronomy studies the stars."],
    ["천연", "天然", "natural", "천=天=heaven, nature|연=然=so, as it is", "이 비누는 천연 재료로 만들었어요.", "This soap is made with natural ingredients."],
  ] },
  { syl: "차", hj: "茶", meaning: "tea", cat: "Body & Nature", note: "茶 is also read 다: 다방 (an old-style coffee shop). 차 meaning car is 車.", words: [
    ["녹차", "綠茶", "green tea", "녹=綠=green|차=茶=tea", "녹차 한 잔 주세요.", "One green tea, please."],
    ["홍차", "紅茶", "black tea (lit. red tea)", "홍=紅=red|차=茶=tea", "홍차에 우유를 넣어요.", "I put milk in black tea."],
    ["보리차", "보리茶", "barley tea", "보리=*=barley (native)|차=茶=tea", "한국 식당에서는 보리차를 줘요.", "Korean restaurants serve barley tea."],
    ["인삼차", "人蔘茶", "ginseng tea", "인삼=人蔘=ginseng|차=茶=tea", "인삼차는 몸에 좋아요.", "Ginseng tea is good for you."],
    ["찻집", "茶집", "teahouse", "찻=茶=tea (차 + ㅅ)|집=*=house (native)", "인사동에 전통 찻집이 많아요.", "Insadong has many traditional teahouses."],
  ] },
  { syl: "행", hj: "行", meaning: "go, travel; act", cat: "Actions & States", note: "In 은행 (bank), 行 keeps an older meaning, “shop, firm.”", words: [
    ["여행", "旅行", "travel, trip", "여=旅=journey|행=行=go", "다음 달에 제주도로 여행을 가요.", "I’m traveling to Jeju next month."],
    ["은행", "銀行", "bank", "은=銀=silver|행=行=firm, shop", "은행은 네 시에 문을 닫아요.", "The bank closes at four."],
    ["행동", "行動", "action, behavior", "행=行=act|동=動=move", "말보다 행동이 중요해요.", "Actions matter more than words."],
    ["비행기", "飛行機", "airplane", "비=飛=fly|행=行=go|기=機=machine", "비행기로 두 시간 걸려요.", "It takes two hours by plane."],
    ["보행자", "步行者", "pedestrian", "보=步=step, walk|행=行=go|자=者=person", "보행자는 여기에서 기다리세요.", "Pedestrians, please wait here."],
  ] },
  { syl: "동", hj: "動", meaning: "move", cat: "Actions & States", note: "동 is also 同 (same: 동생) and 東 (east: 동쪽).", words: [
    ["운동", "運動", "exercise, sports", "운=運=move, carry|동=動=move", "매일 아침 운동해요.", "I exercise every morning."],
    ["동물", "動物", "animal", "동=動=move|물=物=thing", "저는 동물을 좋아해요.", "I like animals."],
    ["동작", "動作", "movement, motion", "동=動=move|작=作=make, do", "이 춤은 동작이 어려워요.", "This dance has difficult moves."],
    ["자동", "自動", "automatic", "자=自=self|동=動=move", "문이 자동으로 열려요.", "The door opens automatically."],
    ["활동", "活動", "activity", "활=活=lively|동=動=move", "주말에 봉사 활동을 해요.", "I do volunteer work on weekends."],
    ["감동", "感動", "being (emotionally) moved", "감=感=feel|동=動=move", "그 영화를 보고 감동했어요.", "I was moved by that movie."],
  ] },
  { syl: "산", hj: "産", meaning: "produce, give birth; property", cat: "Actions & States", note: "Different from 山 (mountain). 부동산 = “property that doesn’t move.”", words: [
    ["생산", "生産", "production", "생=生=life, grow|산=産=produce", "이 공장은 자동차를 생산해요.", "This factory produces cars."],
    ["부동산", "不動産", "real estate", "부=不=not|동=動=move|산=産=property", "부동산에서 집을 찾았어요.", "I found an apartment through a real-estate agency."],
    ["산업", "産業", "industry", "산=産=produce|업=業=work, business", "한국은 반도체 산업이 커요.", "Korea has a big semiconductor industry."],
    ["출산", "出産", "childbirth", "출=出=go out|산=産=give birth", "친구가 지난달에 출산했어요.", "My friend gave birth last month."],
    ["수산물", "水産物", "seafood, marine products", "수=水=water|산=産=produce|물=物=thing", "부산은 수산물 시장이 유명해요.", "Busan is famous for its seafood market."],
  ] },
];

// Words for "Decode the Compound" — not shown in any word tree, so they’re genuinely new.
const HANJA_DECODE_RAW = [
  ["외국인", "外國人", "foreigner", "외=外=outside|국=國=country|인=人=person", "외국인도 이 카드를 만들 수 있어요.", "Foreigners can get this card too."],
  ["국어", "國語", "national language (Korean class)", "국=國=country|어=語=language", "고등학교 때 국어를 좋아했어요.", "I liked Korean class in high school."],
  ["행인", "行人", "passerby", "행=行=go|인=人=person", "행인이 길을 알려 줬어요.", "A passerby showed me the way."],
  ["식수", "食水", "drinking water", "식=食=eat, consume|수=水=water", "여기 물은 식수가 아니에요.", "The water here isn’t drinkable."],
  ["약수", "藥水", "mineral spring water", "약=藥=medicine|수=水=water", "산에서 약수를 마셨어요.", "I drank spring water on the mountain."],
  ["국산", "國産", "domestically made", "국=國=country|산=産=produce", "이 김치는 국산이에요.", "This kimchi is made in Korea."],
  ["실내", "室內", "indoors", "실=室=room|내=內=inside", "실내에서는 모자를 벗으세요.", "Please take off your hat indoors."],
  ["실외", "室外", "outdoors", "실=室=room|외=外=outside", "실외 수영장이 있어요.", "There’s an outdoor pool."],
  ["식후", "食後", "after a meal", "식=食=eat|후=後=after", "이 약은 식후에 드세요.", "Take this medicine after meals."],
  ["병명", "病名", "name of a disease, diagnosis", "병=病=illness|명=名=name", "의사가 병명을 설명해 줬어요.", "The doctor explained the diagnosis."],
  ["월말", "月末", "end of the month", "월=月=month|말=末=end", "월말에는 일이 많아요.", "There’s a lot of work at the end of the month."],
  ["일출", "日出", "sunrise", "일=日=sun|출=出=go out", "바다에서 일출을 봤어요.", "I watched the sunrise at the sea."],
  ["차도", "車道", "roadway (for cars)", "차=車=vehicle|도=道=road", "차도로 걸으면 위험해요.", "Walking in the roadway is dangerous."],
  ["수중", "水中", "underwater", "수=水=water|중=中=middle", "수중 카메라를 샀어요.", "I bought an underwater camera."],
  ["심장병", "心臟病", "heart disease", "심=心=heart|장=臟=organ|병=病=illness", "할아버지는 심장병이 있으세요.", "Grandpa has heart disease."],
  ["동물병원", "動物病院", "veterinary clinic", "동=動=move|물=物=thing|병=病=illness|원=院=institution", "고양이가 아파서 동물병원에 갔어요.", "My cat was sick, so I went to the vet."],
  ["학생증", "學生證", "student ID card", "학=學=study|생=生=person|증=證=certificate", "학생증을 보여 주세요.", "Please show your student ID."],
  ["국문학", "國文學", "Korean literature", "국=國=country|문=文=writing|학=學=study", "대학에서 국문학을 공부했어요.", "I studied Korean literature at university."],
  ["문화원", "文化院", "cultural center", "문=文=writing, culture|화=化=become|원=院=institution", "한국 문화원에서 한국어를 배워요.", "I learn Korean at the Korean Cultural Center."],
  ["천문대", "天文臺", "observatory", "천=天=sky|문=文=pattern|대=臺=platform, tower", "천문대에서 별을 봤어요.", "I saw stars at the observatory."],
  ["수영복", "水泳服", "swimsuit", "수=水=water|영=泳=swim|복=服=clothes", "수영복을 가져가세요.", "Bring a swimsuit."],
  ["학자금", "學資金", "student loan, tuition funds", "학=學=study|자=資=resources|금=金=money", "학자금 대출이 있어요.", "I have a student loan."],
  ["동시통역", "同時通譯", "simultaneous interpretation", "동=同=same|시=時=time|통역=通譯=interpretation", "회의에서 동시통역을 했어요.", "There was simultaneous interpretation at the meeting."],
  ["원장", "院長", "head of an institution (e.g., clinic director)", "원=院=institution|장=長=head, chief", "원장님은 지금 진료 중이세요.", "The clinic director is seeing a patient now."],
];

// ── Build lookup structures from the raw data ──
const HANJA_NATIVE = "*";
function parseHanjaParts(str) {
  return String(str).split("|").map((seg) => { const [syl, hj, meaning] = seg.split("="); return { syl, hj, meaning: meaning || "" }; });
}
const HANJA_ROOTS = HANJA_ROOTS_RAW.map((r) => ({ ...r, id: r.hj }));
const HANJA_ROOT_BY_ID = Object.fromEntries(HANJA_ROOTS.map((r) => [r.id, r]));
const hanjaPartId = (p) => (p.hj === HANJA_NATIVE ? `n:${p.syl}` : HANJA_ROOT_BY_ID[p.hj] ? p.hj : `p:${p.hj}`);
function makeHanjaWord([ko, hj, en, parts, ex, exEn]) {
  const ps = parseHanjaParts(parts).map((p) => ({ ...p, id: hanjaPartId(p), isRoot: !!HANJA_ROOT_BY_ID[p.hj], native: p.hj === HANJA_NATIVE }));
  return { ko, hj, en, parts: ps, ex, exEn };
}
HANJA_ROOTS.forEach((r) => { r.words = r.words.map(makeHanjaWord); r.sounds = HANJA_ROOTS.filter((o) => o.syl === r.syl && o.id !== r.id).map((o) => o.id); });
const HANJA_DECODE = HANJA_DECODE_RAW.map(makeHanjaWord);
// Position of a root inside a word → start / middle / end
function hanjaRootPos(word, rootId) {
  const i = word.parts.findIndex((p) => p.id === rootId);
  if (i < 0) return null;
  return i === 0 ? "start" : i === word.parts.length - 1 ? "end" : "middle";
}
// Combiner: every two-part word in the trees or decode bank, keyed "A+B".
const HANJA_COMBOS = (() => {
  const map = {};
  [...HANJA_ROOTS.flatMap((r) => r.words), ...HANJA_DECODE].forEach((w) => {
    if (w.parts.length !== 2) return;
    const key = `${w.parts[0].id}+${w.parts[1].id}`;
    if (!map[key]) map[key] = w;
  });
  return map;
})();
// Combiner bank pieces (roots + partner syllables + native Korean pieces), all drawn from combo words.
const HANJA_PIECES = (() => {
  const pieces = {};
  HANJA_ROOTS.forEach((r) => { pieces[r.id] = { id: r.id, syl: r.syl, hj: r.hj, meaning: r.meaning, kind: "root" }; });
  Object.values(HANJA_COMBOS).forEach((w) => w.parts.forEach((p) => {
    if (!pieces[p.id]) pieces[p.id] = { id: p.id, syl: p.syl, hj: p.native ? "" : p.hj, meaning: p.meaning.replace(/ \(native\)$/, ""), kind: p.native ? "native" : "partner" };
  }));
  Object.values(pieces).forEach((pc) => { pc.count = Object.keys(HANJA_COMBOS).filter((k) => k.split("+").includes(pc.id)).length; });
  return pieces;
})();
const HANJA_WORD_COUNT = new Set([...HANJA_ROOTS.flatMap((r) => r.words.map((w) => w.ko)), ...HANJA_DECODE.map((w) => w.ko)]).size;
// ================= END HANJA ROOTS DATA =================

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
// ─────────────── Hangul Lab reference data ───────────────
const HANGUL_DATA = {
  consonants: [
    { char: "ㄱ", name: "기역", rom: "g / k", group: "basic", example: "가", word: "가방", wordEn: "bag", note: "The back of the tongue rising to block the throat. Unaspirated — between English g and k." },
    { char: "ㄴ", name: "니은", rom: "n", group: "basic", example: "나", word: "나무", wordEn: "tree", note: "The tongue tip touching the ridge behind the upper teeth." },
    { char: "ㄷ", name: "디귿", rom: "d / t", group: "basic", example: "다", word: "다리", wordEn: "leg; bridge", note: "ㄴ plus a stroke: same tongue position as ㄴ, but a full stop of air. Between d and t." },
    { char: "ㄹ", name: "리을", rom: "r / l", group: "basic", example: "라", word: "라면", wordEn: "instant noodles", note: "A quick flap (like the tt in American “butter”) between vowels; an l at the end of a syllable." },
    { char: "ㅁ", name: "미음", rom: "m", group: "basic", example: "마", word: "모자", wordEn: "hat", note: "The shape of closed lips — a square mouth." },
    { char: "ㅂ", name: "비읍", rom: "b / p", group: "basic", example: "바", word: "바다", wordEn: "sea", note: "ㅁ with added strokes: the lips close, then release. Between b and p." },
    { char: "ㅅ", name: "시옷", rom: "s", group: "basic", example: "사", word: "사과", wordEn: "apple", note: "A tooth shape. Before ㅣ and y-vowels it shifts toward “sh”: 시." },
    { char: "ㅇ", name: "이응", rom: "silent / ng", group: "basic", example: "아", word: "아이", wordEn: "child", note: "The open throat. Silent at the start of a block, [ng] at the end." },
    { char: "ㅈ", name: "지읒", rom: "j", group: "basic", example: "자", word: "지도", wordEn: "map", note: "ㅅ plus a stroke: the hiss gets a stop in front of it. Between j and ch." },
    { char: "ㅊ", name: "치읓", rom: "ch", group: "basic", example: "차", word: "친구", wordEn: "friend", note: "ㅈ plus another stroke = aspirated: the same sound with a strong puff of air." },
    { char: "ㅋ", name: "키읔", rom: "k", group: "basic", example: "카", word: "코", wordEn: "nose", note: "ㄱ plus a stroke = aspirated ㄱ. Hold a hand in front of your mouth: you should feel air." },
    { char: "ㅌ", name: "티읕", rom: "t", group: "basic", example: "타", word: "토끼", wordEn: "rabbit", note: "ㄷ plus a stroke = aspirated ㄷ." },
    { char: "ㅍ", name: "피읖", rom: "p", group: "basic", example: "파", word: "포도", wordEn: "grape", note: "ㅂ with added strokes = aspirated ㅂ." },
    { char: "ㅎ", name: "히읗", rom: "h", group: "basic", example: "하", word: "하늘", wordEn: "sky", note: "ㅇ (the throat) plus strokes: breath pushed out from the throat." },
    { char: "ㄲ", name: "쌍기역", rom: "kk", group: "tense", example: "까", word: "까치", wordEn: "magpie", note: "Doubled = tense: tighten the throat, no puff of air, and the following vowel starts higher in pitch." },
    { char: "ㄸ", name: "쌍디귿", rom: "tt", group: "tense", example: "따", word: "딸기", wordEn: "strawberry", note: "Tense ㄷ. Compare 다 (plain), 타 (aspirated), 따 (tense)." },
    { char: "ㅃ", name: "쌍비읍", rom: "pp", group: "tense", example: "빠", word: "빵", wordEn: "bread", note: "Tense ㅂ: lips pressed hard, no air." },
    { char: "ㅆ", name: "쌍시옷", rom: "ss", group: "tense", example: "싸", word: "쌀", wordEn: "uncooked rice", note: "Tense ㅅ: a sharper, tighter hiss than ㅅ." },
    { char: "ㅉ", name: "쌍지읒", rom: "jj", group: "tense", example: "짜", word: "짜장면", wordEn: "black-bean noodles", note: "Tense ㅈ." },
  ],
  vowels: [
    { char: "ㅏ", name: "아", rom: "a", group: "basic", example: "아", word: "아이", wordEn: "child", note: "ㅣ (human) with a stroke to the right, toward the sun = a bright vowel. Open mouth, as in “father.”" },
    { char: "ㅑ", name: "야", rom: "ya", group: "basic", example: "야", word: "야구", wordEn: "baseball", note: "One extra stroke = a y-glide: ya." },
    { char: "ㅓ", name: "어", rom: "eo", group: "basic", example: "어", word: "어머니", wordEn: "mother", note: "Stroke to the left = the dark partner of ㅏ. Like the u in “but,” lips unrounded." },
    { char: "ㅕ", name: "여", rom: "yeo", group: "basic", example: "여", word: "여우", wordEn: "fox", note: "y + ㅓ." },
    { char: "ㅗ", name: "오", rom: "o", group: "basic", example: "오", word: "오이", wordEn: "cucumber", note: "ㅡ (earth) with a stroke above = bright. Rounded lips, like “go” without the glide." },
    { char: "ㅛ", name: "요", rom: "yo", group: "basic", example: "요", word: "요리", wordEn: "cooking", note: "y + ㅗ." },
    { char: "ㅜ", name: "우", rom: "u", group: "basic", example: "우", word: "우유", wordEn: "milk", note: "Stroke below = dark. As in “food.”" },
    { char: "ㅠ", name: "유", rom: "yu", group: "basic", example: "유", word: "유리", wordEn: "glass", note: "y + ㅜ." },
    { char: "ㅡ", name: "으", rom: "eu", group: "basic", example: "으", word: "음악", wordEn: "music", note: "Earth: a flat line, and flat lips. Say “oo” with your lips spread in a smile." },
    { char: "ㅣ", name: "이", rom: "i", group: "basic", example: "이", word: "이름", wordEn: "name", note: "Human: an upright line. As in “see.”" },
    { char: "ㅐ", name: "애", rom: "ae", group: "compound", example: "애", word: "개", wordEn: "dog", note: "ㅏ + ㅣ. As in “bed.” In modern Seoul speech ㅐ and ㅔ sound the same." },
    { char: "ㅒ", name: "얘", rom: "yae", group: "compound", example: "얘", word: "얘기", wordEn: "talk; story", note: "y + ㅐ." },
    { char: "ㅔ", name: "에", rom: "e", group: "compound", example: "에", word: "네", wordEn: "yes", note: "ㅓ + ㅣ. As in “bed” — merged with ㅐ in speech." },
    { char: "ㅖ", name: "예", rom: "ye", group: "compound", example: "예", word: "시계", wordEn: "clock; watch", note: "y + ㅔ. After most consonants it’s usually just [ㅔ]: 시계 → [시게]." },
    { char: "ㅘ", name: "와", rom: "wa", group: "compound", example: "와", word: "과자", wordEn: "snack", note: "ㅗ + ㅏ: two bright vowels. Harmony holds inside compound vowels too." },
    { char: "ㅙ", name: "왜", rom: "wae", group: "compound", example: "왜", word: "왜", wordEn: "why", note: "ㅗ + ㅐ." },
    { char: "ㅚ", name: "외", rom: "oe", group: "compound", example: "외", word: "회사", wordEn: "company", note: "ㅗ + ㅣ. Officially a rounded [ö], but usually pronounced “we.”" },
    { char: "ㅝ", name: "워", rom: "wo", group: "compound", example: "워", word: "원", wordEn: "won (currency)", note: "ㅜ + ㅓ: two dark vowels." },
    { char: "ㅞ", name: "웨", rom: "we", group: "compound", example: "웨", word: "웨이터", wordEn: "waiter", note: "ㅜ + ㅔ." },
    { char: "ㅟ", name: "위", rom: "wi", group: "compound", example: "위", word: "귀", wordEn: "ear", note: "ㅜ + ㅣ." },
    { char: "ㅢ", name: "의", rom: "ui", group: "compound", example: "의", word: "의사", wordEn: "doctor", note: "ㅡ + ㅣ. Said [의] at the start of a word, [이] after a consonant, and often [에] as the possessive particle 의." },
  ],
  batchim: [
    { char: "ㄱ", label: "[ㄱ]", rom: "k (unreleased)", written: "ㄱ ㅋ ㄲ", example: "책", exampleEn: "book", word: "부엌", wordEn: "kitchen", said: "[부억]", note: "The back of the tongue closes and stays closed — no release." },
    { char: "ㄴ", label: "[ㄴ]", rom: "n", written: "ㄴ", example: "산", exampleEn: "mountain", word: "눈", wordEn: "eye; snow", said: "", note: "Tongue tip on the ridge, air through the nose." },
    { char: "ㄷ", label: "[ㄷ]", rom: "t (unreleased)", written: "ㄷ ㅌ ㅅ ㅆ ㅈ ㅊ ㅎ", example: "옷", exampleEn: "clothes", word: "꽃", wordEn: "flower", said: "[꼳]", note: "Seven letters collapse into this one stop: the tongue touches the ridge and never releases." },
    { char: "ㄹ", label: "[ㄹ]", rom: "l", written: "ㄹ", example: "말", exampleEn: "words; horse", word: "물", wordEn: "water", said: "", note: "At the end of a syllable ㄹ is a true l, not a flap." },
    { char: "ㅁ", label: "[ㅁ]", rom: "m", written: "ㅁ", example: "밤", exampleEn: "night", word: "감", wordEn: "persimmon", said: "", note: "Lips closed, air through the nose." },
    { char: "ㅂ", label: "[ㅂ]", rom: "p (unreleased)", written: "ㅂ ㅍ", example: "밥", exampleEn: "rice; meal", word: "앞", wordEn: "front", said: "[압]", note: "The lips close and stay shut — no burst of air." },
    { char: "ㅇ", label: "[ㅇ]", rom: "ng", written: "ㅇ", example: "강", exampleEn: "river", word: "방", wordEn: "room", said: "", note: "As in “sing.” Only in this final position does ㅇ make a sound." },
  ],
};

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
