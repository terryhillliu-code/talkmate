'use client';

import { useState, useEffect, useMemo } from 'react';
import { Settings, ThemeColor, Achievement, Session, ErrorTag } from '@/lib/types';
import { getSettings, saveSettings, getStats, getSessions, STORAGE_KEYS } from '@/lib/storage';
import { achievementDefinitions } from '@/data/achievements';

// 预设兴趣标签
const interestTags = [
  '游戏',
  '动漫',
  '运动',
  '科技',
  '动物',
  '音乐',
  '阅读',
  '手工',
];

// 主题色配置
const themeColors: { key: ThemeColor; label: string; bgClass: string }[] = [
  { key: 'blue', label: '蓝', bgClass: 'bg-indigo-500' },
  { key: 'green', label: '绿', bgClass: 'bg-emerald-500' },
  { key: 'purple', label: '紫', bgClass: 'bg-violet-500' },
  { key: 'orange', label: '橙', bgClass: 'bg-amber-500' },
];

// 默认设置
const defaultSettings: Settings = {
  nickname: '',
  theme: 'blue',
  darkMode: true,
  parentPassword: '1234',
  interests: [],
  interestsCustom: '',
};

// 错误类型正向表述映射
const errorTagLabels: Record<ErrorTag, string> = {
  MISSING_SUBJECT: '补全主语',
  WORD_ORDER: '理顺语序',
  FRAGMENTED: '完整表达',
  VAGUE_EXPRESSION: '清晰表达',
  MISSING_OBJECT: '补全宾语',
  MISSING_REASON: '说明原因',
  TENSE_CONFUSION: '时间表达',
};

