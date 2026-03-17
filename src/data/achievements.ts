import { Achievement, Message, Session, Stats } from '@/lib/types';

// 成就检测上下文
export interface AchievementContext {
  currentMessages: Message[];      // 当前对话消息
  sessions: Session[];             // 所有会话
  stats: Stats;                    // 统计数据
  correctionClicks: number;        // 点击纠正卡片次数
  challengesCompleted: number;     // 完成的挑战数
  consecutiveCorrect: number;      // 连续不需要纠正的轮数
}

// 成就定义（带检测函数）
export interface AchievementDefinition extends Achievement {
  checkCondition: (ctx: AchievementContext) => boolean;
}

// 预设成就列表
export const achievementDefinitions: AchievementDefinition[] = [
  {
    id: 'first_message',
    name: '破冰者',
    icon: '🎯',
    description: '第一次发送消息',
    checkCondition: (ctx) => {
      const totalMessages = ctx.sessions.reduce(
        (sum, s) => sum + s.messages.filter((m) => m.role === 'user').length,
        ctx.currentMessages.filter((m) => m.role === 'user').length
      );
      return totalMessages >= 1;
    },
  },
  {
    id: 'chatterbox',
    name: '话痨模式',
    icon: '🔥',
    description: '单次对话超过 10 轮',
    checkCondition: (ctx) => {
      const userMessages = ctx.currentMessages.filter((m) => m.role === 'user').length;
      return userMessages >= 10;
    },
  },
  {
    id: 'chat_master',
    name: '聊天达人',
    icon: '💬',
    description: '累计发送 50 条消息',
    checkCondition: (ctx) => {
      const totalMessages = ctx.sessions.reduce(
        (sum, s) => sum + s.messages.filter((m) => m.role === 'user').length,
        ctx.currentMessages.filter((m) => m.role === 'user').length
      );
      return totalMessages >= 50;
    },
  },
  {
    id: 'streak_3',
    name: '三天打卡',
    icon: '📅',
    description: '连续 3 天使用',
    checkCondition: (ctx) => ctx.stats.currentStreak >= 3,
  },
  {
    id: 'streak_7',
    name: '七天勇士',
    icon: '📅',
    description: '连续 7 天使用',
    checkCondition: (ctx) => ctx.stats.currentStreak >= 7,
  },
  {
    id: 'challenge_starter',
    name: '挑战新手',
    icon: '🎯',
    description: '完成第一个情景挑战',
    checkCondition: (ctx) => ctx.challengesCompleted >= 1,
  },
  {
    id: 'curious_baby',
    name: '好奇宝宝',
    icon: '💡',
    description: '点击 5 次"看看怎么说更酷"',
    checkCondition: (ctx) => ctx.correctionClicks >= 5,
  },
  {
    id: 'improvement',
    name: '表达进步',
    icon: '🏆',
    description: '连续 5 句不需要纠正',
    checkCondition: (ctx) => ctx.consecutiveCorrect >= 5,
  },
];

// 获取成就初始状态（未解锁）
export function getInitialAchievements(): Achievement[] {
  return achievementDefinitions.map((def) => ({
    id: def.id,
    name: def.name,
    icon: def.icon,
    description: def.description,
    unlockedAt: undefined,
  }));
}