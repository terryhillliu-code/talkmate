'use client';

import { useEffect, useRef } from 'react';
import { useChatStore } from '@/store/useChatStore';

export default function ChatPage() {
  const { messages, isThinking } = useChatStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  // 消息变化时自动滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  return (
    <div className="flex flex-col h-dvh overflow-hidden bg-slate-900 text-slate-100">
      {/* 顶部导航 */}
      <header className="flex-none h-14 flex items-center px-4 bg-slate-900/80 backdrop-blur border-b border-slate-800">
        <h1 className="text-lg font-semibold">⚡️ TalkMate</h1>
      </header>

      {/* 消息区 */}
      <main ref={scrollRef} className="flex-1 overflow-y-auto scroll-smooth p-4 space-y-4">
        {/* 消息列表占位 */}
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-500">
            开始和 AI 聊天吧
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] px-4 py-2 rounded-2xl ${
                  message.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-100'
                }`}
              >
                {message.content}
              </div>
            </div>
          ))
        )}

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
      <footer className="flex-none p-4 bg-slate-900 border-t border-slate-800">
        {/* InputArea 组件占位 */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="说点什么..."
            className="flex-1 px-4 py-3 bg-slate-800 rounded-full text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button className="px-4 py-3 bg-indigo-600 rounded-full text-white hover:bg-indigo-500 transition-colors">
            发送
          </button>
        </div>
      </footer>
    </div>
  );
}