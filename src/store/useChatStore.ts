import { create } from 'zustand';
import { Message, AIResponse } from '@/lib/types';

interface ChatState {
  // 状态
  messages: Message[];
  isThinking: boolean;      // AI 是否正在生成回复
  isListening: boolean;     // 麦克风是否在收音

  // Actions
  addMessage: (msg: Omit<Message, 'id' | 'timestamp'>) => void;
  addUserMessage: (content: string) => void;
  addAIMessage: (content: string, aiData: AIResponse) => void;
  setThinking: (status: boolean) => void;
  setListening: (status: boolean) => void;
  clearHistory: () => void;

  // 获取最近 N 轮对话（用于发送给 AI 作为上下文）
  getRecentMessages: (count: number) => Message[];
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isThinking: false,
  isListening: false,

  addMessage: (msg) => set((state) => ({
    messages: [
      ...state.messages,
      {
        ...msg,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
      }
    ]
  })),

  addUserMessage: (content) => {
    const { addMessage } = get();
    addMessage({ role: 'user', content });
  },

  addAIMessage: (content, aiData) => {
    const { addMessage } = get();
    addMessage({ role: 'assistant', content, aiData });
  },

  setThinking: (status) => set({ isThinking: status }),

  setListening: (status) => set({ isListening: status }),

  clearHistory: () => set({ messages: [] }),

  getRecentMessages: (count) => {
    const { messages } = get();
    return messages.slice(-count);
  },
}));