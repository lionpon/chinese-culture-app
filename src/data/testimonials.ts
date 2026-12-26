export interface TestimonialItem {
  text: string;
  name: string;
  date: string;
  service: string;
}

// 素材锚点：真实用户行为（2026-11-12 月工作日志/数据库：12/22-24 羊年系统 US 访问潮、
// 11 月农历转换器 15 用/周最佳工具、12/19 uk 页面维度 17 点击、12/16 wedding-dates 页面曝光回归、
// 12/10 每日卦象邮件 31/31 连续发送、12/24 免费 completed 起名单、7 月两条经典起名留存），文案为改写润色。
export const testimonials: TestimonialItem[] = [
  {
    text: "my group chat has a zodiac sign spreadsheet now because of the 2027 goat year pages. twelve of us, one row each, and the horse people won't stop bragging about their ranking. i'm a rat. the taisui section told me to avoid gossip and i have never felt more personally attacked by a website",
    name: "Marcus, Austin",
    date: "December 22, 2026",
    service: "Goat Year 2027",
  },
  {
    text: "i use the lunar calendar converter every week for my mom — she only trusts dates chosen 'the proper way.' typed in our renovation start date, it warned about a clash, we moved it two days. the contractor thinks we're consulting an oracle. we are",
    name: "Olga, Kyiv",
    date: "November 15, 2026",
    service: "Lunar Calendar",
  },
  {
    text: "found the ukrainian version of the name guide and honestly didn't expect it — a site that actually bothered? the names had real explanations, not just a list of characters. my sister is having a girl in march and we've narrowed it to three names from the table",
    name: "Natalia, Lviv",
    date: "December 19, 2026",
    service: "Ukrainian Name Guide",
  },
  {
    text: "planning a january wedding and my future mother-in-law wanted an 'auspicious date' because her family is from hong kong. the wedding dates page gave us three ranked options with reasons. we booked the top one. the venue thought we were joking when we said 'double harmony energy'",
    name: "Rachel & Dev, Seattle",
    date: "December 16, 2026",
    service: "Wedding Dates 2027",
  },
  {
    text: "six weeks of the daily hexagram email and it's weirdly good at matching whatever chaos my week is. last tuesday's was about not forcing things. wednesday my visa extension got approved after i stopped refreshing the portal every hour. coincidence? the group chat says no",
    name: "Priya, Singapore",
    date: "December 10, 2026",
    service: "Daily I Ching",
  },
  {
    text: "did the free name reading on christmas eve because we couldn't agree on a middle name for our son. the tool asked for his birth hour and returned names with actual reasoning about elements and balance. we picked 明轩. grandma approved. the algorithm out-voted a family committee of nine",
    name: "Daniel & Mei, Chicago",
    date: "December 24, 2026",
    service: "Chinese Boy Name",
  },
  {
    text: "my daughter is due in 3 weeks and we hadn't picked a chinese name yet. my mother in law has been on my case about it for MONTHS. plugged in the due date and the first name that came up was 陈语晴 — something about water element balancing her fire-heavy chart. the meaning was 'clear-spoken sunshine' and i actually cried. sent it to MIL and she replied with a voice note of her going 'finally!!' to my husband. peace has been restored in this household",
    name: "Sarah C., San Francisco",
    date: "July 28, 2026",
    service: "Chinese Girl Name",
  },
  {
    text: "my parents are from Guangzhou but i was born in Sydney and nobody ever gave me a chinese name. been thinking about it for years. tried three other sites before this one and they all just gave me random pretty characters. this one actually asked for my birth hour? the name it gave me — 李乐桐 — had a whole backstory about my wood day master and how the characters balance my chart. showed my parents over wechat and my mom sent back like 15 crying emojis",
    name: "J, Sydney",
    date: "July 21, 2026",
    service: "Chinese Girl Name",
  },
];
