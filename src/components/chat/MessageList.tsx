'use client';

import { useChatStore } from '@/store/useChatStore';
import { AIBubble } from './AIBubble';
import { UserBubble } from './UserBubble';

export function MessageList() {
  const { messages } = useChatStore();

  if (messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500">
        开始和 AI 聊天吧
      </div>
    );
  }

  return (
    <>
      {messages.map((message) =>
        message.role === 'user' ? (
          <UserBubble key={message.id} message={message} />
        ) : (
          <AIBubble key={message.id} message={message} />
        )
      )}
    </>
  );
}