// 获取日期显示文本
function formatDateDisplay(dateStr: string): string {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}/${day}`;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [showParentPanel, setShowParentPanel] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [isParentMode, setIsParentMode] = useState(false);
  const [stats, setStats] = useState({ totalSessions: 0, totalDays: 0, currentStreak: 0, longestStreak: 0 });
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  // 加载设置
  useEffect(() => {
    const saved = getSettings();
    if (saved) {
      setSettings(saved);
    }

    // 加载统计
    const savedStats = getStats();
    setStats({
      totalSessions: savedStats.totalSessions,
      totalDays: savedStats.totalDays,
      currentStreak: savedStats.currentStreak || 0,
      longestStreak: savedStats.longestStreak || 0,
    });

    // 加载 sessions
    const savedSessions = getSessions();
    setSessions(savedSessions);

    // 加载成就
    loadAchievements();
  }, []);

  // 加载成就状态
  const loadAchievements = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ACHIEVEMENTS);
      if (stored) {
        const unlockedList = JSON.parse(stored) as Array<{ id: string; unlockedAt: string }>;
        const unlockedMap = new Map(unlockedList.map((a) => [a.id, a.unlockedAt]));

        const allAchievements = achievementDefinitions.map((def) => ({
          id: def.id,
          name: def.name,
          icon: def.icon,
          description: def.description,
          unlockedAt: unlockedMap.get(def.id),
        }));

        setAchievements(allAchievements);
      } else {
        // 初始化成就列表
        setAchievements(
          achievementDefinitions.map((def) => ({
            id: def.id,
            name: def.name,
            icon: def.icon,
            description: def.description,
            unlockedAt: undefined,
          }))
        );
      }
    } catch (e) {
      console.error('Failed to load achievements:', e);
    }
  };

  // 已解锁的成就
  const unlockedAchievements = achievements.filter((a) => a.unlockedAt);
  const lockedAchievements = achievements.filter((a) => !a.unlockedAt);

  // 计算练习统计
  const practiceStats = useMemo(() => {
    const completedChallenges = sessions.filter(s => s.type === 'challenge').length;

    // 统计错误类型出现次数
    const errorCounts: Record<ErrorTag, number> = {
      MISSING_SUBJECT: 0,
      WORD_ORDER: 0,
      FRAGMENTED: 0,
      VAGUE_EXPRESSION: 0,
      MISSING_OBJECT: 0,
      MISSING_REASON: 0,
      TENSE_CONFUSION: 0,
    };

    sessions.forEach(session => {
      session.summary.errorTags.forEach(tag => {
        errorCounts[tag]++;
      });
    });

    return {
      completedChallenges,
      errorCounts,
    };
  }, [sessions]);

  // 最近7次 session 的质量分（用于趋势图）
  const recentSessions = useMemo(() => {
    return sessions.slice(0, 7).reverse();
  }, [sessions]);

  // 生成周报文案
  const weeklyReport = useMemo(() => {
    if (sessions.length === 0) {
      return '还没有练习记录，开始聊天吧！';
    }

    // 本周练习数据
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const weekSessions = sessions.filter(s => new Date(s.date) >= oneWeekAgo);

    if (weekSessions.length === 0) {
      return '本周还没有练习，继续加油！';
    }

    const practiceDays = new Set(weekSessions.map(s => s.date.split('T')[0])).size;
    const totalRounds = weekSessions.reduce((sum, s) => sum + s.summary.totalRounds, 0);

    // 统计本周错误类型
    const weekErrorCounts: Record<ErrorTag, number> = {
      MISSING_SUBJECT: 0,
      WORD_ORDER: 0,
      FRAGMENTED: 0,
      VAGUE_EXPRESSION: 0,
      MISSING_OBJECT: 0,
      MISSING_REASON: 0,
      TENSE_CONFUSION: 0,
    };
    weekSessions.forEach(session => {
      session.summary.errorTags.forEach(tag => {
        weekErrorCounts[tag]++;
      });
    });

    // 找出最需要练习的技能
    const topError = Object.entries(weekErrorCounts)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])[0];

    const improvingSkill = topError ? errorTagLabels[topError[0] as ErrorTag] : null;

    return `本周练习了 ${practiceDays} 天，聊了 ${totalRounds} 轮对话。${improvingSkill ? `正在提升的技能是${improvingSkill}。` : ''}继续加油！`;
  }, [sessions]);

  // 保存设置
  const updateSettings = (updates: Partial<Settings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  // 验证密码
  const handlePasswordSubmit = () => {
    if (passwordInput === settings.parentPassword) {
      setIsParentMode(true);
      setShowParentPanel(false);
      setPasswordInput('');
      setPasswordError(false);
    } else {
      setPasswordError(true);
    }
  };

  // 切换兴趣标签
  const toggleInterest = (tag: string) => {
    const newInterests = settings.interests.includes(tag)
      ? settings.interests.filter((i) => i !== tag)
      : [...settings.interests, tag];
    updateSettings({ interests: newInterests });
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-gradient-to-b from-purple-50 to-fuchsia-50 text-slate-800">
      {/* 顶部导航 */}
      <header className="flex-none h-14 flex items-center px-4 bg-white/80 backdrop-blur border-b border-purple-100">
        <h1 className="text-lg font-semibold text-purple-900">⚙️ 设置</h1>
        {isParentMode && (
          <button
            onClick={() => setIsParentMode(false)}
            className="ml-auto text-sm text-purple-600 hover:text-purple-700"
          >
            退出家长模式
          </button>
        )}
      </header>

      {/* 主内容区 */}
      <main className="flex-1 overflow-y-auto p-4 space-y-6">
        {!isParentMode ? (
          <>
            {/* 区域一：孩子可见设置 */}
            <section className="space-y-4">
              <h2 className="text-sm text-slate-500 font-medium">个人设置</h2>

              {/* 昵称设置 */}
              <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-sm">
                <label className="block text-sm text-slate-600 mb-2">昵称</label>
                <input
                  type="text"
                  value={settings.nickname}
                  onChange={(e) => updateSettings({ nickname: e.target.value })}
                  placeholder="输入你的昵称"
                  className="w-full bg-purple-50 border border-purple-200 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-purple-400 transition-all"
                />
              </div>

              {/* 主题色 */}
              <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-sm">
                <label className="block text-sm text-slate-600 mb-3">主题色</label>
                <div className="flex gap-3">
                  {themeColors.map((color) => (
                    <button
                      key={color.key}
                      onClick={() => updateSettings({ theme: color.key })}
                      className={`w-12 h-12 rounded-full ${color.bgClass} transition-all ${
                        settings.theme === color.key
                          ? 'ring-2 ring-purple-400 ring-offset-2 ring-offset-white shadow-lg'
                          : 'opacity-60 hover:opacity-100'
                      }`}
                      title={color.label}
                    />
                  ))}
                </div>
              </div>

              {/* 深色模式切换 */}
              <button
                onClick={() => updateSettings({ darkMode: !settings.darkMode })}
                className="w-full bg-white rounded-2xl p-4 flex items-center justify-between hover:bg-purple-50 transition-all border border-purple-100 shadow-sm"
              >
                <div className="text-left">
                  <p className="text-slate-700">深色模式</p>
                  <p className="text-xs text-slate-400">
                    {settings.darkMode ? '当前已开启' : '当前已关闭'}
                  </p>
                </div>
                <div
                  className={`w-12 h-6 rounded-full relative transition-colors ${
                    settings.darkMode ? 'bg-purple-500' : 'bg-slate-200'
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow ${
                      settings.darkMode ? 'right-1' : 'left-1'
                    }`}
                  />
                </div>
              </button>
            </section>

            {/* 区域二：家长入口 */}
            <section className="space-y-4">
              <h2 className="text-sm text-slate-500 font-medium">家长专区</h2>
              <button
                onClick={() => setShowParentPanel(true)}
                className="w-full bg-purple-50 rounded-2xl p-4 text-left hover:bg-purple-100 transition-all border border-purple-200 shadow-sm"
              >
                <span className="text-lg">🔐</span>
                <span className="ml-2 text-purple-700">家长入口</span>
              </button>
            </section>
          </>
        ) : (
          /* 家长面板 - 明亮主题 */
          <section className="space-y-4">
            <h2 className="text-sm text-slate-500 font-medium">成长报告</h2>

            {/* 练习统计卡片 */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-xl p-3 text-center border border-purple-100 shadow-sm">
                <p className="text-2xl font-bold text-purple-600">{stats.totalDays}</p>
                <p className="text-xs text-slate-500">总练习天数</p>
              </div>
              <div className="bg-white rounded-xl p-3 text-center border border-purple-100 shadow-sm">
                <p className="text-2xl font-bold text-emerald-500">{stats.currentStreak}</p>
                <p className="text-xs text-slate-500">当前连胜</p>
              </div>
              <div className="bg-white rounded-xl p-3 text-center border border-purple-100 shadow-sm">
                <p className="text-2xl font-bold text-amber-500">{stats.longestStreak}</p>
                <p className="text-xs text-slate-500">最长连胜</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-xl p-3 text-center border border-purple-100 shadow-sm">
                <p className="text-2xl font-bold text-slate-800">{stats.totalSessions}</p>
                <p className="text-xs text-slate-500">总对话轮数</p>
              </div>
              <div className="bg-white rounded-xl p-3 text-center border border-purple-100 shadow-sm">
                <p className="text-2xl font-bold text-slate-800">{practiceStats.completedChallenges}</p>
                <p className="text-xs text-slate-500">完成挑战数</p>
              </div>
            </div>

            {/* 表达质量趋势 */}
            <div className="bg-white rounded-xl p-4 border border-purple-100 shadow-sm">
              <label className="block text-sm text-slate-600 mb-3">表达质量趋势</label>
              {recentSessions.length > 0 ? (
                <div className="flex items-end justify-between gap-2 h-32">
                  {recentSessions.map((session, index) => {
                    const score = session.summary.avgQualityScore;
                    const heightPercent = (score / 5) * 100;
                    const barColor = score >= 4 ? 'bg-emerald-500' : score >= 3 ? 'bg-amber-500' : 'bg-orange-500';
                    return (
                      <div key={session.id || index} className="flex flex-col items-center flex-1">
                        <div className="flex-1 w-full flex items-end">
                          <div
                            className={`w-full ${barColor} rounded-t transition-all`}
                            style={{ height: `${heightPercent}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-400 mt-1">{formatDateDisplay(session.date)}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-slate-400 text-sm text-center py-6">暂无练习数据</p>
              )}
            </div>

            {/* 常见问题类型 */}
            <div className="bg-white rounded-xl p-4 border border-purple-100 shadow-sm">
              <label className="block text-sm text-slate-600 mb-3">练习重点</label>
              {Object.values(practiceStats.errorCounts).some(v => v > 0) ? (
                <div className="space-y-3">
                  {Object.entries(practiceStats.errorCounts)
                    .filter(([, count]) => count > 0)
                    .sort((a, b) => b[1] - a[1])
                    .map(([tag, count]) => {
                      const maxCount = Math.max(...Object.values(practiceStats.errorCounts));
                      const percent = (count / maxCount) * 100;
                      return (
                        <div key={tag}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-slate-700">正在练习：{errorTagLabels[tag as ErrorTag]}</span>
                            <span className="text-slate-400">{count}次</span>
                          </div>
                          <div className="h-2 bg-purple-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-purple-500 rounded-full transition-all"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <p className="text-slate-400 text-sm text-center py-4">表现出色，继续保持！</p>
              )}
            </div>

            {/* 最近对话记录 */}
            <div className="bg-white rounded-xl p-4 border border-purple-100 shadow-sm">
              <label className="block text-sm text-slate-600 mb-3">最近对话</label>
              {sessions.length > 0 ? (
                <div className="space-y-2">
                  {sessions.slice(0, 5).map((session) => (
                    <div key={session.id} className="bg-purple-50 rounded-lg border border-purple-100">
                      <button
                        onClick={() => setExpandedSessionId(expandedSessionId === session.id ? null : session.id)}
                        className="w-full p-3 flex justify-between items-center text-left"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-slate-600">
                            {new Date(session.date).toLocaleDateString('zh-CN')}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-purple-100 text-purple-600">
                            {session.type === 'challenge' ? '挑战' : '聊天'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400">{session.summary.totalRounds}轮</span>
                          <span className="text-sm font-medium text-purple-600">
                            {session.summary.avgQualityScore.toFixed(1)}分
                          </span>
                          <span className="text-slate-400 text-xs">{expandedSessionId === session.id ? '▼' : '▶'}</span>
                        </div>
                      </button>
                      {expandedSessionId === session.id && (
                        <div className="px-3 pb-3 space-y-2 border-t border-purple-100 pt-2">
                          {session.messages.filter(m => m.role === 'user').slice(0, 3).map((msg, idx) => {
                            const aiMsg = session.messages.find(
                              m => m.role === 'assistant' && m.timestamp > msg.timestamp
                            );
                            return (
                              <div key={msg.id} className="text-sm">
                                <div className="text-slate-700">💬 {msg.content}</div>
                                {aiMsg?.aiData?.model_sentence && (
                                  <div className="text-slate-400 text-xs mt-1 pl-4">
                                    💡 {aiMsg.aiData.model_sentence}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 text-sm text-center py-4">暂无对话记录</p>
              )}
            </div>

            {/* 周报 */}
            <div className="bg-white rounded-xl p-4 border border-purple-100 shadow-sm">
              <label className="block text-sm text-slate-600 mb-2">本周小结</label>
              <p className="text-slate-700 text-sm leading-relaxed">{weeklyReport}</p>
            </div>

            {/* 兴趣配置 */}
            <div className="bg-white rounded-xl p-4 border border-purple-100 shadow-sm">
              <label className="block text-sm text-slate-600 mb-3">孩子的兴趣爱好</label>
              <div className="flex flex-wrap gap-2">
                {interestTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => toggleInterest(tag)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                      settings.interests.includes(tag)
                        ? 'bg-purple-500 text-white'
                        : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {/* 自定义兴趣 */}
              <input
                type="text"
                value={settings.interestsCustom}
                onChange={(e) => updateSettings({ interestsCustom: e.target.value })}
                placeholder="其他兴趣爱好（选填）"
                className="w-full mt-3 bg-purple-50 border border-purple-200 rounded-lg px-3 py-2 text-slate-800 placeholder-slate-400 text-sm focus:outline-none focus:border-purple-400"
              />
            </div>

            {/* 成就徽章 */}
            <div className="bg-white rounded-xl p-4 border border-purple-100 shadow-sm">
              <label className="block text-sm text-slate-600 mb-3">
                成就徽章 ({unlockedAchievements.length}/{achievements.length})
              </label>

              {/* 已解锁的成就 */}
              {unlockedAchievements.length > 0 && (
                <div className="grid grid-cols-4 gap-3 mb-3">
                  {unlockedAchievements.map((achievement) => (
                    <div
                      key={achievement.id}
                      className="flex flex-col items-center p-2 bg-purple-100 rounded-lg border border-purple-200"
                      title={achievement.description}
                    >
                      <span className="text-2xl mb-1">{achievement.icon}</span>
                      <span className="text-xs text-slate-700 text-center">{achievement.name}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* 未解锁的成就 */}
              {lockedAchievements.length > 0 && (
                <div className="grid grid-cols-4 gap-3">
                  {lockedAchievements.map((achievement) => (
                    <div
                      key={achievement.id}
                      className="flex flex-col items-center p-2 bg-slate-100 rounded-lg border border-slate-200 opacity-50"
                      title={achievement.description}
                    >
                      <span className="text-2xl mb-1 grayscale">{achievement.icon}</span>
                      <span className="text-xs text-slate-400 text-center">{achievement.name}</span>
                    </div>
                  ))}
                </div>
              )}

              {achievements.length === 0 && (
                <p className="text-slate-400 text-sm text-center py-4">暂无成就数据</p>
              )}
            </div>

            {/* 返回按钮 */}
            <button
              onClick={() => setIsParentMode(false)}
              className="w-full py-3 bg-purple-100 rounded-xl text-purple-700 hover:bg-purple-200 transition-colors"
            >
              返回
            </button>
          </section>
        )}
      </main>

      {/* 密码输入模态框 */}
      {showParentPanel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-purple-900/30 p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl border border-purple-100 p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">请输入家长密码</h3>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                setPasswordError(false);
              }}
              onKeyDown={(e) => e.key === 'Enter' && handlePasswordSubmit()}
              placeholder="输入密码"
              className={`w-full bg-purple-50 border rounded-lg px-3 py-2 text-slate-800 placeholder-slate-400 focus:outline-none ${
                passwordError ? 'border-red-400' : 'border-purple-200 focus:border-purple-400'
              }`}
              autoFocus
            />
            {passwordError && (
              <p className="text-red-500 text-sm mt-2">密码错误，请重试</p>
            )}
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => {
                  setShowParentPanel(false);
                  setPasswordInput('');
                  setPasswordError(false);
                }}
                className="flex-1 py-2 bg-purple-100 rounded-lg text-purple-700 hover:bg-purple-200"
              >
                取消
              </button>
              <button
                onClick={handlePasswordSubmit}
                className="flex-1 py-2 bg-purple-500 rounded-lg text-white hover:bg-purple-600"
              >
                确认
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}