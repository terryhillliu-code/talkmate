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
      {/* 主气泡 - 白色明亮质感 */}
      <div className="bg-white text-slate-700 rounded-2xl rounded-tl-sm border border-purple-100 px-4 py-3 shadow-sm">
        <p className="leading-relaxed">{message.content}</p>
      </div>

      {/* 折叠纠正卡片入口 */}
      {hasCorrection && (
        <div className="mt-2">
          <button
            onClick={handleExpandToggle}
            className="text-xs text-purple-500 hover:text-purple-600 transition-colors"
          >
            {isExpanded ? '▼ 收起' : '💡 看看怎么说更酷？'}
          </button>

          {/* 展开的纠正内容 */}
          {isExpanded && (
            <div className="mt-2 bg-purple-50 border border-purple-200 rounded-xl px-4 py-3 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-start justify-between gap-3">
                <p className="text-purple-800 text-sm leading-relaxed">
                  「{message.aiData?.model_sentence}」
                </p>
                {ttsSupported && (
                  <button
                    onClick={handleSpeak}
                    className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full transition-all ${
                      isSpeaking
                        ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/25'
                        : 'bg-purple-100 hover:bg-purple-200 text-purple-600'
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