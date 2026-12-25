// Year of the Fire Goat 2027 (丁未 Ding-Wei, 2027-02-06 → 2028-01-25)
// 12 生肖逐月运势(2027.2-2028.1) — 12/25 新建,替换年号错误的 snake-2027(丁巳=2037)
// 语言: en 先行完整; ru/ja/uk 陆续补齐(渲染层缺省回退 en, ko 按降级政策回退 en)
// 犯太岁(2027,传统说法,娱乐目的): 羊=值太岁(本命年) 牛=冲太岁 狗=刑/破太岁 鼠=害太岁

export type Lang = "en" | "ru" | "ja" | "uk";
type L4 = Record<Lang, string>;
export type MonthAspects = { career: string; love: string; wealth: string; health: string };
export type MonthEntry = { en: MonthAspects } & Partial<Record<Lang, MonthAspects>>;

export interface GoatYearFortune {
  animal: string; animalZh: string; ranking: number;
  summary: L4; luckyColor: L4; luckyNumber: L4; compatible: L4; avoid: L4; luckyMonths: L4;
  taisui: L4; // 本命年/犯太岁提示(无则空串)
  months: MonthEntry[]; // 12 条: 2027-02 … 2028-01
}

export const goatYear = {
  yearTitle: { en: "Year of the Goat 2027", ru: "2027 — Год Козы", ja: "2027年 未年", uk: "2027 — Рік Кози" } as L4,
  yearSubtitle: { en: "Fire Goat · Complete 12-Month Guide", ru: "Огненная Коза · Гид на 12 месяцев", ja: "火の未 · 12か月運勢ガイド", uk: "Вогняна Коза · Гід на 12 місяців" } as L4,
  element: { en: "Fire Goat (Ding-Wei)", ru: "Огненная Коза (Дин-Вэй)", ja: "火の未 (丁未)", uk: "Вогняна Коза (Дін-Вей)" } as L4,
  startDate: { en: "Year starts February 6, 2027", ru: "Год начинается 6 февраля 2027", ja: "2027年2月6日から", uk: "Рік починається 6 лютого 2027" } as L4,
  overview: {
    en: "2027 is the Year of the Fire Goat (Ding-Wei). The Goat brings gentleness, artistry, and harmony; Fire adds warmth, creativity, and quiet ambition. After two fast years, 2027 favors patience — slow, steady growth in relationships, craft, and savings. A wonderful year for creators, caregivers, and anyone rebuilding with care.",
    ru: "2027 — год Огненной Козы (Дин-Вэй). Коза приносит мягкость, артистизм и гармонию; Огонь добавляет тепла и творчества. После двух быстрых лет 2027 благоволит терпению — медленному, устойчивому росту в отношениях, мастерстве и накоплениях.",
    ja: "2027年は火の未年(丁未)。未は優しさと芸術性、調和をもたらし、火は温もりと創造性を加えます。慌ただしい2年を経て、2027年は忍耐が鍵。人間関係・技・蓄えをじっくり育てる年に。",
    uk: "2027 — рік Вогняної Кози (Дін-Вей). Коза приносить м'якість, артистизм і гармонію; Вогонь додає тепла й творчості. Після двох стрімких років 2027 сприяє терпінню — повільному, сталому зростанню у стосунках, майстерності й заощадженнях.",
  } as L4,
  seoDescription: {
    en: "2027 Year of the Fire Goat: month-by-month horoscope for all 12 zodiac signs, lucky months, Ben Ming Nian guide, and your personalized 2027 fortune from your birth date.",
    ru: "2027 год Огненной Козы: помесячный гороскоп для всех 12 знаков, счастливые месяцы и персональный прогноз по дате рождения.",
    ja: "2027年火の未年：十二支別・月ごとの運勢、ラッキー月、生年月日から見るあなたの2027年運勢。",
    uk: "2027 рік Вогняної Кози: помісячний гороскоп для всіх 12 знаків, щасливі місяці та персональний прогноз за датою народження.",
  } as L4,
};

export const cnyDates: Record<number, string> = {
  2028: "2028-01-26", 2027: "2027-02-06", 2026: "2026-02-17", 2025: "2025-01-29", 2024: "2024-02-10",
  2023: "2023-01-22", 2022: "2022-02-01", 2021: "2021-02-12", 2020: "2020-01-25", 2019: "2019-02-05",
  2018: "2018-02-16", 2017: "2017-01-28", 2016: "2016-02-08", 2015: "2015-02-19", 2014: "2014-01-31",
  2013: "2013-02-10", 2012: "2012-01-23", 2011: "2011-02-03", 2010: "2010-02-14", 2009: "2009-01-26",
  2008: "2008-02-07", 2007: "2007-02-18", 2006: "2006-01-29", 2005: "2005-02-09", 2004: "2004-01-22",
  2003: "2003-02-01", 2002: "2002-02-12", 2001: "2001-01-24", 2000: "2000-02-05", 1999: "1999-02-16",
  1998: "1998-01-28", 1997: "1997-02-07", 1996: "1996-02-19", 1995: "1995-01-31", 1994: "1994-02-10",
  1993: "1993-01-23", 1992: "1992-02-04", 1991: "1991-02-15", 1990: "1990-01-27", 1989: "1989-02-06",
  1988: "1988-02-17", 1987: "1987-01-29", 1986: "1986-02-09", 1985: "1985-02-20", 1984: "1984-02-02",
  1983: "1983-02-13", 1982: "1982-01-25", 1981: "1981-02-05", 1980: "1980-02-16", 1979: "1979-01-28",
  1978: "1978-02-07", 1977: "1977-02-18", 1976: "1976-01-31", 1975: "1975-02-11", 1974: "1974-01-23",
  1973: "1973-02-03", 1972: "1972-02-15", 1971: "1971-01-27", 1970: "1970-02-06", 1969: "1969-02-17",
  1968: "1968-01-30", 1967: "1967-02-09", 1966: "1966-01-21", 1965: "1965-02-02", 1964: "1964-02-13",
  1963: "1963-01-25", 1962: "1962-02-05", 1961: "1961-02-15", 1960: "1960-01-28", 1959: "1959-02-08",
  1958: "1958-02-18", 1957: "1957-01-31", 1956: "1956-02-12", 1955: "1955-01-24", 1954: "1954-02-03",
  1953: "1953-02-14", 1952: "1952-01-27", 1951: "1951-02-06", 1950: "1950-02-17", 1949: "1949-01-29",
  1948: "1948-02-10", 1947: "1947-01-22", 1946: "1946-02-02", 1945: "1945-02-13", 1944: "1944-01-25",
  1943: "1943-02-05", 1942: "1942-02-15", 1941: "1941-01-27", 1940: "1940-02-08", 1939: "1939-02-19",
  1938: "1938-01-31", 1937: "1937-02-11", 1936: "1936-01-24", 1935: "1935-02-04", 1934: "1934-02-14",
  1933: "1933-01-26", 1932: "1932-02-06", 1931: "1931-02-17", 1930: "1930-01-30", 1929: "1929-02-10",
  1928: "1928-01-23", 1927: "1927-02-02", 1926: "1926-02-13", 1925: "1925-01-24", 1924: "1924-02-05",
};

