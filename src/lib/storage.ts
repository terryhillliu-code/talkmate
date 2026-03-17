import { Settings, Session, Stats } from './types';

// 存储 key 常量
export const STORAGE_KEYS = {
  SETTINGS: 'talkmate_settings',
  SESSIONS: 'talkmate_sessions',
  STATS: 'talkmate_stats',
  ACHIEVEMENTS: 'talkmate_achievements',
  CHALLENGES: 'talkmate_challenges',
} as const;

// 检查是否在浏览器环境
function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

// 安全读取
function get<T>(key: string, fallback: T): T {
  if (!isBrowser()) {
    return fallback;
  }

  try {
    const item = localStorage.getItem(key);
    if (item === null) {
      return fallback;
    }
    return JSON.parse(item) as T;
  } catch (error) {
    console.error(`Failed to read storage key "${key}":`, error);
    return fallback;
  }
}

// 安全写入
function set(key: string, value: unknown): boolean {
  if (!isBrowser()) {
    return false;
  }

  try {
    const serialized = JSON.stringify(value);
    localStorage.setItem(key, serialized);
    return true;
  } catch (error) {
    // 检查是否是容量溢出
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      console.warn('Storage quota exceeded, cleaning up old sessions...');
      cleanUpOldSessions();

      // 重试写入
      try {
        const serialized = JSON.stringify(value);
        localStorage.setItem(key, serialized);
        return true;
      } catch (retryError) {
        console.error(`Failed to write storage key "${key}" after cleanup:`, retryError);
        return false;
      }
    }

    console.error(`Failed to write storage key "${key}":`, error);
    return false;
  }
}

// 移除
function remove(key: string): void {
  if (!isBrowser()) {
    return;
  }

  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Failed to remove storage key "${key}":`, error);
  }
}

// 清理旧会话 - LRU 淘汰策略
function cleanUpOldSessions(): void {
  if (!isBrowser()) {
    return;
  }

  try {
    const sessions = get<Session[]>(STORAGE_KEYS.SESSIONS, []);

    if (sessions.length <= 20) {
      return; // 不需要清理
    }

    // 按日期排序（新到旧）
    sessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // 保留最近 5 条完整数据，其余瘦身
    const cleanedSessions = sessions.map((session, index) => {
      if (index < 5) {
        // 最近 5 条保留完整
        return session;
      }

      // 较老的会话瘦身：删除 aiData 等大对象
      return {
        id: session.id,
        date: session.date,
        type: session.type,
        messages: session.messages.map((msg) => ({
          id: msg.id,
          role: msg.role,
          content: msg.content,
          timestamp: msg.timestamp,
        })),
        summary: session.summary,
      } as Session;
    });

    // 只保留最近 20 条
    const trimmedSessions = cleanedSessions.slice(0, 20);

    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(trimmedSessions));
    console.log(`Cleaned up sessions: ${sessions.length} -> ${trimmedSessions.length}`);
  } catch (error) {
    console.error('Failed to clean up sessions:', error);
  }
}

// ============ 便捷方法 ============

// Settings
export function getSettings(): Settings | null {
  return get<Settings | null>(STORAGE_KEYS.SETTINGS, null);
}

export function saveSettings(settings: Settings): boolean {
  return set(STORAGE_KEYS.SETTINGS, settings);
}

// Sessions
export function getSessions(): Session[] {
  return get<Session[]>(STORAGE_KEYS.SESSIONS, []);
}

export function saveSession(session: Session): boolean {
  const sessions = getSessions();
  // 检查是否已存在，存在则更新
  const existingIndex = sessions.findIndex((s) => s.id === session.id);
  if (existingIndex >= 0) {
    sessions[existingIndex] = session;
  } else {
    sessions.unshift(session); // 新会话放前面
  }
  return set(STORAGE_KEYS.SESSIONS, sessions);
}

// Stats
export function getStats(): Stats {
  return get<Stats>(STORAGE_KEYS.STATS, {
    totalSessions: 0,
    totalDays: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastPracticeDate: '',
  });
}

export function saveStats(stats: Stats): boolean {
  return set(STORAGE_KEYS.STATS, stats);
}

// 导出存储对象
export const safeStorage = {
  get,
  set,
  remove,
  cleanUpOldSessions,
};