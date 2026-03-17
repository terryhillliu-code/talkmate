'use client';

import { useEffect, useState } from 'react';
import { Achievement } from '@/lib/types';

interface AchievementToastProps {
  achievement: Achievement;
  onClose: () => void;
}

export function AchievementToast({ achievement, onClose }: AchievementToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // 入场动画
    requestAnimationFrame(() => {
      setIsVisible(true);
    });

    // 3 秒后自动消失
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300); // 等待动画完成
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-[100] transition-all duration-300 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
      }`}
    >
      <div className="bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-xl px-5 py-3 shadow-lg border border-purple-400/30 flex items-center gap-3 min-w-[280px]">
        <span className="text-3xl">{achievement.icon}</span>
        <div>
          <p className="text-white font-medium">{achievement.name}</p>
          <p className="text-purple-100 text-sm">{achievement.description}</p>
        </div>
      </div>
    </div>
  );
}

// 成就队列管理器
interface AchievementToastManagerProps {
  queue: Achievement[];
  onClear: () => void;
}

export function AchievementToastManager({ queue, onClear }: AchievementToastManagerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // 当队列变化时重置索引
  useEffect(() => {
    setCurrentIndex(0);
  }, [queue.length]);

  if (queue.length === 0 || currentIndex >= queue.length) {
    return null;
  }

  const currentAchievement = queue[currentIndex];

  return (
    <AchievementToast
      achievement={currentAchievement}
      onClose={() => {
        setCurrentIndex((prev) => prev + 1);
        if (currentIndex >= queue.length - 1) {
          onClear();
        }
      }}
    />
  );
}