'use client';

import { useChatStore } from '@/store/useChatStore';
import { AIBubble } from './AIBubble';
import { UserBubble } from './UserBubble';

// 破冰话题建议 - 友谊魔法主题
const icebreakerTopics = [
  { icon: '🌈', text: '聊聊今天最开心的事', bgClass: 'bg-sky-100 text-sky-700' },
  { icon: '🎈', text: '给我讲一个好玩的笑话', bgClass: 'bg-pink-100 text-pink-700' },
  { icon: '📚', text: '讨论一本喜欢的书', bgClass: 'bg-purple-100 text-purple-700' },
];

export function MessageList() {
  const { messages, setDraftText } = useChatStore();

  if (messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full animate-fade-in">
        <div className="flex flex-col items-center px-6 max-w-sm">
          {/* 图标区域 - 紫悦主题渐变 */}
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-400 to-fuchsia-400 border-2 border-white flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(168,85,247,0.4)]">
            <span className="text-4xl">✨</span>
          </div>

          {/* 标题 */}
          <h2 className="text-xl font-bold text-purple-900 mb-2">友谊魔法已就绪</h2>
          <p className="text-purple-600 text-sm mb-8">今天想聊点什么呀？</p>

          {/* 话题建议按钮 - 彩色胶囊 */}
          <div className="w-full space-y-3">
            {icebreakerTopics.map((topic, index) => (
              <button
                key={index}
                onClick={() => setDraftText(topic.text)}
                className={`w-full text-left rounded-full px-5 py-3 transition-all active:scale-95 ${topic.bgClass}`}
              >
                <span className="mr-2">{topic.icon}</span>
                <span>{topic.text}</span>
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