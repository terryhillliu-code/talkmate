'use client';

import { useState } from 'react';
import { Message } from '@/lib/types';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { useAchievements } from '@/hooks/useAchievements';

interface AIBubbleProps {
  message: Message;
}

export function AIBubble({ message }: AIBubbleProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { isSupported: ttsSupported, speak, isSpeaking, stop } = useTextToSpeech();
  const { recordCorrectionClick } = useAchievements();

  const hasCorrection = message.aiData?.needs_correction && message.aiData?.model_sentence;

  const handleSpeak = () => {
    if (isSpeaking) {
      stop();
    } else if (message.aiData?.model_sentence) {
      speak(message.aiData.model_sentence);
    }
  };

  const handleExpandToggle = () => {
    // 首次展开时记录点击
    if (!isExpanded) {
      recordCorrectionClick();
    }
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="self-start max-w-[85%]">
      {/* 主气泡 - 半透明质感 */}
      <div className="bg-slate-800/80 backdrop-blur-sm text-slate-100 rounded-2xl rounded-tl-sm border border-white/5 px-4 py-3 shadow-sm">
        <p className="leading-relaxed">{message.content}</p>
      </div>

      {/* 折叠纠正卡片入口 */}
      {hasCorrection && (
        <div className="mt-2">
          <button
            onClick={handleExpandToggle}
            className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            {isExpanded ? '▼ 收起' : '💡 看看怎么说更酷？'}
          </button>

          {/* 展开的纠正内容 */}
          {isExpanded && (
            <div className="mt-2 bg-indigo-500/10 backdrop-blur-sm border border-indigo-500/30 rounded-xl px-4 py-3 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-start justify-between gap-3">
                <p className="text-slate-200 text-sm leading-relaxed">
                  「{message.aiData?.model_sentence}」
                </p>
                {ttsSupported && (
                  <button
                    onClick={handleSpeak}
                    className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full transition-all ${
                      isSpeaking
                        ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                        : 'bg-white/5 hover:bg-white/10 text-slate-300'
                    }`}
                  >
                    🔊
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}