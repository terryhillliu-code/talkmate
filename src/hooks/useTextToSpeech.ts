'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

// 中文语音信息
export interface ChineseVoice {
  voice: SpeechSynthesisVoice;
  name: string;
  lang: string;
  priority: number;
}

// 讯飞语音配置
export interface XunfeiVoiceConfig {
  id: string;
  name: string;
  description: string;
  gender: 'male' | 'female' | 'child';
}

// 讯飞可用语音列表
export const XUNFEI_VOICES: XunfeiVoiceConfig[] = [
  { id: 'x4_lingxiaoxuan_oral', name: '灵小璇', description: '儿童女声，活泼自然', gender: 'child' },
  { id: 'x4_lingxiaofeng_oral', name: '灵小峰', description: '儿童男声，阳光活泼', gender: 'child' },
  { id: 'xiaoyan', name: '小燕', description: '青年女声，亲切温柔', gender: 'female' },
  { id: 'aisjiuxu', name: '许久', description: '青年男声，亲切自然', gender: 'male' },
  { id: 'aisxping', name: '小萍', description: '青年女声，温柔知性', gender: 'female' },
  { id: 'aisjinger', name: '小婧', description: '青年女声，温柔亲和', gender: 'female' },
  { id: 'aisbabyxu', name: '许小宝', description: '童声，可爱萌趣', gender: 'child' },
];

interface UseTextToSpeechReturn {
  isSupported: boolean;
  isSpeaking: boolean;
  speak: (text: string) => void;
  stop: () => void;
  getAvailableVoices: () => ChineseVoice[];
  currentVoice: ChineseVoice | null;
  // 讯飞相关
  useXunfei: boolean;
  setUseXunfei: (use: boolean) => void;
  xunfeiVoice: string;
  setXunfeiVoice: (voice: string) => void;
  xunfeiVoices: typeof XUNFEI_VOICES;
}

// 浏览器语音优先级配置
const VOICE_PRIORITY: { pattern: RegExp; priority: number }[] = [
  { pattern: /tingting|婷婷/i, priority: 1 },
  { pattern: /siri/i, priority: 2 },
  { pattern: /google.*zh|zh.*google/i, priority: 3 },
  { pattern: /microsoft.*zh|zh.*microsoft|xiaoxiao|晓晓/i, priority: 4 },
  { pattern: /zh-cn/i, priority: 5 },
  { pattern: /zh/i, priority: 6 },
];

function getVoicePriority(voice: SpeechSynthesisVoice): number {
  const name = voice.name;
  const lang = voice.lang;

  if (!lang.includes('zh') && !lang.includes('CN')) {
    return 999;
  }

  for (const config of VOICE_PRIORITY) {
    if (config.pattern.test(name) || config.pattern.test(lang)) {
      return config.priority;
    }
  }

  return 7;
}

function selectBestChineseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  const chineseVoices = voices
    .filter((v) => v.lang.includes('zh') || v.lang.includes('CN'))
    .map((v) => ({ voice: v, priority: getVoicePriority(v) }))
    .sort((a, b) => a.priority - b.priority);

  return chineseVoices.length > 0 ? chineseVoices[0].voice : null;
}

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

  // 讯飞 TTS 状态
  const [useXunfei, setUseXunfei] = useState(true); // 默认使用讯飞
  const [xunfeiVoice, setXunfeiVoice] = useState('x4_lingxiaoxuan_oral'); // 默认儿童女声

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // 检测浏览器支持
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const hasSpeechSynthesis = 'speechSynthesis' in window;
    const hasAudio = 'Audio' in window;
    setIsSupported(hasSpeechSynthesis || hasAudio);

    if (hasSpeechSynthesis) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length === 0) return;

        console.log('[TTS] 浏览器语音列表:', voices.map((v) => `${v.name} (${v.lang})`));

        const bestVoice = selectBestChineseVoice(voices);
        if (bestVoice) {
          console.log('[TTS] 选中浏览器语音:', bestVoice.name);
          setCurrentVoice({
            voice: bestVoice,
            name: bestVoice.name,
            lang: bestVoice.lang,
            priority: getVoicePriority(bestVoice),
          });
        }
      };

      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    // 监听朗读状态
    const interval = setInterval(() => {
      if (audioRef.current) {
        setIsSpeaking(!audioRef.current.paused);
      } else if (window.speechSynthesis) {
        setIsSpeaking(window.speechSynthesis.speaking);
      }
    }, 100);

    return () => {
      clearInterval(interval);
      stop();
    };
  }, []);

  // 讯飞 TTS 播放
  const speakWithXunfei = useCallback(async (text: string) => {
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voice: xunfeiVoice,
          speed: 50,
          volume: 50,
          pitch: 50,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        if (error.error === 'TTS_NOT_CONFIGURED') {
          console.warn('[TTS] 讯飞未配置，降级到浏览器语音');
          setUseXunfei(false);
          speakWithBrowser(text);
          return;
        }
        throw new Error(error.error || 'TTS 请求失败');
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      // 停止之前的音频
      if (audioRef.current) {
        audioRef.current.pause();
        URL.revokeObjectURL(audioRef.current.src);
      }

      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onplay = () => setIsSpeaking(true);
      audio.onended = () => {
        setIsSpeaking(false);
        URL.revokeObjectURL(audioUrl);
      };
      audio.onerror = (e) => {
        console.error('[TTS] 讯飞播放错误:', e);
        setIsSpeaking(false);
        // 降级到浏览器语音
        setUseXunfei(false);
        speakWithBrowser(text);
      };

      await audio.play();
    } catch (error) {
      console.error('[TTS] 讯飞请求失败:', error);
      // 降级到浏览器语音
      setUseXunfei(false);
      speakWithBrowser(text);
    }
  }, [xunfeiVoice]);

  // 浏览器原生 TTS 播放
  const speakWithBrowser = useCallback((text: string) => {
    if (!window.speechSynthesis) {
      console.warn('[TTS] 浏览器不支持语音合成');
      return;
    }

    try {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      if (currentVoice?.voice) {
        utterance.voice = currentVoice.voice;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = (e) => {
        console.error('[TTS] 浏览器播放错误:', e);
        setIsSpeaking(false);
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error('[TTS] 浏览器语音失败:', error);
    }
  }, [currentVoice]);

  // 统一播放接口
  const speak = useCallback((text: string) => {
    if (!text.trim()) return;

    if (useXunfei) {
      speakWithXunfei(text);
    } else {
      speakWithBrowser(text);
    }
  }, [useXunfei, speakWithXunfei, speakWithBrowser]);

  // 停止播放
  const stop = useCallback(() => {
    // 停止讯飞音频
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    // 停止浏览器语音
    if (window.speechSynthesis?.speaking) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const getAvailableVoices = useCallback((): ChineseVoice[] => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      return [];
    }
    return getChineseVoices(window.speechSynthesis.getVoices());
  }, []);

  return {
    isSupported,
    isSpeaking,
    speak,
    stop,
    getAvailableVoices,
    currentVoice,
    useXunfei,
    setUseXunfei,
    xunfeiVoice,
    setXunfeiVoice,
    xunfeiVoices: XUNFEI_VOICES,
  };
}