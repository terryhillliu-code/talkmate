// ============ AI 响应相关 ============

// 错误标签类型
export type ErrorTag =
  | 'MISSING_SUBJECT'      // 缺主语
  | 'WORD_ORDER'           // 语序混乱
  | 'FRAGMENTED'           // 表达碎片化
  | 'VAGUE_EXPRESSION'     // 表达模糊
  | 'MISSING_OBJECT'       // 缺宾语
  | 'MISSING_REASON'       // 缺原因/理由
  | 'TENSE_CONFUSION';     // 时态/时间混乱

// AI 返回的结构化数据
export interface AIResponse {
  intent: string;                    // 孩子想表达的真实意思
  child_text_clean: string;          // 整理后的孩子原话
  model_sentence: string;            // 建议的标准表达
  coach_reply: string;               // 给孩子看的回复（最多2句）
  tts_text: string;                  // TTS 朗读文本
  focus: string;                     // 本轮训练重点
  error_tags: ErrorTag[];            // 错误标签数组
  quality_score: number;             // 1-5 表达质量评分
  needs_correction: boolean;         // 是否需要纠正
  next_step: 'continue' | 'repeat' | 'simplify';
}

// ============ 消息相关 ============

// 单条消息
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;                   // 用户原话 或 AI 的 coach_reply
  aiData?: AIResponse;               // AI 消息才有，用于纠正面板和统计
  timestamp: number;
}

// ============ 设置相关 ============

export type ThemeColor = 'blue' | 'green' | 'purple' | 'orange';

export interface Settings {
  nickname: string;
  theme: ThemeColor;
  darkMode: boolean;
  parentPassword: string;
  interests: string[];               // 预设兴趣标签
  interestsCustom: string;           // 自定义兴趣描述
}

// ============ 会话相关 ============

// 单次会话摘要
export interface SessionSummary {
  totalRounds: number;
  correctCount: number;              // 不需要纠正的轮数
  avgQualityScore: number;
  errorTags: ErrorTag[];             // 本次出现的所有错误类型
  focusAreas: string[];              // 本次训练的重点
}

// 完整会话记录
export interface Session {
  id: string;
  date: string;                      // ISO 日期字符串
  type: 'chat' | 'challenge';
  messages: Message[];
  summary: SessionSummary;
}

// ============ 成就相关 ============

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;               // 解锁时间，undefined 表示未解锁
}

// ============ 挑战相关 ============

export type ChallengeCategory = 'daily' | 'school' | 'social' | 'emotion';

export interface Challenge {
  id: string;
  title: string;
  scenario: string;                  // 场景描述
  category: ChallengeCategory;
  difficulty: 1 | 2 | 3;
  hint: string;                      // 提示
  exampleAnswer: string;             // 示例回答
}

// ============ 统计相关 ============

export interface Stats {
  totalSessions: number;
  totalDays: number;                 // 有练习的天数
  currentStreak: number;             // 连续练习天数
  longestStreak: number;
  lastPracticeDate: string;          // ISO 日期
}