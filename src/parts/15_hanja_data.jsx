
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
