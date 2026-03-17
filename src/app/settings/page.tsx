'use client';

import { useState, useEffect } from 'react';
import { Settings, ThemeColor, Achievement } from '@/lib/types';
import { getSettings, saveSettings, getStats, STORAGE_KEYS } from '@/lib/storage';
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

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [showParentPanel, setShowParentPanel] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [isParentMode, setIsParentMode] = useState(false);
  const [stats, setStats] = useState({ totalSessions: 0, totalDays: 0 });
  const [achievements, setAchievements] = useState<Achievement[]>([]);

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
    });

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
    <div className="flex flex-col h-dvh overflow-hidden bg-slate-900 text-slate-100">
      {/* 顶部导航 */}
      <header className="flex-none h-14 flex items-center px-4 bg-slate-900/80 backdrop-blur border-b border-slate-800">
        <h1 className="text-lg font-semibold">⚙️ 设置</h1>
        {isParentMode && (
          <button
            onClick={() => setIsParentMode(false)}
            className="ml-auto text-sm text-indigo-400 hover:text-indigo-300"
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
              <h2 className="text-sm text-slate-400 font-medium">个人设置</h2>

              {/* 昵称设置 */}
              <div className="bg-slate-800 rounded-xl p-4">
                <label className="block text-sm text-slate-300 mb-2">昵称</label>
                <input
                  type="text"
                  value={settings.nickname}
                  onChange={(e) => updateSettings({ nickname: e.target.value })}
                  placeholder="输入你的昵称"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* 主题色 */}
              <div className="bg-slate-800 rounded-xl p-4">
                <label className="block text-sm text-slate-300 mb-3">主题色</label>
                <div className="flex gap-3">
                  {themeColors.map((color) => (
                    <button
                      key={color.key}
                      onClick={() => updateSettings({ theme: color.key })}
                      className={`w-12 h-12 rounded-full ${color.bgClass} transition-all ${
                        settings.theme === color.key
                          ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800'
                          : ''
                      }`}
                      title={color.label}
                    />
                  ))}
                </div>
              </div>

              {/* 深色模式切换 */}
              <button
                onClick={() => updateSettings({ darkMode: !settings.darkMode })}
                className="w-full bg-slate-800 rounded-xl p-4 flex items-center justify-between hover:bg-slate-750 transition-colors border border-slate-700"
              >
                <div className="text-left">
                  <p className="text-slate-300">深色模式</p>
                  <p className="text-xs text-slate-500">
                    {settings.darkMode ? '当前已开启' : '当前已关闭'}
                  </p>
                </div>
                <div
                  className={`w-12 h-6 rounded-full relative transition-colors ${
                    settings.darkMode ? 'bg-indigo-600' : 'bg-slate-600'
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
                      settings.darkMode ? 'right-1' : 'left-1'
                    }`}
                  />
                </div>
              </button>
            </section>

            {/* 区域二：家长入口 */}
            <section className="space-y-4">
              <h2 className="text-sm text-slate-400 font-medium">家长专区</h2>
              <button
                onClick={() => setShowParentPanel(true)}
                className="w-full bg-slate-800 rounded-xl p-4 text-left hover:bg-slate-750 transition-colors border border-slate-700"
              >
                <span className="text-lg">🔐</span>
                <span className="ml-2">家长入口</span>
              </button>
            </section>
          </>
        ) : (
          /* 家长面板 */
          <section className="space-y-6">
            <h2 className="text-sm text-slate-400 font-medium">家长管理面板</h2>

            {/* 兴趣配置 */}
            <div className="bg-slate-800 rounded-xl p-4">
              <label className="block text-sm text-slate-300 mb-3">孩子的兴趣爱好</label>
              <div className="flex flex-wrap gap-2">
                {interestTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => toggleInterest(tag)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                      settings.interests.includes(tag)
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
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
                className="w-full mt-3 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* 练习统计 */}
            <div className="bg-slate-800 rounded-xl p-4">
              <label className="block text-sm text-slate-300 mb-3">练习统计</label>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-indigo-400">{stats.totalSessions}</p>
                  <p className="text-xs text-slate-500">总对话轮数</p>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-emerald-400">{stats.totalDays}</p>
                  <p className="text-xs text-slate-500">练习天数</p>
                </div>
              </div>
            </div>

            {/* 成就徽章 */}
            <div className="bg-slate-800 rounded-xl p-4">
              <label className="block text-sm text-slate-300 mb-3">
                成就徽章 ({unlockedAchievements.length}/{achievements.length})
              </label>

              {/* 已解锁的成就 */}
              {unlockedAchievements.length > 0 && (
                <div className="grid grid-cols-4 gap-3 mb-3">
                  {unlockedAchievements.map((achievement) => (
                    <div
                      key={achievement.id}
                      className="flex flex-col items-center p-2 bg-indigo-900/30 rounded-lg border border-indigo-500/30"
                      title={achievement.description}
                    >
                      <span className="text-2xl mb-1">{achievement.icon}</span>
                      <span className="text-xs text-slate-300 text-center">{achievement.name}</span>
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
                      className="flex flex-col items-center p-2 bg-slate-900/50 rounded-lg border border-slate-700 opacity-50"
                      title={achievement.description}
                    >
                      <span className="text-2xl mb-1 grayscale">{achievement.icon}</span>
                      <span className="text-xs text-slate-500 text-center">{achievement.name}</span>
                    </div>
                  ))}
                </div>
              )}

              {achievements.length === 0 && (
                <p className="text-slate-500 text-sm text-center py-4">暂无成就数据</p>
              )}
            </div>

            {/* 返回按钮 */}
            <button
              onClick={() => setIsParentMode(false)}
              className="w-full py-3 bg-slate-700 rounded-xl text-slate-300 hover:bg-slate-600 transition-colors"
            >
              返回
            </button>
          </section>
        )}
      </main>

      {/* 密码输入模态框 */}
      {showParentPanel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm bg-slate-800 rounded-2xl border border-slate-700 p-6">
            <h3 className="text-lg font-semibold mb-4">请输入家长密码</h3>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                setPasswordError(false);
              }}
              onKeyDown={(e) => e.key === 'Enter' && handlePasswordSubmit()}
              placeholder="输入密码"
              className={`w-full bg-slate-900 border rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none ${
                passwordError ? 'border-red-500' : 'border-slate-700 focus:border-indigo-500'
              }`}
              autoFocus
            />
            {passwordError && (
              <p className="text-red-400 text-sm mt-2">密码错误，请重试</p>
            )}
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => {
                  setShowParentPanel(false);
                  setPasswordInput('');
                  setPasswordError(false);
                }}
                className="flex-1 py-2 bg-slate-700 rounded-lg text-slate-300 hover:bg-slate-600"
              >
                取消
              </button>
              <button
                onClick={handlePasswordSubmit}
                className="flex-1 py-2 bg-indigo-600 rounded-lg text-white hover:bg-indigo-500"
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