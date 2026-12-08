/**
 * 練習場景（前後端共用）。
 * AI 的人設提示詞放在伺服器端的 src/lib/tutor.ts，不會送到瀏覽器。
 */
export type Scenario = {
  id: string;
  zh: string; // 中文名稱
  en: string; // 英文名稱
  emoji: string;
  description: string; // 卡片上的說明
  role: string; // Mia 在這個場景扮演的角色
  color: string; // 主題色
  opening: string; // 進入場景時 Mia 說的第一句
  openingZh: string;
};

export const SCENARIOS = [
  {
    id: "ordering",
    zh: "點餐",
    en: "Ordering Food",
    emoji: "☕",
    description: "在咖啡廳點飲料、客製化餐點、結帳",
    role: "咖啡店店員",
    color: "#E8973A",
    opening: "Hi there, welcome to Sunny Café! What can I get for you today?",
    openingZh: "嗨，歡迎光臨 Sunny Café！今天想點些什麼呢？",
  },
  {
    id: "interview",
    zh: "面試",
    en: "Job Interview",
    emoji: "💼",
    description: "自我介紹、回答面試官的問題、談經歷",
    role: "面試官",
    color: "#4F6BD8",
    opening:
      "Good morning, and thanks for coming in today. Could you start by telling me a little about yourself?",
    openingZh: "早安，謝謝你今天過來。可以先簡單介紹一下你自己嗎？",
  },
  {
    id: "airport",
    zh: "機場",
    en: "At the Airport",
    emoji: "✈️",
    description: "報到劃位、托運行李、通關、問登機門",
    role: "航空公司櫃台人員",
    color: "#2A9DB5",
    opening: "Hello! May I see your passport, please? Where are you flying to today?",
    openingZh: "您好！可以看一下您的護照嗎？今天要飛往哪裡呢？",
  },
  {
    id: "meeting",
    zh: "會議",
    en: "Business Meeting",
    emoji: "📊",
    description: "報告進度、提出意見、討論決策",
    role: "主持會議的同事",
    color: "#6B5BD2",
    opening:
      "Okay everyone, let's get started. Could you give us a quick update on your part of the project?",
    openingZh: "好，大家我們開始吧。可以先簡單更新一下你負責的專案進度嗎？",
  },
  {
    id: "smalltalk",
    zh: "閒聊",
    en: "Small Talk",
    emoji: "💬",
    description: "天氣、週末、興趣，輕鬆開啟話題",
    role: "友善的新鄰居",
    color: "#3FAE7A",
    opening: "Hey! Lovely weather today, isn't it? Have you been up to anything fun lately?",
    openingZh: "嘿！今天天氣真好，對吧？最近有做什麼好玩的事嗎？",
  },
  {
    id: "workplace",
    zh: "職場",
    en: "At Work",
    emoji: "🏢",
    description: "和主管、同事溝通工作、請求協助",
    role: "你的主管",
    color: "#5D7489",
    opening: "Morning! Got a minute? I wanted to check in on how things are going with your work.",
    openingZh: "早！有空嗎？想關心一下你最近工作狀況如何。",
  },
  {
    id: "friends",
    zh: "朋友",
    en: "Hanging Out",
    emoji: "🎉",
    description: "和好朋友聊近況、約出去玩",
    role: "你的好朋友",
    color: "#E2577B",
    opening: "Hey! It's been ages! What have you been up to? Tell me everything!",
    openingZh: "嘿！好久不見！你最近在忙什麼？全部告訴我！",
  },
  {
    id: "dating",
    zh: "戀人",
    en: "Sweet Talk",
    emoji: "💕",
    description: "和另一半分享心情、約會、表達關心",
    role: "你的另一半",
    color: "#D9508F",
    opening: "Hey you! I've been looking forward to seeing you all day. How was your day?",
    openingZh: "嘿～我一整天都很期待見到你。你今天過得怎麼樣？",
  },
] as const satisfies readonly Scenario[];

export type ScenarioId = (typeof SCENARIOS)[number]["id"];

export function getScenario(id: unknown): (typeof SCENARIOS)[number] | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
