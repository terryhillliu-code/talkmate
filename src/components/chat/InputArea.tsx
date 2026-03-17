'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useChatStore } from '@/store/useChatStore';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useAchievements } from '@/hooks/useAchievements';
import { AIResponse, Session, Message } from '@/lib/types';
import { getSettings, saveSession, saveStats, getStats } from '@/lib/storage';

interface InputAreaProps {
  onSend?: () => void;
  onAchievementUnlocked?: (achievements: import('@/lib/types').Achievement[]) => void;
}

// 生成会话摘要
function generateSummary(messages: Message[]): Session['summary'] {
  const aiMessages = messages.filter((m) => m.role === 'assistant' && m.aiData);

  const totalRounds = aiMessages.length;
  const correctCount = aiMessages.filter((m) => m.aiData && !m.aiData.needs_correction).length;
  const avgQualityScore =
    totalRounds > 0
      ? aiMessages.reduce((sum, m) => sum + (m.aiData?.quality_score || 0), 0) / totalRounds
      : 0;

  const errorTags = Array.from(
    new Set(aiMessages.flatMap((m) => m.aiData?.error_tags || []))
  );

  const focusAreas = Array.from(
    new Set(aiMessages.map((m) => m.aiData?.focus).filter(Boolean) as string[])
  );

  return {
    totalRounds,
    correctCount,
    avgQualityScore: Math.round(avgQualityScore * 10) / 10,
    errorTags,
    focusAreas,
  };
}

// 更新练习统计
function updateStats() {
  const stats = getStats();
  const today = new Date().toISOString().split('T')[0];

  const newStats = {
    ...stats,
    totalSessions: stats.totalSessions + 1,
    lastPracticeDate: today,
  };

  // 检查是否是新的一天
  if (stats.lastPracticeDate !== today) {
    newStats.totalDays = stats.totalDays + 1;
    // 更新连续天数
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (stats.lastPracticeDate === yesterday) {
      newStats.currentStreak = stats.currentStreak + 1;
    } else {
      newStats.currentStreak = 1;
    }
    newStats.longestStreak = Math.max(newStats.longestStreak, newStats.currentStreak);
  }

  saveStats(newStats);
}

export function InputArea({ onSend, onAchievementUnlocked }: InputAreaProps) {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    messages,
    addUserMessage,
    addAIMessage,
    isThinking,
    setThinking,
    getRecentMessages,
    currentSessionId,
    setSessionId,
    draftText,
    setDraftText,
  } = useChatStore();

  // 监听 draftText 变化，填充到输入框
  useEffect(() => {
    if (draftText) {
      setInput(draftText);
      setDraftText('');
      textareaRef.current?.focus();
    }
  }, [draftText, setDraftText]);

  // 成就系统
  const { checkAndUnlock, updateConsecutiveCorrect } = useAchievements();

  // 语音识别
  const { isSupported: speechSupported, isListening, transcript, startListening, stopListening } =
    useSpeechRecognition({
      onResult: (text) => {
        setInput(text);
        textareaRef.current?.focus();
      },
    });

  // 自动调整 textarea 高度
  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 128)}px`;
    }
  }, []);

  // 发送消息
  const handleSend = async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput || isThinking) return;

    // 添加用户消息
    addUserMessage(trimmedInput);
    setInput('');

    // 重置 textarea 高度
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    // 设置思考状态
    setThinking(true);

    try {
      // 获取最近 10 轮消息作为上下文
      const recentMessages = getRecentMessages(10);

      // 获取用户设置
      const settings = getSettings();

      // 调用 API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: recentMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          settings: settings
            ? {
                nickname: settings.nickname,
                interests: settings.interests,
                interestsCustom: settings.interestsCustom,
              }
            : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const aiData: AIResponse = await response.json();
      addAIMessage(aiData.coach_reply, aiData);

      // 更新连续正确轮数
      updateConsecutiveCorrect(aiData.needs_correction);

      // 保存会话到 localStorage
      // 需要等待 state 更新后获取最新 messages
      setTimeout(() => {
        const latestMessages = useChatStore.getState().messages;
        if (latestMessages.length > 0) {
          // 确保有会话 ID
          let sessionId = useChatStore.getState().currentSessionId;
          if (!sessionId) {
            sessionId = crypto.randomUUID();
            useChatStore.getState().setSessionId(sessionId);
          }

          const session: Session = {
            id: sessionId,
            date: new Date().toISOString(),
            type: 'chat',
            messages: latestMessages,
            summary: generateSummary(latestMessages),
          };

          saveSession(session);
          updateStats();

          // 检测成就
          const newAchievements = checkAndUnlock(latestMessages);
          if (newAchievements.length > 0 && onAchievementUnlocked) {
            onAchievementUnlocked(newAchievements);
          }
        }
      }, 0);

      if (onSend) onSend();
    } catch (error) {
      console.error('Failed to send message:', error);
      // 出错时添加一个默认回复
      addAIMessage('哎呀，我刚才没反应过来，你能再说一遍吗？', {
        intent: '出错了',
        child_text_clean: '',
        model_sentence: '',
        coach_reply: '哎呀，我刚才没反应过来，你能再说一遍吗？',
        tts_text: '哎呀，我刚才没反应过来，你能再说一遍吗？',
        focus: '',
        error_tags: [],
        quality_score: 3,
        needs_correction: false,
        next_step: 'continue',
      });
    } finally {
      setThinking(false);
    }
  };

  // 键盘事件
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = input.trim().length > 0 && !isThinking;
  const showProminentMic = speechSupported && !canSend; // 输入框为空时麦克风更突出

  return (
    <div className="flex items-end gap-2 bg-slate-800/90 backdrop-blur-md rounded-[1.5rem] border border-white/10 p-2">
      {/* 麦克风按钮 - 圆润设计 */}
      {speechSupported && (
        <button
          type="button"
          onPointerDown={startListening}
          onPointerUp={stopListening}
          onPointerLeave={stopListening}
          className={`flex-shrink-0 flex items-center justify-center rounded-full transition-all ${
            isListening
              ? 'w-12 h-12 bg-red-500 animate-pulse'
              : showProminentMic
                ? 'w-12 h-12 bg-indigo-600 hover:bg-indigo-500'
                : 'w-10 h-10 bg-slate-700/50 hover:bg-slate-600'
          }`}
          disabled={isThinking}
          title={isListening ? '正在听...' : '按住说话'}
        >
          <span className={isListening || showProminentMic ? 'text-xl' : 'text-base'}>🎤</span>
        </button>
      )}

      {/* 输入框 */}
      <textarea
        ref={textareaRef}
        value={isListening && transcript ? transcript : input}
        onChange={(e) => setInput(e.target.value)}
        onInput={adjustHeight}
        onKeyDown={handleKeyDown}
        placeholder={isListening ? '我在听...' : speechSupported ? '输入消息，或按住🎤说话...' : '输入消息...'}
        className="flex-1 bg-transparent outline-none resize-none text-slate-100 placeholder-slate-500 min-h-[40px] max-h-32 py-2 px-1"
        rows={1}
        disabled={isThinking}
      />

      {/* 发送按钮 - 圆润 */}
      <button
        type="button"
        onClick={handleSend}
        disabled={!canSend}
        className={`flex-shrink-0 h-10 px-5 flex items-center justify-center rounded-full transition-all ${
          canSend
            ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-500/25'
            : 'bg-slate-700/50 text-slate-500'
        }`}
      >
        发送
      </button>
    </div>
  );
}