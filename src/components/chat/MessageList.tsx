'use client';

import { useChatStore } from '@/store/useChatStore';
import { AIBubble } from './AIBubble';
import { UserBubble } from './UserBubble';

// 破冰话题建议
const icebreakerTopics = [
  { icon: '🎮', text: '聊聊我最喜欢的游戏' },
  { icon: '🏫', text: '今天学校发生了一件事' },
  { icon: '🤔', text: '给我出一个脑筋急转弯' },
];

export function MessageList() {
  const { messages, setDraftText } = useChatStore();

  if (messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full animate-fade-in">
        <div className="flex flex-col items-center px-6 max-w-sm">
          {/* 图标区域 - 渐变发光 */}
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(99,102,241,0.3)]">
            <span className="text-4xl">⚡️</span>
          </div>

          {/* 标题 */}
          <h2 className="text-xl font-bold text-slate-100 mb-2">TalkMate 已就绪</h2>
          <p className="text-slate-400 text-sm mb-8">今天想聊点什么？</p>

          {/* 话题建议按钮 - 玻璃质感 */}
          <div className="w-full space-y-3">
            {icebreakerTopics.map((topic, index) => (
              <button
                key={index}
                onClick={() => setDraftText(topic.text)}
                className="w-full text-left bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl p-4 transition-all active:scale-95"
              >
                <span className="mr-2">{topic.icon}</span>
                <span className="text-slate-200">{topic.text}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {messages.map((message) =>
        message.role === 'user' ? (
          <UserBubble key={message.id} message={message} />
        ) : (
          <AIBubble key={message.id} message={message} />
        )
      )}
    </div>
  );
}