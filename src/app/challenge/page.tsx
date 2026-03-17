'use client';

import { useState, useRef } from 'react';
import { challenges, getChallengesByCategory } from '@/data/challenges';
import { Challenge, AIResponse } from '@/lib/types';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useAchievements } from '@/hooks/useAchievements';

// 分类配置
const categories = [
  { key: 'all', label: '全部' },
  { key: 'daily', label: '日常' },
  { key: 'school', label: '学校' },
  { key: 'social', label: '社交' },
  { key: 'emotion', label: '情绪' },
] as const;

// 类别装饰 emoji
const categoryEmojis: Record<string, string> = {
  daily: '☀️',
  school: '🏫',
  social: '👋',
  emotion: '💭',
};

// 难度星星
const difficultyStars = (level: 1 | 2 | 3) => '⭐'.repeat(level);

export default function ChallengePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<AIResponse | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // TTS 朗读功能
  const { isSupported: ttsSupported, isSpeaking, speak, stop } = useTextToSpeech();

  // 成就系统
  const { recordChallengeCompleted } = useAchievements();

  // 语音输入功能
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { isSupported: speechSupported, isListening, transcript, startListening, stopListening } =
    useSpeechRecognition({
      onResult: (text) => {
        setUserAnswer(text);
        textareaRef.current?.focus();
      },
    });

  // 播放/停止场景朗读
  const handlePlayScenario = () => {
    if (!selectedChallenge) return;
    if (isSpeaking) {
      stop();
    } else {
      speak(selectedChallenge.scenario);
    }
  };

  // 筛选后的挑战列表
  const filteredChallenges =
    selectedCategory === 'all'
      ? challenges
      : getChallengesByCategory(selectedCategory as Challenge['category']);

  // 打开挑战详情
  const openChallenge = (challenge: Challenge) => {
    setSelectedChallenge(challenge);
    setUserAnswer('');
    setAiFeedback(null);
    setShowHint(false);
    setShowAnswer(false);
  };

  // 关闭挑战详情
  const closeChallenge = () => {
    setSelectedChallenge(null);
  };

  // 提交回答
  const handleSubmit = async () => {
    if (!userAnswer.trim() || !selectedChallenge || isSubmitting) return;

    setIsSubmitting(true);

    try {
      // 构建挑战场景的 system prompt
      const challengePrompt = `
你是一个语言教练，正在给孩子做表达挑战练习。

挑战场景：${selectedChallenge.scenario}

评估孩子的回答：
1. 是否把话说清楚了？有没有缺主语、语序混乱等问题？
2. 内容是否完整？有没有遗漏重要信息？
3. 表达是否自然流畅？

返回 JSON 格式：
{
  "intent": "孩子想表达的意思",
  "child_text_clean": "整理后的孩子原话",
  "model_sentence": "更好的表达方式",
  "coach_reply": "给孩子的反馈（指出做得好的地方和可以改进的地方，最多2句）",
  "tts_text": "反馈的朗读文本",
  "focus": "这次表达的训练重点",
  "error_tags": ["错误标签"],
  "quality_score": 1到5,
  "needs_correction": true或false,
  "next_step": "continue"
}
`;

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user' as const, content: userAnswer }],
          settings: { interestsCustom: challengePrompt },
        }),
      });

      const data: AIResponse = await response.json();
      setAiFeedback(data);
      setShowAnswer(true);

      // 记录挑战完成
      recordChallengeCompleted();
    } catch (error) {
      console.error('提交失败:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-gradient-to-b from-purple-50 to-fuchsia-50 text-slate-800">
      {/* 顶部区域 */}
      <header className="flex-none">
        <div className="h-14 flex items-center px-4 bg-white/80 backdrop-blur border-b border-purple-100">
          <h1 className="text-lg font-semibold text-purple-900">✨ 友谊任务</h1>
        </div>

        {/* 分类筛选 - 彩色胶囊样式 */}
        <div className="px-4 py-3 border-b border-purple-100 overflow-x-auto bg-white/50">
          <div className="flex gap-2">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setSelectedCategory(cat.key)}
                className={`flex-shrink-0 px-5 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === cat.key
                    ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/25'
                    : 'bg-white text-slate-600 hover:bg-purple-100 border border-purple-100'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* 挑战列表 - 游戏化卡片 */}
      <main className="flex-1 overflow-y-auto p-4 space-y-5">
        {filteredChallenges.map((challenge) => (
          <button
            key={challenge.id}
            onClick={() => openChallenge(challenge)}
            className="w-full text-left bg-white rounded-[24px] p-5 border border-purple-50 shadow-sm hover:shadow-md hover:shadow-purple-100 transition-all relative overflow-hidden group"
          >
            {/* 装饰性背景 emoji */}
            <span className="absolute right-4 bottom-2 text-6xl opacity-10 group-hover:opacity-15 transition-opacity">
              {categoryEmojis[challenge.category] || '💬'}
            </span>

            <div className="flex items-start justify-between gap-3 relative z-10">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-yellow-100 text-yellow-700 rounded-full px-2 py-0.5 text-sm">{difficultyStars(challenge.difficulty)}</span>
                  <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-bold">
                    {categories.find((c) => c.key === challenge.category)?.label || challenge.category}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">{challenge.title}</h3>
                <p className="text-sm text-slate-500 truncate">
                  {challenge.scenario.slice(0, 40)}...
                </p>
              </div>
              <span className="text-slate-400 text-xl group-hover:text-purple-500 transition-colors">›</span>
            </div>
          </button>
        ))}
      </main>

      {/* 挑战详情模态框 */}
      {selectedChallenge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-purple-900/30 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white/95 backdrop-blur-xl rounded-[24px] border border-purple-100">
            {/* 模态框头部 */}
            <div className="sticky top-0 bg-white/95 backdrop-blur-xl border-b border-purple-100 p-4 flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-500 mb-1">
                  {difficultyStars(selectedChallenge.difficulty)}
                </div>
                <h2 className="text-lg font-semibold text-slate-800">{selectedChallenge.title}</h2>
              </div>
              <button
                onClick={closeChallenge}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-purple-50 hover:bg-purple-100 transition-colors text-slate-600"
              >
                ✕
              </button>
            </div>

            {/* 模态框内容 */}
            <div className="p-4 space-y-4">
              {/* 场景描述 */}
              <div className="bg-purple-50 rounded-2xl p-4 border border-purple-100">
                <div className="flex items-start gap-3">
                  <p className="flex-1 text-slate-700 leading-relaxed">{selectedChallenge.scenario}</p>
                  {ttsSupported && (
                    <button
                      onClick={handlePlayScenario}
                      className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full transition-all ${
                        isSpeaking
                          ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/25'
                          : 'bg-white hover:bg-purple-100 text-purple-600 border border-purple-100'
                      }`}
                      title={isSpeaking ? '停止朗读' : '朗读场景'}
                    >
                      {isSpeaking ? '⏹️' : '🔊'}
                    </button>
                  )}
                </div>
              </div>

              {/* 提示区域 */}
              <div>
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="text-purple-600 hover:text-purple-700 text-sm"
                >
                  {showHint ? '▼ 收起提示' : '💡 需要提示？'}
                </button>
                {showHint && (
                  <div className="mt-2 text-sm text-slate-600 bg-purple-50 rounded-xl p-3 border border-purple-100">
                    {selectedChallenge.hint}
                  </div>
                )}
              </div>

              {/* 输入区域 */}
              <div>
                <div className="relative">
                  <textarea
                    ref={textareaRef}
                    value={isListening && transcript ? transcript : userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder={isListening ? '我在听...' : speechSupported ? '写下你的回答，或按住🎤说话...' : '写下你的回答...'}
                    className={`w-full bg-white border border-purple-200 rounded-2xl p-4 text-slate-800 placeholder-slate-400 resize-none focus:outline-none focus:border-purple-400 transition-all ${
                      speechSupported ? 'pr-14' : ''
                    }`}
                    style={{ height: '8rem' }}
                    disabled={isSubmitting}
                  />
                  {/* 语音输入按钮 */}
                  {speechSupported && (
                    <button
                      type="button"
                      onPointerDown={startListening}
                      onPointerUp={stopListening}
                      onPointerLeave={stopListening}
                      className={`absolute right-3 bottom-3 w-10 h-10 flex items-center justify-center rounded-full transition-all ${
                        isListening
                          ? 'bg-red-500 animate-pulse'
                          : 'bg-purple-100 hover:bg-purple-200'
                      }`}
                      disabled={isSubmitting}
                      title={isListening ? '正在听...' : '按住说话'}
                    >
                      🎤
                    </button>
                  )}
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={!userAnswer.trim() || isSubmitting}
                  className={`mt-3 w-full py-3 rounded-full font-medium transition-all ${
                    userAnswer.trim() && !isSubmitting
                      ? 'bg-purple-500 text-white hover:bg-purple-600 shadow-lg shadow-purple-500/25'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {isSubmitting ? '提交中...' : '提交回答'}
                </button>
              </div>

              {/* AI 反馈 */}
              {aiFeedback && (
                <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">💬</span>
                    <span className="font-medium text-slate-800">AI 反馈</span>
                    <span className="ml-auto text-sm text-slate-500">
                      评分：{aiFeedback.quality_score}/5
                    </span>
                  </div>
                  <p className="text-slate-700">{aiFeedback.coach_reply}</p>

                  {aiFeedback.needs_correction && aiFeedback.model_sentence && (
                    <div className="mt-3 pt-3 border-t border-purple-200">
                      <p className="text-sm text-slate-500 mb-1">更合适的表达：</p>
                      <p className="text-slate-700">「{aiFeedback.model_sentence}」</p>
                    </div>
                  )}
                </div>
              )}

              {/* 参考答案 */}
              {showAnswer && (
                <div className="bg-purple-50 rounded-2xl p-4 border border-purple-100">
                  <button
                    onClick={() => setShowAnswer(!showAnswer)}
                    className="text-slate-500 hover:text-slate-600 text-sm"
                  >
                    {showAnswer ? '▼ 隐藏参考答案' : '📖 查看参考答案'}
                  </button>
                  {showAnswer && (
                    <p className="mt-2 text-slate-600">{selectedChallenge.exampleAnswer}</p>
                  )}
                </div>
              )}

              {/* 重新回答 */}
              {aiFeedback && (
                <button
                  onClick={() => {
                    setUserAnswer('');
                    setAiFeedback(null);
                    setShowAnswer(false);
                  }}
                  className="w-full py-2 text-slate-500 hover:text-slate-600 text-sm"
                >
                  重新回答
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}