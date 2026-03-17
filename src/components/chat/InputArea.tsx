'use client';

'use client';

import { useState, useRef, useCallback } from 'react';
import { useChatStore } from '@/store/useChatStore';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { AIResponse } from '@/lib/types';

interface InputAreaProps {
  onSend?: () => void;
}

export function InputArea({ onSend }: InputAreaProps) {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { messages, addUserMessage, addAIMessage, isThinking, setThinking, getRecentMessages } =
    useChatStore();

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

      // 调用 API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: recentMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const aiData: AIResponse = await response.json();
      addAIMessage(aiData.coach_reply, aiData);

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
    <div className="flex items-end gap-2 bg-slate-800 rounded-2xl border border-slate-700 p-2">
      {/* 麦克风按钮 - 更明显的设计 */}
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
                : 'w-10 h-10 bg-slate-700 hover:bg-slate-600'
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

      {/* 发送按钮 */}
      <button
        type="button"
        onClick={handleSend}
        disabled={!canSend}
        className={`flex-shrink-0 h-10 px-4 flex items-center justify-center rounded-full transition-colors ${
          canSend
            ? 'bg-indigo-600 text-white hover:bg-indigo-500'
            : 'bg-slate-700 text-slate-500 opacity-50'
        }`}
      >
        发送
      </button>
    </div>
  );
}