// 公历生日 → 农历年生肖 key(以春节为界)
export function zodiacKeyFromBirthDate(dateStr: string): string | null {
  const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const y = Number(m[1]);
  if (y < 1924 || y > 2028) return null;
  const lunarYear = dateStr < cnyDates[y] ? y - 1 : y;
  return zodiacAnimals[(lunarYear - 1900) % 12].key;
}

export const zodiacAnimals = [
  { key: "rat", order: 1, nameEn: "Rat", nameZh: "鼠" }, { key: "ox", order: 2, nameEn: "Ox", nameZh: "牛" },
  { key: "tiger", order: 3, nameEn: "Tiger", nameZh: "虎" }, { key: "rabbit", order: 4, nameEn: "Rabbit", nameZh: "兔" },
  { key: "dragon", order: 5, nameEn: "Dragon", nameZh: "龙" }, { key: "snake", order: 6, nameEn: "Snake", nameZh: "蛇" },
  { key: "horse", order: 7, nameEn: "Horse", nameZh: "马" }, { key: "goat", order: 8, nameEn: "Goat", nameZh: "羊" },
  { key: "monkey", order: 9, nameEn: "Monkey", nameZh: "猴" }, { key: "rooster", order: 10, nameEn: "Rooster", nameZh: "鸡" },
  { key: "dog", order: 11, nameEn: "Dog", nameZh: "狗" }, { key: "pig", order: 12, nameEn: "Pig", nameZh: "猪" },
] as const;
export const goatFortunes: Record<string, GoatYearFortune> = {
  horse: {
    animal: "Horse", animalZh: "马", ranking: 1,
    summary: { en: "The Horse and the Goat form the Harmony (六合) pair — the year's brightest sign. Momentum, allies, and travel all favor you in 2027.", ru: "", ja: "", uk: "" },
    luckyColor: { en: "Scarlet Red, Gold", ru: "", ja: "", uk: "" },
    luckyNumber: { en: "2, 7", ru: "", ja: "", uk: "" },
    compatible: { en: "Goat, Tiger, Dog", ru: "", ja: "", uk: "" },
    avoid: { en: "Rat, Ox", ru: "", ja: "", uk: "" },
    luckyMonths: { en: "March, July, November", ru: "", ja: "", uk: "" },
    taisui: { en: "", ru: "", ja: "", uk: "" },
    months: [
      { en: { career: "February rewards speed. A dormant project reopens — say yes early.", love: "Warm start. Partners plan adventures; singles spark at cultural events.", wealth: "First fruits of past effort. Bank the bonus, skip the splurge.", health: "High energy. Channel it into sport, not late nights." } },
      { en: { career: "March is your peak month. Present boldly; decision-makers listen.", love: "Romance glows. A long walk says more than words.", wealth: "A windfall or raise is likely. Invest in skills, not toys.", health: "Excellent. A spring cleanse suits your Fire nature." } },
      { en: { career: "April steady. Colleagues lean on your stamina — delegate to protect focus.", love: "Mild friction over schedules. Small rituals restore rhythm.", wealth: "Stable income. Review subscriptions and trim quietly.", health: "Watch ankles and knees during activity." } },
      { en: { career: "May favors networking. A mentor figure appears at an event.", love: "A friend becomes something more. Let it breathe.", wealth: "Group projects pay off. Split gains fairly.", health: "Good. Sunlight and early mornings recharge you." } },
      { en: { career: "June competition heats up. Your honesty becomes the advantage.", love: "Passion peaks. Spontaneous trips rekindle bonds.", wealth: "Speculation tempts — resist. The Goat year rewards patience.", health: "Balance feast days with lighter meals." } },
      { en: { career: "July brings recognition. Sign the contract; timing is right.", love: "Family warmth. Include them in your joy.", wealth: "Real-estate or home upgrades favor you now.", health: "Strong. Keep the summer pace, hydrate often." } },
      { en: { career: "August asks patience. Delays are re-routing, not rejection.", love: "Gentle honesty clears an old misunderstanding.", wealth: "Cash flow dips slightly. The emergency fund earns its keep.", health: "Mid-summer fatigue possible — rest before you must." } },
      { en: { career: "September restarts momentum. New tools, new rhythm, visible results.", love: "Autumn romance for singles; steadiness for couples.", wealth: "Freelance or side work flourishes. Price fairly.", health: "Recharge with nature walks; lungs benefit." } },
      { en: { career: "October is your second summit. Ask for the title, the role, the raise.", love: "Deep conversations under autumn light. Proposals favored.", wealth: "Investments ripen. Take profits on schedule.", health: "Excellent. Stretch daily to keep muscles long." } },
      { en: { career: "November consolidates gains. Document what worked for next year.", love: "Quiet devotion. Small kindnesses compound.", wealth: "Year-end bonus likely. Gift generously but budget first.", health: "Watch throat and voice as weather turns." } },
      { en: { career: "December closes with praise. Finish deliverables before the holidays.", love: "Festive warmth. Travel with your person.", wealth: "Holiday spending discipline wins respect at home.", health: "Moderate the rich food; sleep is your medicine." } },
      { en: { career: "January 2028 previews a strong year. Lay one bold plan now.", love: "New Year clarity. Set one shared goal together.", wealth: "Save before you spend. January is lean by design.", health: "Quiet mornings restore your spark." } },
    ],
  },
  pig: {
    animal: "Pig", animalZh: "猪", ranking: 2,
    summary: { en: "The Pig joins the Goat's Trinity of Harmony (三合). A gentle, prosperous year — love deepens and savings quietly grow.", ru: "", ja: "", uk: "" },
    luckyColor: { en: "Rose Pink, Jade Green", ru: "", ja: "", uk: "" },
    luckyNumber: { en: "2, 6", ru: "", ja: "", uk: "" },
    compatible: { en: "Goat, Rabbit, Tiger", ru: "", ja: "", uk: "" },
    avoid: { en: "Snake, Monkey", ru: "", ja: "", uk: "" },
    luckyMonths: { en: "March, June, December", ru: "", ja: "", uk: "" },
    taisui: { en: "", ru: "", ja: "", uk: "" },
    months: [
      { en: { career: "February begins softly. Rest, then set two clear goals.", love: "Cozy start. Home-cooked meals seal bonds.", wealth: "Budget month. The quiet saver wins the year.", health: "Gentle exercise — swimming or stretching suits you." } },
      { en: { career: "March blossoms. Creative input is noticed; speak up in meetings.", love: "Romance flourishes. Someone sees your kindness clearly.", wealth: "A modest windfall. Split: half save, half enjoy.", health: "Good. Guard against overindulgence at feasts." } },
      { en: { career: "April teamwork shines. Your diplomacy untangles a knot.", love: "Tender month. Small surprises matter more than grand ones.", wealth: "Joint finances improve. Align plans with your partner.", health: "Allergies possible — keep the air clean." } },
      { en: { career: "May brings a helpful senior. Accept the guidance offered.", love: "Warmth all around. Singles meet through family friends.", wealth: "Property matters favor you. Research before signing.", health: "Steady. Walk after meals; digestion thanks you." } },
      { en: { career: "June is a milestone month. Finish what May started.", love: "A commitment deepens — engagement energy in the air.", wealth: "Bonuses possible. Invest in home comfort.", health: "Excellent vitality. Try a new gentle sport." } },
      { en: { career: "July rewards consistency. Routine is your superpower now.", love: "Holiday mood. Travel together if you can.", wealth: "Steady growth. Avoid lending large sums casually.", health: "Watch sweet cravings; fruit is your friend." } },
      { en: { career: "August slows for everyone — use it to learn one new skill.", love: "A small misunderstanding melts with a sincere word.", wealth: "No big moves. Review your insurance coverage.", health: "Sleep early; your body asks for rest." } },
      { en: { career: "September resumes. Your reliability earns a bigger role.", love: "Romance returns with autumn energy. Dress up again.", wealth: "Side income appears. Keep records tidy.", health: "Good. Seasonal soups warm your system." } },
      { en: { career: "October is your strongest month. Lead the presentation yourself.", love: "Deep intimacy. Say what you usually keep inside.", wealth: "A delayed payment arrives. Rebalance savings.", health: "Watch posture at the desk; stretch hourly." } },
      { en: { career: "November harvests praise. Document your wins for reviews.", love: "Family warmth. Reconnect with distant relatives.", wealth: "Year-end surplus. Start next year's fund now.", health: "Moderate rich foods; tea helps." } },
      { en: { career: "December glides. Wrap up early and truly rest.", love: "Festive romance. Give one meaningful gift, not ten.", wealth: "Gift budget honored — your discipline shows.", health: "Cold weather care: scarf and warm drinks." } },
      { en: { career: "January 2028 opens quietly. Plant seeds, not banners.", love: "Fresh start energy. Plan a spring trip together.", wealth: "January is for planning. Cash stays put.", health: "Light meals, long sleeps, gentle walks." } },
    ],
  },
  rabbit: {
    animal: "Rabbit", animalZh: "兔", ranking: 3,
    summary: { en: "The Rabbit completes the Goat's Trinity (三合). A creative, tender year — art, home, and quiet influence grow beautifully.", ru: "", ja: "", uk: "" },
    luckyColor: { en: "Lavender, Cream", ru: "", ja: "", uk: "" },
    luckyNumber: { en: "3, 8", ru: "", ja: "", uk: "" },
    compatible: { en: "Goat, Pig, Dog", ru: "", ja: "", uk: "" },
    avoid: { en: "Rooster, Dragon", ru: "", ja: "", uk: "" },
    luckyMonths: { en: "April, August, November", ru: "", ja: "", uk: "" },
    taisui: { en: "", ru: "", ja: "", uk: "" },
    months: [
      { en: { career: "February favors quiet planning. Your gentle touch wins the room.", love: "Soft romance. A shared hobby deepens the bond.", wealth: "Steady. A small savings ritual pays off all year.", health: "Calm and bright. Morning stretches suit you." } },
      { en: { career: "March creativity peaks. Pitch the artistic idea — it lands.", love: "Charming energy. Singles attract through kindness.", wealth: "Creative work earns extra. Price it fairly.", health: "Good. Guard against spring allergies." } },
      { en: { career: "April is your strongest month. Lead with empathy, win with clarity.", love: "Home life blooms. Redecorate together.", wealth: "Home-related spending brings lasting joy.", health: "Gentle exercise; bones and joints thank you." } },
      { en: { career: "May brings quiet recognition. Accept it with grace.", love: "An old friend's visit warms the month.", wealth: "Avoid impulse buys — the temptation is sneaky.", health: "Watch sweets and late snacks." } },
      { en: { career: "June teamwork flourishes. Your diplomacy is the glue.", love: "Romance under stars. Plan a small getaway.", wealth: "Joint savings grow. Set a shared target.", health: "Excellent. Swim or walk in green places." } },
      { en: { career: "July pace slows — perfect for learning something new.", love: "Tender care. Listen more than you speak.", wealth: "No big moves. Review and rebalance quietly.", health: "Rest early; the heat drains quietly." } },
      { en: { career: "August favors behind-the-scenes work. Results come later.", love: "A misunderstanding dissolves with a note.", wealth: "Small gains. The fund grows slowly but surely.", health: "Watch digestion; eat lightly at night." } },
      { en: { career: "September opens doors. Accept the invitation, the role, the stage.", love: "Autumn romance for singles; renewal for couples.", wealth: "Freelance blossoms. Save a fixed share.", health: "Strong. A tai chi practice fits perfectly." } },
      { en: { career: "October harvests your creative seeds. Present the finished work.", love: "Deep, gentle love. Proposals have soft power.", wealth: "A delayed payment lands. Invest in comfort.", health: "Good. Keep warm as winds turn." } },
      { en: { career: "November consolidates. Teach what you learned this year.", love: "Family warmth. Host one small gathering.", wealth: "Year-end bonus possible. Budget gifts first.", health: "Watch throat; honey and lemon help." } },
      { en: { career: "December winds down gracefully. Finish early, rest fully.", love: "Cozy rituals. Candlelight evenings deepen bonds.", wealth: "Gift spending stays within plan.", health: "Sleep is your December superpower." } },
      { en: { career: "January 2028 softens into a promising start. Sketch the dream.", love: "New Year calm. Set one shared intention.", wealth: "Plan before spending. January rewards prudence.", health: "Gentle resets: tea, walks, early nights." } },
    ],
  },
  tiger: {
    animal: "Tiger", animalZh: "虎", ranking: 4,
    summary: { en: "The Tiger's Wood feeds the Goat year's Fire. Bold plans find gentle support in 2027 — lead, but leave room for others.", ru: "", ja: "", uk: "" },
    luckyColor: { en: "Amber, Forest Green", ru: "", ja: "", uk: "" },
    luckyNumber: { en: "1, 6", ru: "", ja: "", uk: "" },
    compatible: { en: "Horse, Dog, Pig", ru: "", ja: "", uk: "" },
    avoid: { en: "Monkey, Snake", ru: "", ja: "", uk: "" },
    luckyMonths: { en: "February, June, October", ru: "", ja: "", uk: "" },
    taisui: { en: "", ru: "", ja: "", uk: "" },
    months: [
      { en: { career: "February opens with drive. Your energy moves frozen projects.", love: "Passionate start. Bold invitations are welcomed.", wealth: "Early gains. Save half before March.", health: "Strong. Burn energy outdoors, not at screens." } },
      { en: { career: "March tests patience with slow approvals. Push gently, twice.", love: "A clash over plans — talk it through on a walk.", wealth: "Steady. Avoid speculative whispers.", health: "Watch sleep; ambition keeps you up." } },
      { en: { career: "April brings an ally who amplifies your voice.", love: "Warmth returns. Shared adventures rebuild spark.", wealth: "Collaborations pay. Share credit and gains.", health: "Good. A spring fitness plan sticks." } },
      { en: { career: "May favors bold pitches. Fortune favors the prepared Tiger.", love: "Romance sharpens. Dress up, show up.", wealth: "A raise is possible — ask with evidence.", health: "Excellent. Guard against overtraining." } },
      { en: { career: "June is your summit month. Take the stage at the conference.", love: "Magnetic energy. Proposals possible near month's end.", wealth: "Investment ideas ripen. Research twice, move once.", health: "Peak form. Hydrate in the heat." } },
      { en: { career: "July momentum continues. Delegate the details, keep the vision.", love: "Travel romance. A trip together rekindles.", wealth: "Steady flow. Set aside for autumn needs.", health: "Good. Early sun and long walks." } },
      { en: { career: "August slows — use it to sharpen skills quietly.", love: "A small rift heals with a sincere gesture.", wealth: "Cut one luxury; the savings add up.", health: "Watch temper — heat stirs the Tiger." } },
      { en: { career: "September restarts with a new project. Choose wisely, commit fully.", love: "Autumn clarity. An honest talk resets things.", wealth: "Side venture promising. Start small.", health: "Balance energy; breathe before reacting." } },
      { en: { career: "October is your second peak. Negotiate now, sign by month's end.", love: "Deep romance. Candor builds trust.", wealth: "Returns on earlier moves appear. Bank them.", health: "Strong. Stretch after every workout." } },
      { en: { career: "November consolidates. Write the playbook for next year.", love: "Quiet loyalty. Be the steady one.", wealth: "Bonus season. Give generously, save first.", health: "Watch throat; ginger tea helps." } },
      { en: { career: "December wraps with honor. End the year on your terms.", love: "Festive warmth. Host with confidence.", wealth: "Holiday budget holds if you start early.", health: "Rich food, light mornings." } },
      { en: { career: "January 2028 starts fast. Channel it into one big goal.", love: "New Year energy. Plan the spring adventure.", wealth: "Reset the budget. Fresh sheets, fresh numbers.", health: "Cold air suits you — walk briskly daily." } },
    ],
  },
  snake: {
    animal: "Snake", animalZh: "蛇", ranking: 5,
    summary: { en: "The Snake's wisdom pairs well with the Goat's calm. A year of quiet mastery — research deeply, speak rarely, win steadily.", ru: "", ja: "", uk: "" },
    luckyColor: { en: "Emerald, Charcoal", ru: "", ja: "", uk: "" },
    luckyNumber: { en: "2, 9", ru: "", ja: "", uk: "" },
    compatible: { en: "Rooster, Ox, Monkey", ru: "", ja: "", uk: "" },
    avoid: { en: "Pig, Tiger", ru: "", ja: "", uk: "" },
    luckyMonths: { en: "May, September, December", ru: "", ja: "", uk: "" },
    taisui: { en: "", ru: "", ja: "", uk: "" },
    months: [
      { en: { career: "February favors quiet analysis. Map the year before moving.", love: "Subtle warmth. Quality time over grand gestures.", wealth: "Plan first. The Snake who budgets wins.", health: "Gentle rest after the old year's pace." } },
      { en: { career: "March whispers opportunity. A private channel opens.", love: "Intriguing connection. Let it develop slowly.", wealth: "Small, smart gains. Avoid flashy schemes.", health: "Good. Early spring air revives you." } },
      { en: { career: "April rewards precision. Your detail work gets noticed.", love: "A heart-to-heart clears old fog.", wealth: "A subscription audit saves more than expected.", health: "Watch eyes and screen time." } },
      { en: { career: "May is your strongest month. Present the research; the room listens.", love: "Deep attraction possible. Be genuine, not perfect.", wealth: "Invest in knowledge. Courses pay back.", health: "Excellent. A spring regimen suits you." } },
      { en: { career: "June strategic silence serves you. Observe before committing.", love: "Romance steadies. Consistency is your charm.", wealth: "Hold. The right moment comes in autumn.", health: "Balance heat with cooling foods." } },
      { en: { career: "July favors behind-scenes influence. Win without the spotlight.", love: "Quiet devotion deepens. Guard against coldness.", wealth: "Steady. Rebalance the portfolio calmly.", health: "Good. Water and shade in summer." } },
      { en: { career: "August is for renewal. Drop the project that drains you.", love: "An old misunderstanding finally resolves.", wealth: "Cut one dead subscription. The trickle becomes a stream.", health: "Rest the mind; meditate or read." } },
      { en: { career: "September strikes. Your patience pays — move decisively now.", love: "Autumn romance blooms for singles.", wealth: "A delayed opportunity matures. Act on data.", health: "Strong. Keep the rhythm of walks." } },
      { en: { career: "October consolidates influence. Mentor someone younger.", love: "Intimacy deepens. Share a secret and a plan.", wealth: "Returns arrive. Reinvest half.", health: "Watch digestion as weather cools." } },
      { en: { career: "November polishes your reputation. Accept the award, the thanks.", love: "Family warmth. Be present, not distant.", wealth: "Year-end surplus. Gift with taste.", health: "Warm drinks, warm rooms, warm words." } },
      { en: { career: "December closes in quiet triumph. Rest deliberately.", love: "Festive intimacy. One perfect evening beats ten parties.", wealth: "Budget respected. Reward yourself modestly.", health: "Sleep long; the year's work is done." } },
      { en: { career: "January 2028 opens with a clean slate. Choose one deep goal.", love: "Fresh clarity. Reset together.", wealth: "January prudence: save before spending.", health: "Slow mornings, herbal tea, early nights." } },
    ],
  },
  goat: {
    animal: "Goat", animalZh: "羊", ranking: 6,
    summary: { en: "Your Ben Ming Nian (本命年)! The Goat meets its own year — tradition says wear red and move gently. It is also your year to define yourself: creativity and self-care carry you through.", ru: "", ja: "", uk: "" },
    luckyColor: { en: "Red, Earth Yellow", ru: "", ja: "", uk: "" },
    luckyNumber: { en: "5, 10", ru: "", ja: "", uk: "" },
    compatible: { en: "Horse, Rabbit, Pig", ru: "", ja: "", uk: "" },
    avoid: { en: "Ox, Dog", ru: "", ja: "", uk: "" },
    luckyMonths: { en: "March, July, November", ru: "", ja: "", uk: "" },
    taisui: { en: "2027 is your Ben Ming Nian (zodiac year of birth). Tradition suggests wearing red accessories, keeping major changes gentle, and prioritizing rest and family warmth.", ru: "", ja: "", uk: "" },
    months: [
      { en: { career: "February opens your Ben Ming Nian. Set gentle, realistic goals.", love: "Softness wins. Partners appreciate your calm.", wealth: "Conservative start. Build the safety net.", health: "Rest well; the year rewards self-care." } },
      { en: { career: "March is a lucky month. Creative work shines — share it.", love: "Warmth blooms. Singles meet through art and music.", wealth: "A small bonus or gift arrives. Save it.", health: "Good. Gentle sports suit your nature." } },
      { en: { career: "April asks patience with colleagues. Your grace defuses tension.", love: "A caring gesture mends a small rift.", wealth: "Home spending is favorable. Budget it first.", health: "Watch digestion; eat warm, simple meals." } },
      { en: { career: "May brings a kind mentor. Learn without pride.", love: "Family warmth. Visit or call the elders.", wealth: "Steady. Avoid lending under pressure.", health: "Balanced. Walks in green places heal." } },
      { en: { career: "June favors collaborative work. Your team wins together.", love: "Romance glows at summer events.", wealth: "Group gains shared fairly. Save your share.", health: "Excellent. Swim if you can." } },
      { en: { career: "July is a peak month. Present your finished work with pride.", love: "Deep tenderness. A quiet trip together.", wealth: "Creative income appears. Invest in tools.", health: "Strong. Hydrate and rest in heat." } },
      { en: { career: "August slows. Use it to refine, not to launch.", love: "Listen more; a partner needs your ear.", wealth: "No big moves. Review savings quietly.", health: "Guard sleep; worry steals it." } },
      { en: { career: "September restarts gently. One new habit changes everything.", love: "Autumn sweetness. Small rituals deepen love.", wealth: "Side craft earns modestly. Keep records.", health: "Good. Seasonal fruits and warm tea." } },
      { en: { career: "October rewards craftsmanship. The careful work is recognized.", love: "Harmony at home. Host a small dinner.", wealth: "A delayed payment lands. Save half.", health: "Watch knees and back; stretch daily." } },
      { en: { career: "November is your luckiest month. Ask for what you deserve.", love: "Warmth and gratitude. Say thank you out loud.", wealth: "Year-end bonus likely. Gift thoughtfully.", health: "Strong. Layer up as cold arrives." } },
      { en: { career: "December closes your year gently. Rest is the achievement.", love: "Cozy celebrations. Home is the best stage.", wealth: "Holiday budget holds with planning.", health: "Sleep, soup, and soft lights." } },
      { en: { career: "January 2028 opens with fresh clarity. The hard year taught you grace.", love: "Renewed tenderness. Plan a spring day out.", wealth: "Fresh budget, fresh start. Save first.", health: "Gentle resets: walking, water, rest." } },
    ],
  },
  monkey: {
    animal: "Monkey", animalZh: "猴", ranking: 7,
    summary: { en: "The Monkey's wit meets the Goat's calm — cleverness works when it is patient. A good year for learning, networking, and finishing what you start.", ru: "", ja: "", uk: "" },
    luckyColor: { en: "Silver, Sky Blue", ru: "", ja: "", uk: "" },
    luckyNumber: { en: "4, 9", ru: "", ja: "", uk: "" },
    compatible: { en: "Rat, Dragon, Snake", ru: "", ja: "", uk: "" },
    avoid: { en: "Tiger, Pig", ru: "", ja: "", uk: "" },
    luckyMonths: { en: "April, August, December", ru: "", ja: "", uk: "" },
    taisui: { en: "", ru: "", ja: "", uk: "" },
    months: [
      { en: { career: "February favors fresh ideas. Pitch lightly, refine later.", love: "Playful start. Humor opens hearts.", wealth: "A small gain from an old skill.", health: "Energetic. Balance fun with rest." } },
      { en: { career: "March brings a clever solution to an old problem. Share credit.", love: "Witty banter becomes something more.", wealth: "Modest. Avoid quick-money schemes.", health: "Good. Guard against late-night screens." } },
      { en: { career: "April is a lucky month. Learn one new tool — it pays by summer.", love: "Charming energy. Singles shine at gatherings.", wealth: "Skill-based income appears. Set a fair price.", health: "Strong. Outdoor play refreshes." } },
      { en: { career: "May tests follow-through. Finish the half-done thing.", love: "A small promise kept rebuilds trust.", wealth: "Steady. Automate your savings.", health: "Watch wrists and hands; stretch them." } },
      { en: { career: "June networking pays. A casual chat opens a real door.", love: "Summer lightness. Travel if possible.", wealth: "A friend's tip is interesting — verify first.", health: "Excellent. Water games suit you." } },
      { en: { career: "July rewards versatility. Juggle fewer things, better.", love: "Romance playful. Don't tease what you treasure.", wealth: "Side project grows. Keep it simple.", health: "Good. Hydration beats caffeine now." } },
      { en: { career: "August is for study. The quiet month makes you dangerous (in a good way).", love: "A sincere talk clears the air.", wealth: "No big bets. Review and learn.", health: "Rest the busy mind; walk without phone." } },
      { en: { career: "September sparks innovation. Prototype before promising.", love: "Autumn clarity. Define the relationship kindly.", wealth: "Freelance demand rises. Raise your rate.", health: "Strong. Sleep is your secret weapon." } },
      { en: { career: "October brings recognition for the finished work. Accept graciously.", love: "Deep playfulness — love with laughter.", wealth: "Returns on earlier work arrive. Reinvest half.", health: "Watch posture; stand up hourly." } },
      { en: { career: "November consolidates. Teach someone the trick you learned.", love: "Family games and warmth. Be present.", wealth: "Year-end bonus possible. Gift smartly.", health: "Warm clothing as winds turn." } },
      { en: { career: "December is your luckiest month. Close deals before the 20th.", love: "Festive charm. One heartfelt gift matters.", wealth: "Holiday budget wins if you start early.", health: "Moderate sweets; dance it off." } },
      { en: { career: "January 2028 resets the board. Choose the game carefully.", love: "Fresh energy. Plan a shared adventure.", wealth: "Plan the year's money map now.", health: "Cold walks clear the clever head." } },
    ],
  },
  rooster: {
    animal: "Rooster", animalZh: "鸡", ranking: 8,
    summary: { en: "The Rooster's diligence matches the Goat year's steady rhythm. Detail work is rewarded in 2027 — organize, polish, and let results speak.", ru: "", ja: "", uk: "" },
    luckyColor: { en: "Goldenrod, White", ru: "", ja: "", uk: "" },
    luckyNumber: { en: "5, 8", ru: "", ja: "", uk: "" },
    compatible: { en: "Ox, Snake, Dragon", ru: "", ja: "", uk: "" },
    avoid: { en: "Rabbit, Dog", ru: "", ja: "", uk: "" },
    luckyMonths: { en: "May, September, December", ru: "", ja: "", uk: "" },
    taisui: { en: "", ru: "", ja: "", uk: "" },
    months: [
      { en: { career: "February suits planning. Order the year like a good desk.", love: "Honest warmth. Small routines bind you.", wealth: "Budget firmly. Precision is wealth.", health: "Steady. Morning light helps." } },
      { en: { career: "March rewards accuracy. Your report turns heads.", love: "A compliment returns — accept it.", wealth: "A savings goal reached early. Celebrate small.", health: "Watch the throat; tea and honey." } },
      { en: { career: "April brings extra tasks. Your orderliness makes them light.", love: "Patience with a partner's chaos.", wealth: "Steady. Avoid lending this month.", health: "Good. Walk at dawn when possible." } },
      { en: { career: "May is a lucky month. Present the polished proposal — it wins.", love: "Romance formalizes. A shared plan forms.", wealth: "A raise or bonus is plausible. Ask cleanly.", health: "Excellent. Keep the early rhythm." } },
      { en: { career: "June favors routines. Consistency impresses quietly.", love: "Summer steadiness. Plan one surprise.", wealth: "Home budget balance. Fix the small leaks.", health: "Watch digestion in heat." } },
      { en: { career: "July recognition arrives. Accept the praise without deflecting.", love: "Warmth at home. Cook together.", wealth: "A refund or rebate returns. Save it.", health: "Strong. Early exercise, cool evenings." } },
      { en: { career: "August asks flexibility. Plans shift; your poise is the asset.", love: "A gentle apology heals fast.", wealth: "Review subscriptions again. Trim one.", health: "Rest the eyes; screen breaks hourly." } },
      { en: { career: "September is your strongest month. Launch the finished thing.", love: "Autumn romance warms. Dress well.", wealth: "Side work flourishes. Invoice promptly.", health: "Good. Layer clothing early." } },
      { en: { career: "October consolidates. Document processes for next year.", love: "Loyalty deepens. Be the reliable one.", wealth: "Investments steady. Rebalance once.", health: "Watch posture and back." } },
      { en: { career: "November brings year-end honors. Thank the team out loud.", love: "Family traditions anchor you.", wealth: "Bonus season. Give and save in equal parts.", health: "Warm soup weather; rest more." } },
      { en: { career: "December is your lucky month. Finish everything by the 18th, then rest.", love: "Festive romance. One candlelit dinner.", wealth: "Holiday budget holds — you planned it.", health: "Sleep early; celebrate lightly." } },
      { en: { career: "January 2028 starts crisp. Write the year's checklist now.", love: "Fresh intentions together.", wealth: "New year, new ledger. Save first.", health: "Cold walks wake the Rooster well." } },
    ],
  },
  dragon: {
    animal: "Dragon", animalZh: "龙", ranking: 9,
    summary: { en: "The Dragon's Fire meets the Goat's gentle Earth — a year to soften the edges. Influence grows through listening in 2027, not through volume.", ru: "", ja: "", uk: "" },
    luckyColor: { en: "Deep Blue, Pearl White", ru: "", ja: "", uk: "" },
    luckyNumber: { en: "1, 6", ru: "", ja: "", uk: "" },
    compatible: { en: "Rat, Monkey, Rooster", ru: "", ja: "", uk: "" },
    avoid: { en: "Dog, Rabbit", ru: "", ja: "", uk: "" },
    luckyMonths: { en: "March, August, December", ru: "", ja: "", uk: "" },
    taisui: { en: "", ru: "", ja: "", uk: "" },
    months: [
      { en: { career: "February favors humility. Listen before leading.", love: "Tenderness over drama. Small gifts matter.", wealth: "Steady. The bold move can wait.", health: "Balance drive with rest." } },
      { en: { career: "March is a lucky month. Your vision plus patience wins allies.", love: "Romance deepens through shared dreams.", wealth: "A good investment window opens. Research first.", health: "Strong. Spring sports suit you." } },
      { en: { career: "April tests diplomacy. Choose words like tools, not weapons.", love: "A cooling-off day prevents a fire.", wealth: "Moderate. Avoid prestige spending.", health: "Watch blood pressure; walk often." } },
      { en: { career: "May rewards collaboration. Share the stage — the win doubles.", love: "Warmth returns. Celebrate a partner's success.", wealth: "Joint ventures promising. Paperwork first.", health: "Good. Guard against burnout bravado." } },
      { en: { career: "June momentum builds. Your quiet influence spreads.", love: "Summer romance for singles; steadiness for couples.", wealth: "Returns possible on earlier moves. Take partial profits.", health: "Excellent. Swim, run, recharge." } },
      { en: { career: "July brings a decision point. Choose depth over breadth.", love: "Deep honesty required. Say the hard thing kindly.", wealth: "Steady. Rebalance toward safety.", health: "Heat drains — drink water before thirst." } },
      { en: { career: "August is a lucky month for reflection. The pause becomes a plan.", love: "Gentle repair. A handwritten note works wonders.", wealth: "Cut one recurring cost. It compounds.", health: "Rest the mind; nature restores." } },
      { en: { career: "September accelerates. Launch with the allies you gathered.", love: "Autumn passion. Propose the shared future.", wealth: "Momentum pays. Save a fixed share.", health: "Strong. Stretch after workouts." } },
      { en: { career: "October consolidates leadership. Mentor someone promising.", love: "Intimacy deepens. Guard against pride in arguments.", wealth: "A windfall possible. Reinvest half.", health: "Watch sleep; the mind races." } },
      { en: { career: "November honors arrive. Accept with grace and share credit.", love: "Family pride and warmth. Show up fully.", wealth: "Year-end bonus likely. Gift with taste.", health: "Warm layers; throat care." } },
      { en: { career: "December is your lucky month. Close the year with a quiet win.", love: "Festive generosity melts old frost.", wealth: "Holiday budget planned in advance holds.", health: "Rest deliberately; the year was long." } },
      { en: { career: "January 2028 opens with new vision. Sketch the five-year plan.", love: "Fresh closeness. Set one shared goal.", wealth: "Plan first, spend later.", health: "Cold air, warm tea, early nights." } },
    ],
  },
  ox: {
    animal: "Ox", animalZh: "牛", ranking: 10,
    summary: { en: "The Ox clashes with the Goat year (冲太岁) — tradition advises extra patience and fewer sudden moves. Your diligence still wins: steady wins this race.", ru: "", ja: "", uk: "" },
    luckyColor: { en: "Earth Brown, Soft Yellow", ru: "", ja: "", uk: "" },
    luckyNumber: { en: "2, 5", ru: "", ja: "", uk: "" },
    compatible: { en: "Rat, Snake, Rooster", ru: "", ja: "", uk: "" },
    avoid: { en: "Goat, Horse", ru: "", ja: "", uk: "" },
    luckyMonths: { en: "April, September, January", ru: "", ja: "", uk: "" },
    taisui: { en: "2027 brings the 冲太岁 clash for the Ox. Tradition suggests wearing red, avoiding impulsive major decisions, and favoring routine and rest.", ru: "", ja: "", uk: "" },
    months: [
      { en: { career: "February opens cautiously. Routine is your shield.", love: "Patience needed. Kind words beat quick words.", wealth: "Conservative. Build reserves.", health: "Slow and steady; warm food helps." } },
      { en: { career: "March asks flexibility. The plan changes — adapt quietly.", love: "A misunderstanding clears with tea and time.", wealth: "Avoid lending. Protect the fund.", health: "Watch shoulders; stress sits there." } },
      { en: { career: "April is a lucky month. Solid work is finally noticed.", love: "Warmth returns. A shared meal rebuilds.", wealth: "A small bonus arrives. Save it whole.", health: "Good. Spring walks reset you." } },
      { en: { career: "May tests endurance. Keep the pace, skip the shortcuts.", love: "Steadiness is romantic. Be consistent.", wealth: "No speculation. The boring path pays.", health: "Guard sleep; it is your fuel." } },
      { en: { career: "June brings quiet progress. Document every win.", love: "Family support. Accept help gracefully.", wealth: "Steady growth. Review insurance.", health: "Excellent. Outdoor chores energize." } },
      { en: { career: "July slows slightly — perfect for skill-building.", love: "A gentle outing rekindles closeness.", wealth: "Side income small but real. Save it.", health: "Hydrate; summer heat taxes you." } },
      { en: { career: "August favors finishing old projects. Closure frees you.", love: "An honest conversation removes a splinter.", wealth: "Trim one subscription. It adds up.", health: "Rest the back; stretch mornings." } },
      { en: { career: "September is a lucky month. Present the finished work proudly.", love: "Autumn steadiness. Plan a short trip.", wealth: "A delayed payment arrives. Reinvest.", health: "Strong. Keep the routine." } },
      { en: { career: "October rewards patience with recognition. Accept it plainly.", love: "Deep loyalty. Words are few, meaning many.", wealth: "Invest in durable things, not trends.", health: "Watch joints as cold arrives." } },
      { en: { career: "November consolidates. The year's steady grind shows results.", love: "Gratitude at home. Say it simply.", wealth: "Year-end surplus. Save before gifting.", health: "Warm meals, warm rooms." } },
      { en: { career: "December closes quietly. Rest is the reward you earned.", love: "Cozy traditions. Be fully present.", wealth: "Holiday budget modest and honored.", health: "Sleep long; the clash year tired you." } },
      { en: { career: "January 2028 opens fresh — the clash year is behind you. Plan boldly.", love: "Renewed closeness. A spring plan forms.", wealth: "New budget, new discipline. Save first.", health: "Reset: early nights, warm breakfasts." } },
    ],
  },
  dog: {
    animal: "Dog", animalZh: "狗", ranking: 11,
    summary: { en: "The Dog meets the Goat year's 刑/破 pressure — a year to protect your peace. Loyalty is tested; truth and rest carry you through.", ru: "", ja: "", uk: "" },
    luckyColor: { en: "Navy, Warm Grey", ru: "", ja: "", uk: "" },
    luckyNumber: { en: "3, 7", ru: "", ja: "", uk: "" },
    compatible: { en: "Tiger, Rabbit, Horse", ru: "", ja: "", uk: "" },
    avoid: { en: "Dragon, Goat", ru: "", ja: "", uk: "" },
    luckyMonths: { en: "May, October, January", ru: "", ja: "", uk: "" },
    taisui: { en: "2027 brings 刑/破 pressure for the Dog. Tradition suggests avoiding lawsuits and conflicts, wearing red, and letting truth mature before speaking.", ru: "", ja: "", uk: "" },
    months: [
      { en: { career: "February starts tense. Document everything; speak less.", love: "Patience. Listen before reacting.", wealth: "Defensive. No big commitments.", health: "Guard the stomach; stress hits there." } },
      { en: { career: "March rewards discretion. Your quiet accuracy stands out.", love: "A soft apology heals an old wound.", wealth: "Steady. Fix leaks, literal and financial.", health: "Walks with a friend restore you." } },
      { en: { career: "April tests fairness. Stand firm but stay calm.", love: "Honesty builds trust. Be gentle with it.", wealth: "Avoid disputes over money. Split clearly.", health: "Good. Early runs suit you." } },
      { en: { career: "May is a lucky month. A fair-minded ally appears.", love: "Loyalty rewarded. Warmth returns.", wealth: "A small settlement or refund arrives.", health: "Strong. Outdoor time with the pack (family)." } },
      { en: { career: "June pressure eases. Finish the heavy task early.", love: "Summer steadiness. One surprise for your person.", wealth: "Steady. Review the emergency fund.", health: "Watch heat; hydrate more than usual." } },
      { en: { career: "July brings a choice about integrity. Choose truth.", love: "A hard conversation clears the air for good.", wealth: "No shortcuts. The honest path compounds.", health: "Rest the mind; nature heals." } },
      { en: { career: "August is for repair. Fix the process, then the relationship.", love: "Time together heals. Cook, walk, talk.", wealth: "Cut one luxury. Peace is cheaper.", health: "Sleep more; the year asks it." } },
      { en: { career: "September steadies. Your reliability is remembered.", love: "Autumn warmth. Small rituals rebuild.", wealth: "Side work offers come. Choose one.", health: "Good. Stretch before activity." } },
      { en: { career: "October is a lucky month. The truth you defended pays off.", love: "Deep trust. Guard it carefully.", wealth: "A delayed payment lands. Save half.", health: "Watch joints; layer up." } },
      { en: { career: "November consolidates. Write the year's lessons down.", love: "Family gratitude. Say it plainly.", wealth: "Year-end bonus possible. Give and save.", health: "Warm food, warm words." } },
      { en: { career: "December winds down. Rest before the year asks more.", love: "Cozy loyalty. Be the steady one.", wealth: "Holiday budget small and honored.", health: "Early nights; the pressure year ends." } },
      { en: { career: "January 2028 opens lighter. The weight lifts — plan with hope.", love: "Fresh honesty. Set one shared promise.", wealth: "Reset the budget with discipline.", health: "Cold walks, warm tea, clean sleep." } },
    ],
  },
  rat: {
    animal: "Rat", animalZh: "鼠", ranking: 12,
    summary: { en: "The Rat meets the Goat year's 害 (hidden harm) pressure. A year for quiet resourcefulness: avoid gossip, double-check contracts, and let small wins accumulate.", ru: "", ja: "", uk: "" },
    luckyColor: { en: "Silver, Ink Blue", ru: "", ja: "", uk: "" },
    luckyNumber: { en: "2, 6", ru: "", ja: "", uk: "" },
    compatible: { en: "Ox, Dragon, Monkey", ru: "", ja: "", uk: "" },
    avoid: { en: "Horse, Goat", ru: "", ja: "", uk: "" },
    luckyMonths: { en: "April, September, December", ru: "", ja: "", uk: "" },
    taisui: { en: "2027 brings 害 pressure for the Rat. Tradition suggests extra care with agreements and friendships — verify twice, sign once, and keep your circle true.", ru: "", ja: "", uk: "" },
    months: [
      { en: { career: "February starts carefully. Read every line before signing.", love: "Kind words needed. Listen twice, speak once.", wealth: "Audit subscriptions. Small leaks matter.", health: "Gentle starts; warm breakfasts." } },
      { en: { career: "March favors quiet competence. Let results argue for you.", love: "A misunderstanding dissolves with clarity.", wealth: "Steady. Avoid lending under pressure.", health: "Good. Morning walks sharpen you." } },
      { en: { career: "April is a lucky month. A well-placed word opens a door.", love: "Warmth returns. A shared plan forms.", wealth: "A small bonus arrives. Save it whole.", health: "Strong. Spring air energizes." } },
      { en: { career: "May tests your network. Choose allies carefully.", love: "Guard against gossip — in and out.", wealth: "No speculation. Cash is comfort.", health: "Watch sleep; worry lingers." } },
      { en: { career: "June brings a practical win. The careful path pays.", love: "Quiet devotion deepens.", wealth: "A side income stream starts. Keep records.", health: "Excellent. Water and shade." } },
      { en: { career: "July asks patience with a slow process. Do not rush it.", love: "A gentle surprise delights your person.", wealth: "Steady. Rebalance once, calmly.", health: "Rest the eyes; screen breaks help." } },
      { en: { career: "August favors research. Knowledge is this year's armor.", love: "An honest talk removes a small thorn.", wealth: "Cut one recurring cost. It compounds.", health: "Good. Evening walks calm the mind." } },
      { en: { career: "September is a lucky month. Present your finished research — it lands.", love: "Autumn warmth. Plan a short escape.", wealth: "A delayed payment arrives. Reinvest half.", health: "Strong. Layer clothing early." } },
      { en: { career: "October rewards precision. The detail everyone missed becomes your win.", love: "Loyalty tested and true.", wealth: "Returns possible. Take profits on schedule.", health: "Watch digestion as seasons turn." } },
      { en: { career: "November consolidates quietly. Document the year's lessons.", love: "Family warmth. Show up fully.", wealth: "Year-end surplus. Save before gifting.", health: "Warm soups, early nights." } },
      { en: { career: "December is a lucky month. Close loops and rest truly.", love: "Cozy intimacy. Candles and conversation.", wealth: "Holiday budget modest and held.", health: "Sleep long; the cautious year ends." } },
      { en: { career: "January 2028 opens with relief and clarity. Choose one bold but careful goal.", love: "Fresh beginnings. Set one shared promise.", wealth: "New ledger, old discipline. Save first.", health: "Cold walks and warm routines." } },
    ],
  },
};

