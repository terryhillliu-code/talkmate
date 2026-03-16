import { AIResponse } from './types';

/**
 * 从 AI 回复中安全提取 JSON
 * 处理以下情况：
 * - AI 在 JSON 前后加了解释文字
 * - AI 用 ```json ... ``` 包裹
 * - JSON 格式不完整
 */
export function extractJSONFromText(text: string): AIResponse {
  // 1. 去除首尾空白
  let cleanText = text.trim();

  // 2. 剔除 Markdown 代码块标记
  if (cleanText.startsWith('```json')) {
    cleanText = cleanText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleanText.startsWith('```')) {
    cleanText = cleanText.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }

  // 再次 trim
  cleanText = cleanText.trim();

  // 3. 寻找 JSON 边界（第一个 { 和最后一个 }）
  const firstBrace = cleanText.indexOf('{');
  const lastBrace = cleanText.lastIndexOf('}');

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    console.error('未找到有效 JSON 结构，原文:', text);
    return generateFallbackResponse();
  }

  const jsonString = cleanText.slice(firstBrace, lastBrace + 1);

  // 4. 解析 JSON
  try {
    const parsed = JSON.parse(jsonString);
    return validateAndNormalizeResponse(parsed);
  } catch (error) {
    console.error('JSON 解析失败:', error);
    console.error('尝试解析的字符串:', jsonString);
    return generateFallbackResponse();
  }
}

/**
 * 验证并规范化 AI 响应
 * 确保所有必要字段都存在，填充默认值
 */
function validateAndNormalizeResponse(parsed: unknown): AIResponse {
  const p = parsed as Record<string, unknown>;
  return {
    intent: (p.intent as string) || '未能理解',
    child_text_clean: (p.child_text_clean as string) || '',
    model_sentence: (p.model_sentence as string) || '',
    coach_reply: (p.coach_reply as string) || '你能再说一遍吗？',
    tts_text: (p.tts_text as string) || (p.coach_reply as string) || '',
    focus: (p.focus as string) || '',
    error_tags: Array.isArray(p.error_tags) ? (p.error_tags as AIResponse['error_tags']) : [],
    quality_score: typeof p.quality_score === 'number'
      ? Math.min(5, Math.max(1, p.quality_score))
      : 3,
    needs_correction: typeof p.needs_correction === 'boolean'
      ? p.needs_correction
      : false,
    next_step: ['continue', 'repeat', 'simplify'].includes(p.next_step as string)
      ? (p.next_step as AIResponse['next_step'])
      : 'continue',
  };
}

/**
 * 生成兜底响应
 * 当 JSON 提取完全失败时使用，保证前端不崩溃
 */
export function generateFallbackResponse(): AIResponse {
  return {
    intent: '没听清',
    child_text_clean: '',
    model_sentence: '',
    coach_reply: '哎呀，我刚才没反应过来，你能再说一遍吗？',
    tts_text: '哎呀，我刚才没反应过来，你能再说一遍吗？',
    focus: '',
    error_tags: [],
    quality_score: 3,
    needs_correction: false,
    next_step: 'continue',
  };
}

/**
 * 生成唯一 ID
 * 兼容不支持 crypto.randomUUID 的环境
 */
export function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // 降级方案
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

/**
 * 格式化时间戳为可读时间
 */
export function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * 获取今天的日期字符串（用于统计）
 */
export function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}