// 中台功能 manifest — voicebox 模式(移植 promisteck):渠道无关统一收口
// 每个能力:文字/语音双驱动,纯文本输出(无 Markdown),音箱/WhatsApp/App 共用
import { runBotAction } from "@/lib/chat/actions";

export interface Capability {
  id: string;
  label: string;
  args?: string[]; // 参数名
  sample: string; // 示例触发语
}

export const CAPABILITIES: Capability[] = [
  { id: "daily_hexagram", label: "每日一卦", args: [], sample: "今天一卦" },
  { id: "divination", label: "易经占卜", args: ["question"], sample: "帮我算一卦" },
  { id: "zodiac_fortune", label: "生肖运势", args: ["animal"], sample: "horse 2027 运势" },
  { id: "zodiac_from_birthdate", label: "生日查生肖", args: ["date"], sample: "1990-05-20 属什么" },
  { id: "auspicious_date", label: "吉日查询", args: ["date", "event"], sample: "2027-06-15 适合结婚吗" },
  { id: "greeting", label: "春节祝福", args: ["relationship"], sample: "给朋友的新年祝福" },
  { id: "festival_info", label: "节日习俗", args: [], sample: "春节习俗" },
  { id: "site_help", label: "站内导航", args: [], sample: "起名在哪" },
  { id: "naming_hook", label: "起名入口", args: [], sample: "给我起个中文名" },
];

export async function executeCapability(id: string, args: Record<string, string>, lang: "zh" | "ru" | "ja" | "en" = "en"): Promise<string | null> {
  switch (id) {
    case "daily_hexagram": return await runBotAction({ kind: "daily_hexagram" }, lang);
    case "divination": return await runBotAction({ kind: "divination", question: args.question }, lang);
    case "zodiac_fortune": return await runBotAction({ kind: "zodiac_fortune", animal: args.animal }, lang);
    case "zodiac_from_birthdate": return await runBotAction({ kind: "zodiac_from_birthdate", date: args.date }, lang);
    case "auspicious_date": return await runBotAction({ kind: "auspicious_date", date: args.date, event: args.event }, lang);
    case "greeting": return await runBotAction({ kind: "greeting", relationship: args.relationship }, lang);
    case "festival_info": return await runBotAction({ kind: "festival_info" }, lang);
    case "site_help": return await runBotAction({ kind: "site_help" }, lang);
    case "naming_hook": return await runBotAction({ kind: "naming_hook" }, lang);
    default: return null;
  }
}
