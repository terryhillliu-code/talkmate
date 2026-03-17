'use client';

import { useEffect, useRef, useState } from 'react';
import { useChatStore } from '@/store/useChatStore';
import { InputArea } from '@/components/chat/InputArea';
import { MessageList } from '@/components/chat/MessageList';
import { AchievementToastManager } from '@/components/AchievementToast';
import { getSessions } from '@/lib/storage';
import { Achievement } from '@/lib/types';

export default function ChatPage() {
  const { messages, isThinking, setMessages, setSessionId } = useChatStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [achievementQueue, setAchievementQueue] = useState<Achievement[]>([]);

  // 页面加载时恢复最近未完成的对话
  useEffect(() => {
    // 只在 messages 为空时恢复
    if (messages.length > 0) return;

    const sessions = getSessions();
    if (sessions.length === 0) return;

    // 找到最近的 chat 类型会话
    const lastChatSession = sessions.find((s) => s.type === 'chat');
    if (!lastChatSession || lastChatSession.messages.length === 0) return;

    // 恢复对话
    setMessages(lastChatSession.messages);
    setSessionId(lastChatSession.id);
    console.log('Restored session:', lastChatSession.id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 消息变化时自动滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  // 处理成就解锁
  const handleAchievementUnlocked = (newAchievements: Achievement[]) => {
    setAchievementQueue((prev) => [...prev, ...newAchievements]);
  };

  // 清空成就队列
  const clearAchievementQueue = () => {
    setAchievementQueue([]);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-slate-900 text-slate-100">
      {/* 成就通知 */}
      <AchievementToastManager queue={achievementQueue} onClear={clearAchievementQueue} />

      {/* 顶部导航 */}
      <header className="flex-none h-14 flex items-center px-4 bg-slate-900/80 backdrop-blur border-b border-slate-800">
        <h1 className="text-lg font-semibold">⚡️ TalkMate</h1>
      </header>

      {/* 消息区 */}
      <main ref={scrollRef} className="flex-1 overflow-y-auto scroll-smooth p-4 space-y-4">
        <MessageList />

        {/* 思考中状态 */}
        {isThinking && (
          <div className="flex items-center gap-2 text-slate-400">
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-slate-500 rounded-full animate-pulse" />
              <span className="w-2 h-2 bg-slate-500 rounded-full animate-pulse [animation-delay:150ms]" />
              <span className="w-2 h-2 bg-slate-500 rounded-full animate-pulse [animation-delay:300ms]" />
            </div>
            <span className="text-sm">正在想...</span>
          </div>
        )}
      </main>

      {/* 输入区 */}
      <footer className="flex-none p-4 bg-slate-900 border-t border-slate-800 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <InputArea onAchievementUnlocked={handleAchievementUnlocked} />
      </footer>
    </div>
  );
}