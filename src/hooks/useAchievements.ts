'use client';

import { useState, useCallback, useEffect } from 'react';
import { Achievement, Message, Session, Stats } from '@/lib/types';
import {
  AchievementDefinition,
  AchievementContext,
  achievementDefinitions,
  getInitialAchievements,
} from '@/data/achievements';
import { getSessions, getStats, STORAGE_KEYS } from '@/lib/storage';

// 存储键
const CORRECTION_CLICKS_KEY = 'talkmate_correction_clicks';
const CHALLENGES_COMPLETED_KEY = 'talkmate_challenges_completed';
const CONSECUTIVE_CORRECT_KEY = 'talkmate_consecutive_correct';

interface UseAchievementsReturn {
  achievements: Achievement[];
  checkAndUnlock: (currentMessages: Message[]) => Achievement[];
  recordCorrectionClick: () => void;
  recordChallengeCompleted: () => void;
  updateConsecutiveCorrect: (needsCorrection: boolean) => void;
}

// 安全读取 localStorage
function safeGetNumber(key: string): number {
  if (typeof window === 'undefined') return 0;
  const value = localStorage.getItem(key);
  return value ? parseInt(value, 10) : 0;
}

// 安全写入 localStorage
function safeSetNumber(key: string, value: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, value.toString());
}

// 获取已解锁的成就
function getUnlockedAchievements(): Map<string, string> {
  if (typeof window === 'undefined') return new Map();

  try {
    const stored = localStorage.getItem(STORAGE_KEYS.ACHIEVEMENTS);
    if (stored) {
      const list = JSON.parse(stored) as Array<{ id: string; unlockedAt: string }>;
      return new Map(list.map((item) => [item.id, item.unlockedAt]));
    }
  } catch (e) {
    console.error('Failed to load achievements:', e);
  }
  return new Map();
}

// 保存已解锁的成就
function saveUnlockedAchievements(unlocked: Map<string, string>): void {
  if (typeof window === 'undefined') return;

  const list = Array.from(unlocked.entries()).map(([id, unlockedAt]) => ({
    id,
    unlockedAt,
  }));
  localStorage.setItem(STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify(list));
}

export function useAchievements(): UseAchievementsReturn {
  const [achievements, setAchievements] = useState<Achievement[]>(getInitialAchievements());

  // 初始化：从 localStorage 加载解锁状态
  useEffect(() => {
    const unlocked = getUnlockedAchievements();
    setAchievements((prev) =>
      prev.map((a) => ({
        ...a,
        unlockedAt: unlocked.get(a.id),
      }))
    );
  }, []);

  // 检测并解锁新成就
  const checkAndUnlock = useCallback((currentMessages: Message[]): Achievement[] => {
    const sessions = getSessions();
    const stats = getStats();
    const correctionClicks = safeGetNumber(CORRECTION_CLICKS_KEY);
    const challengesCompleted = safeGetNumber(CHALLENGES_COMPLETED_KEY);
    const consecutiveCorrect = safeGetNumber(CONSECUTIVE_CORRECT_KEY);

    const context: AchievementContext = {
      currentMessages,
      sessions,
      stats,
      correctionClicks,
      challengesCompleted,
      consecutiveCorrect,
    };

    const unlocked = getUnlockedAchievements();
    const newlyUnlocked: Achievement[] = [];

    // 检查每个成就
    for (const def of achievementDefinitions) {
      if (unlocked.has(def.id)) continue; // 已解锁

      if (def.checkCondition(context)) {
        const unlockTime = new Date().toISOString();
        unlocked.set(def.id, unlockTime);

        newlyUnlocked.push({
          id: def.id,
          name: def.name,
          icon: def.icon,
          description: def.description,
          unlockedAt: unlockTime,
        });
      }
    }

    // 如果有新解锁，更新状态
    if (newlyUnlocked.length > 0) {
      saveUnlockedAchievements(unlocked);
      setAchievements((prev) =>
        prev.map((a) => ({
          ...a,
          unlockedAt: unlocked.get(a.id),
        }))
      );
    }

    return newlyUnlocked;
  }, []);

  // 记录点击纠正卡片
  const recordCorrectionClick = useCallback(() => {
    const current = safeGetNumber(CORRECTION_CLICKS_KEY);
    safeSetNumber(CORRECTION_CLICKS_KEY, current + 1);
  }, []);

  // 记录完成挑战
  const recordChallengeCompleted = useCallback(() => {
    const current = safeGetNumber(CHALLENGES_COMPLETED_KEY);
    safeSetNumber(CHALLENGES_COMPLETED_KEY, current + 1);
  }, []);

  // 更新连续正确轮数
  const updateConsecutiveCorrect = useCallback((needsCorrection: boolean) => {
    if (needsCorrection) {
      // 需要纠正，重置计数
      safeSetNumber(CONSECUTIVE_CORRECT_KEY, 0);
    } else {
      // 不需要纠正，增加计数
      const current = safeGetNumber(CONSECUTIVE_CORRECT_KEY);
      safeSetNumber(CONSECUTIVE_CORRECT_KEY, current + 1);
    }
  }, []);

  return {
    achievements,
    checkAndUnlock,
    recordCorrectionClick,
    recordChallengeCompleted,
    updateConsecutiveCorrect,
  };
}