// ── 语言覆盖层合并(ru/ja/uk 陆续补齐) ──
import { ruFortunes } from "./goat-2027-ru";
for (const [key, r] of Object.entries(ruFortunes)) {
  const f = goatFortunes[key];
  if (!f) continue;
  f.summary.ru = r.summary; f.luckyColor.ru = r.luckyColor; f.luckyNumber.ru = r.luckyNumber;
  f.compatible.ru = r.compatible; f.avoid.ru = r.avoid; f.luckyMonths.ru = r.luckyMonths; f.taisui.ru = r.taisui;
  r.months.forEach((m, i) => { if (f.months[i]) f.months[i].ru = m; });
}

// ── 日语覆盖层合并 ──
import { jaFortunes } from "./goat-2027-ja";
for (const [key, r] of Object.entries(jaFortunes)) {
  const f = goatFortunes[key];
  if (!f) continue;
  f.summary.ja = r.summary; f.luckyColor.ja = r.luckyColor; f.luckyNumber.ja = r.luckyNumber;
  f.compatible.ja = r.compatible; f.avoid.ja = r.avoid; f.luckyMonths.ja = r.luckyMonths; f.taisui.ja = r.taisui;
  r.months.forEach((m, i) => { if (f.months[i]) f.months[i].ja = m; });
}

// ── 乌克兰语覆盖层合并 ──
import { ukFortunes } from "./goat-2027-uk";
for (const [key, r] of Object.entries(ukFortunes)) {
  const f = goatFortunes[key];
  if (!f) continue;
  f.summary.uk = r.summary; f.luckyColor.uk = r.luckyColor; f.luckyNumber.uk = r.luckyNumber;
  f.compatible.uk = r.compatible; f.avoid.uk = r.avoid; f.luckyMonths.uk = r.luckyMonths; f.taisui.uk = r.taisui;
  r.months.forEach((m, i) => { if (f.months[i]) f.months[i].uk = m; });
}
