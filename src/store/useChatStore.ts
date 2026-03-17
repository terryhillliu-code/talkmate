import { create } from 'zustand';
import { Message, AIResponse, Session } from '@/lib/types';

interface ChatState {
  // 状态
  messages: Message[];
  isThinking: boolean;      // AI 是否正在生成回复
  isListening: boolean;     // 麦克风是否在收音
  currentSessionId: string | null;  // 当前会话 ID
  draftText: string;        // 破冰引导填充的草稿文本

  // Actions
  addMessage: (msg: Omit<Message, 'id' | 'timestamp'>) => void;
  addUserMessage: (content: string) => void;
  addAIMessage: (content: string, aiData: AIResponse) => void;
  setThinking: (status: boolean) => void;
  setListening: (status: boolean) => void;
  clearHistory: () => void;
  setMessages: (messages: Message[]) => void;  // 恢复对话时使用
  setSessionId: (id: string | null) => void;
  setDraftText: (text: string) => void;  // 设置草稿文本

  // 获取最近 N 轮对话（用于发送给 AI 作为上下文）
  getRecentMessages: (count: number) => Message[];
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isThinking: false,
  isListening: false,
  currentSessionId: null,
  draftText: '',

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

  clearHistory: () => set({ messages: [], currentSessionId: null }),

  setMessages: (messages) => set({ messages }),

  setSessionId: (id) => set({ currentSessionId: id }),

  setDraftText: (text) => set({ draftText: text }),

  getRecentMessages: (count) => {
    const { messages } = get();
    return messages.slice(-count);
  },
}));