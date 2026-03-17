'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

// 中文语音信息
export interface ChineseVoice {
  voice: SpeechSynthesisVoice;
  name: string;
  lang: string;
  priority: number; // 越小优先级越高
}

interface UseTextToSpeechReturn {
  isSupported: boolean;
  isSpeaking: boolean;
  speak: (text: string) => void;
  stop: () => void;
  getAvailableVoices: () => ChineseVoice[];
  currentVoice: ChineseVoice | null;
}

// 语音优先级配置
const VOICE_PRIORITY: { pattern: RegExp; priority: number; label: string }[] = [
  { pattern: /tingting|婷婷/i, priority: 1, label: 'Apple Tingting (自然女声)' },
  { pattern: /siri/i, priority: 2, label: 'Apple Siri' },
  { pattern: /google.*zh|zh.*google/i, priority: 3, label: 'Google 中文' },
  { pattern: /microsoft.*zh|zh.*microsoft|xiaoxiao|晓晓/i, priority: 4, label: 'Microsoft 中文' },
  { pattern: /zh-cn/i, priority: 5, label: 'zh-CN 语音' },
  { pattern: /zh/i, priority: 6, label: '中文语音' },
];

// 计算语音优先级
function getVoicePriority(voice: SpeechSynthesisVoice): number {
  const name = voice.name;
  const lang = voice.lang;

  // 必须是中文语音
  if (!lang.includes('zh') && !lang.includes('CN')) {
    return 999; // 非中文语音，最低优先级
  }

  for (const config of VOICE_PRIORITY) {
    if (config.pattern.test(name) || config.pattern.test(lang)) {
      return config.priority;
    }
  }

  return 7; // 默认中文语音优先级
}

// 选择最佳中文语音
function selectBestChineseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  // 过滤出中文语音并按优先级排序
  const chineseVoices = voices
    .filter((v) => v.lang.includes('zh') || v.lang.includes('CN'))
    .map((v) => ({ voice: v, priority: getVoicePriority(v) }))
    .sort((a, b) => a.priority - b.priority);

  if (chineseVoices.length === 0) return null;

  return chineseVoices[0].voice;
}

// 获取所有可用的中文语音列表
function getChineseVoices(voices: SpeechSynthesisVoice[]): ChineseVoice[] {
  return voices
    .filter((v) => v.lang.includes('zh') || v.lang.includes('CN'))
    .map((v) => ({
      voice: v,
      name: v.name,
      lang: v.lang,
      priority: getVoicePriority(v),
    }))
    .sort((a, b) => a.priority - b.priority);
}

export function useTextToSpeech(): UseTextToSpeechReturn {
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentVoice, setCurrentVoice] = useState<ChineseVoice | null>(null);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const voicesLoadedRef = useRef(false);

  // 检测浏览器支持并加载语音
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (!('speechSynthesis' in window)) {
      setIsSupported(false);
      return;
    }

    setIsSupported(true);

    // 加载语音列表
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();

      if (voices.length === 0) return; // 还没加载完

      // 打印所有可用语音，方便调试
      console.log('[TTS] 可用语音列表:', voices.map((v) => `${v.name} (${v.lang})`));

      // 获取中文语音
      const chineseVoices = getChineseVoices(voices);
      console.log('[TTS] 中文语音列表:', chineseVoices.map((v) => `${v.name} (优先级: ${v.priority})`));

      // 选择最佳语音
      const bestVoice = selectBestChineseVoice(voices);
      if (bestVoice) {
        console.log('[TTS] 选中语音:', bestVoice.name, `(${bestVoice.lang})`);
        setCurrentVoice({
          voice: bestVoice,
          name: bestVoice.name,
          lang: bestVoice.lang,
          priority: getVoicePriority(bestVoice),
        });
        voicesLoadedRef.current = true;
      } else {
        console.warn('[TTS] 未找到中文语音');
      }
    };

    // 立即尝试加载
    loadVoices();

    // 监听语音列表变化（某些浏览器异步加载）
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

      // 优化后的语音参数
      utterance.rate = 0.9;   // 接近正常语速
      utterance.pitch = 1.0;  // 正常音调
      utterance.volume = 1.0; // 最大音量

      // 使用选中的中文语音
      if (currentVoice?.voice) {
        utterance.voice = currentVoice.voice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
      };

      utterance.onerror = (event) => {
        console.error('[TTS] 播放错误:', event.error);
        setIsSpeaking(false);
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error('[TTS] 播放失败:', error);
      setIsSpeaking(false);
    }
  }, [isSupported, currentVoice]);

  const stop = useCallback(() => {
    if (!isSupported) {
      return;
    }

    try {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } catch (error) {
      console.error('[TTS] 停止失败:', error);
    }
  }, [isSupported]);

  const getAvailableVoices = useCallback((): ChineseVoice[] => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return [];
    }
    const voices = window.speechSynthesis.getVoices();
    return getChineseVoices(voices);
  }, []);

  return {
    isSupported,
    isSpeaking,
    speak,
    stop,
    getAvailableVoices,
    currentVoice,
  };
}