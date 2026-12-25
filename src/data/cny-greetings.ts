// 春节祝福语 — 模板(汉字 + 拼音 + 英文释义),按关系分类
export interface CnyGreeting { zh: string; pinyin: string; en: string }
export const cnyGreetings: Record<string, { label: string; items: CnyGreeting[] }> = {
  friend: {
    label: "Friend",
    items: [
      { zh: "新春快乐，万事如意", pinyin: "Xīn chūn kuài lè, wàn shì rú yì", en: "Happy New Year — may everything go as you wish." },
      { zh: "羊年大吉，喜气洋洋", pinyin: "Yáng nián dà jí, xǐ qì yáng yáng", en: "Great fortune in the Goat year, brimming with joy." },
      { zh: "祝你前程似锦，心想事成", pinyin: "Zhù nǐ qián chéng sì jǐn, xīn xiǎng shì chéng", en: "May your future be bright as brocade and your wishes come true." },
      { zh: "笑口常开，好运常来", pinyin: "Xiào kǒu cháng kāi, hǎo yùn cháng lái", en: "Keep smiling — good luck keeps coming." },
      { zh: "岁岁平安，年年有余", pinyin: "Suì suì píng ān, nián nián yǒu yú", en: "Peace every year, abundance every year." },
    ],
  },
  family: {
    label: "Family & Elders",
    items: [
      { zh: "身体健康，长命百岁", pinyin: "Shēn tǐ jiàn kāng, cháng mìng bǎi suì", en: "Good health and a long life of a hundred years." },
      { zh: "阖家欢乐，幸福安康", pinyin: "Hé jiā huān lè, xìng fú ān kāng", en: "Joy for the whole family, happiness and well-being." },
      { zh: "福如东海，寿比南山", pinyin: "Fú rú dōng hǎi, shòu bǐ nán shān", en: "Fortune vast as the eastern sea, life lasting as the southern mountain." },
      { zh: "家和万事兴", pinyin: "Jiā hé wàn shì xīng", en: "A harmonious family prospers in all things." },
      { zh: "吉祥如意，岁岁平安", pinyin: "Jí xiáng rú yì, suì suì píng ān", en: "Auspiciousness as you wish, peace year after year." },
    ],
  },
  colleague: {
    label: "Colleague & Business",
    items: [
      { zh: "生意兴隆，财源广进", pinyin: "Shēng yì xīng lóng, cái yuán guǎng jìn", en: "Thriving business and wealth flowing in from everywhere." },
      { zh: "步步高升，大展宏图", pinyin: "Bù bù gāo shēng, dà zhǎn hóng tú", en: "Rise step by step and realize your grand plans." },
      { zh: "马到成功，羊年再创辉煌", pinyin: "Mǎ dào chéng gōng, yáng nián zài chuàng huī huáng", en: "Instant success — and new brilliance in the Goat year." },
      { zh: "工作顺利，合作愉快", pinyin: "Gōng zuò shùn lì, hé zuò yú kuài", en: "Smooth work and pleasant cooperation." },
      { zh: "恭喜发财，红包拿来", pinyin: "Gōng xǐ fā cái, hóng bāo ná lái", en: "Wishing you wealth — now hand over the red envelope! (said in fun)" },
    ],
  },
  partner: {
    label: "Partner & Sweetheart",
    items: [
      { zh: "执子之手，与子偕老", pinyin: "Zhí zǐ zhī shǒu, yǔ zǐ xié lǎo", en: "Holding your hand, growing old together (from the Book of Songs)." },
      { zh: "有你的每一天都是新年", pinyin: "Yǒu nǐ de měi yī tiān dōu shì xīn nián", en: "Every day with you feels like New Year." },
      { zh: "愿我们岁岁常相见", pinyin: "Yuàn wǒ men suì suì cháng xiāng jiàn", en: "May we meet in every season of every year." },
      { zh: "春风十里不如你", pinyin: "Chūn fēng shí lǐ bù rú nǐ", en: "Ten miles of spring breeze cannot compare to you." },
      { zh: "三阳开泰，情意绵绵", pinyin: "Sān yáng kāi tài, qíng yì mián mián", en: "Three goats usher in spring fortune — and endless affection." },
    ],
  },
};
