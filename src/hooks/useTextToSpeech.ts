'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

interface UseTextToSpeechReturn {
  isSupported: boolean;
  isSpeaking: boolean;
  speak: (text: string) => void;
  stop: () => void;
}

export function useTextToSpeech(): UseTextToSpeechReturn {
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const chineseVoiceRef = useRef<SpeechSynthesisVoice | null>(null);

  // 检测浏览器支持
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (!('speechSynthesis' in window)) {
      setIsSupported(false);
      return;
    }

    setIsSupported(true);

    // 尝试获取中文语音
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      // 优先选择中文语音
      chineseVoiceRef.current = voices.find(
        (voice) => voice.lang.includes('zh') || voice.lang.includes('CN')
      ) || null;
    };

    // 语音列表可能异步加载
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    // 监听朗读状态
    const checkSpeaking = () => {
      setIsSpeaking(window.speechSynthesis.speaking);
    };

    const interval = setInterval(checkSpeaking, 100);

    return () => {
      clearInterval(interval);
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = useCallback((text: string) => {
    if (!isSupported || !text.trim()) {
      return;
    }

    try {
      // 如果正在朗读，先停止
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.85;
      utterance.pitch = 1;

      // 使用中文语音（如果找到）
      if (chineseVoiceRef.current) {
        utterance.voice = chineseVoiceRef.current;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
      };

      utterance.onerror = (event) => {
        console.error('TTS error:', event.error);
        setIsSpeaking(false);
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error('Failed to speak:', error);
      setIsSpeaking(false);
    }
  }, [isSupported]);

  const stop = useCallback(() => {
    if (!isSupported) {
      return;
    }

    try {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } catch (error) {
      console.error('Failed to stop TTS:', error);
    }
  }, [isSupported]);

  return {
    isSupported,
    isSpeaking,
    speak,
    stop,
  };
}