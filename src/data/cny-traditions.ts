// 春节习俗日历 — 腊月廿三(2027-01-30)→ 正月十五(2027-02-20),22 天
import type { Lang } from "@/data/goat-2027";
type L4 = Record<Lang, string>;

export interface CnyDay { date: string; lunar: string; title: L4; desc: L4 }

export const cnyDays: CnyDay[] = [
  { date: "2027-01-30", lunar: "腊月廿三",
    title: { en: "Kitchen God Day", ru: "", ja: "", uk: "" },
    desc: { en: "The Kitchen God (灶神) flies to heaven to report on the household. Families offer sweet sticky candy so his report is sweet — and his lips stay sealed. The candy is often shared with children afterward.", ru: "", ja: "", uk: "" } },
  { date: "2027-01-31", lunar: "腊月廿四",
    title: { en: "House Cleaning Day", ru: "", ja: "", uk: "" },
    desc: { en: "The great sweep (扫尘): every corner of the home is cleaned to brush away last year's bad luck. Windows shine, old dust goes out, and good fortune gets room to enter.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-01", lunar: "腊月廿五",
    title: { en: "Tofu Day", ru: "", ja: "", uk: "" },
    desc: { en: "Families grind soybeans and press fresh tofu (磨豆腐). The white tofu symbolizes purity and fortune; the Jade Emperor himself is said to enjoy a simple bean dish on his inspection day.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-02", lunar: "腊月廿六",
    title: { en: "Meat Day", ru: "", ja: "", uk: "" },
    desc: { en: "Traditionally the day to buy and braise the year's meat (割年肉) — red-braised pork, chicken, and fish. A full pot of meat means a full, abundant year ahead.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-03", lunar: "腊月廿七",
    title: { en: "Washing & Spring Market", ru: "", ja: "", uk: "" },
    desc: { en: "Clothes are washed (洗福禄 — washing in fortune), and families visit the Spring Festival market for couplets, lanterns, and new outfits. The streets smell of roasted seeds and tangerines.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-04", lunar: "腊月廿八",
    title: { en: "Dough Rising", ru: "", ja: "", uk: "" },
    desc: { en: "Steamed buns and cakes rise all day (发面 — the word for rising dough also means getting rich). Red dates dot the tops: sweetness and prosperity baked in.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-05", lunar: "除夕",
    title: { en: "New Year's Eve", ru: "", ja: "", uk: "" },
    desc: { en: "The reunion dinner (年夜饭) gathers the whole family — fish for surplus, dumplings shaped like silver ingots. Red envelopes (红包) are given, and many stay up past midnight to welcome the year (守岁).", ru: "", ja: "", uk: "" } },
  { date: "2027-02-06", lunar: "正月初一",
    title: { en: "New Year's Day", ru: "", ja: "", uk: "" },
    desc: { en: "The Year of the Goat begins! Firecrackers open the morning, children wear new clothes, and elders are greeted with blessings. Many families start the day with a vegetarian breakfast for a pure year.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-07", lunar: "正月初二",
    title: { en: "Visiting the In-Laws", ru: "", ja: "", uk: "" },
    desc: { en: "Married daughters return to their parents' home (回娘家) with gifts in pairs — an even number for balance and harmony. It is one of the warmest days of the festival.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-08", lunar: "正月初三",
    title: { en: "Red Dog Day", ru: "", ja: "", uk: "" },
    desc: { en: "Tradition calls this the Red Dog Day (赤狗日) — a day of rest. Visiting is avoided to prevent quarrels; sleep in, read, and let the festival catch its breath.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-09", lunar: "正月初四",
    title: { en: "Welcoming the Kitchen God", ru: "", ja: "", uk: "" },
    desc: { en: "The Kitchen God returns from heaven (接灶). Offerings and incense welcome him home — and families prepare for the big guest of tomorrow: the God of Wealth.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-10", lunar: "正月初五",
    title: { en: "Welcoming Wealth", ru: "", ja: "", uk: "" },
    desc: { en: "Po Wu (破五): firecrackers crack again as households welcome the God of Wealth (迎财神). Dumplings are pinched shut — sealing fortune in. Shops reopen, and the year's business begins.", ru: "", ja: "", uk: "" } },

  { date: "2027-02-11", lunar: "正月初六",
    title: { en: "Sending Off Poverty", ru: "", ja: "", uk: "" },
    desc: { en: "The Spirit of Poverty is escorted out (送穷) — old rags are swept to the door and burned. Markets reopen fully, and spring plowing is symbolically blessed.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-12", lunar: "正月初七",
    title: { en: "Human Day", ru: "", ja: "", uk: "" },
    desc: { en: "Ren Ri (人日) — the birthday of humankind. Families eat the Seven-Treasure Soup (七宝羹) of seven vegetables, and noodle strands wish everyone long life.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-13", lunar: "正月初八",
    title: { en: "Grain Day", ru: "", ja: "", uk: "" },
    desc: { en: "The birthday of grains (谷日). Farmers read the sky for the year's harvest, and city families release fish back into rivers as a gesture of kindness.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-14", lunar: "正月初九",
    title: { en: "Jade Emperor's Birthday", ru: "", ja: "", uk: "" },
    desc: { en: "The Jade Emperor, ruler of heaven, celebrates his birthday (天公生). Incense burns at dawn, and offerings of sugarcane — sweet and upright — honor him.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-15", lunar: "正月初十",
    title: { en: "Stone Day", ru: "", ja: "", uk: "" },
    desc: { en: "The birthday of stone (石头生日): millstones and mortars rest today. In cold regions, families light small fires to warm the stones that will grind the year's grain.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-16", lunar: "正月十一",
    title: { en: "Son-in-Law Day", ru: "", ja: "", uk: "" },
    desc: { en: "Fathers-in-law feast their sons-in-law (子婿日) — a thank-you for the second-day visit. It is a day of toasts, leftovers made grand, and family banter.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-17", lunar: "正月十二",
    title: { en: "Building the Lantern Sheds", ru: "", ja: "", uk: "" },
    desc: { en: "Villages raise the bamboo frames for the Lantern Festival (搭灯棚). Children begin carrying toy lanterns through the streets at dusk.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-18", lunar: "正月十三",
    title: { en: "Trial Lanterns", ru: "", ja: "", uk: "" },
    desc: { en: "The first lamps are lit to test their glow (点灶灯). Kitchens put a small oil lamp under the stove — light for the Kitchen God's path.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-19", lunar: "正月十四",
    title: { en: "Lantern Eve", ru: "", ja: "", uk: "" },
    desc: { en: "The eve of the Lantern Festival (试灯). Lanterns are hung, riddles are written on paper slips, and the sweet dumpling dough is prepared for tomorrow.", ru: "", ja: "", uk: "" } },
  { date: "2027-02-20", lunar: "正月十五",
    title: { en: "Lantern Festival", ru: "", ja: "", uk: "" },
    desc: { en: "Yuanxiao Jie (元宵节) closes the New Year: rivers of lanterns, tangyuan (sweet rice balls) for family togetherness, and riddle-guessing under the first full moon of the year.", ru: "", ja: "", uk: "" } },
];

// ── 俄语覆盖层合并 ──
import { ruDays } from "./cny-traditions-ru";
ruDays.forEach((d, i) => { if (cnyDays[i]) { cnyDays[i].title.ru = d.title; cnyDays[i].desc.ru = d.desc; } });

// ── 日语覆盖层合并 ──
import { jaDays } from "./cny-traditions-ja";
jaDays.forEach((d, i) => { if (cnyDays[i]) { cnyDays[i].title.ja = d.title; cnyDays[i].desc.ja = d.desc; } });

// ── 乌克兰语覆盖层合并 ──
import { ukDays } from "./cny-traditions-uk";
ukDays.forEach((d, i) => { if (cnyDays[i]) { cnyDays[i].title.uk = d.title; cnyDays[i].desc.uk = d.desc; } });
