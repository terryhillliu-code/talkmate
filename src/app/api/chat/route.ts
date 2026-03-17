import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { buildSystemPrompt } from '@/lib/prompts';
import { extractJSONFromText, generateFallbackResponse } from '@/lib/utils';

// 使用环境变量中已配置的百炼 Coding Plan 接口
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_AUTH_TOKEN || process.env.ANTHROPIC_API_KEY || '',
  baseURL: process.env.ANTHROPIC_BASE_URL,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages, settings } = body as {
      messages: Array<{ role: 'user' | 'assistant'; content: string }>;
      settings?: {
        nickname?: string;
        interests?: string[];
        interestsCustom?: string;
      };
    };

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: '消息不能为空' },
        { status: 400 }
      );
    }

    // 构建带个人信息的 system prompt
    const systemPrompt = buildSystemPrompt(settings);

    // 获取模型名称（从环境变量或使用默认值）
    const modelName = process.env.ANTHROPIC_MODEL || 'glm-5-plus';

    // 调用 API
    const response = await anthropic.messages.create({
      model: modelName,
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content,
      })),
    });

    // 查找 type 为 "text" 的内容（content 数组可能包含 thinking 和 text）
    const textContent = response.content.find(
      (block): block is { type: 'text'; text: string } => block.type === 'text'
    );

    if (!textContent || !textContent.text) {
      console.error('AI 回复格式异常，未找到 text 类型内容');
      return NextResponse.json(generateFallbackResponse());
    }

    // 解析 JSON（带容错）
    const aiResponse = extractJSONFromText(textContent.text);

    return NextResponse.json(aiResponse);

  } catch (error) {
    console.error('API Route 错误:', error);
    // 返回兜底响应，保证前端不崩溃
    return NextResponse.json(generateFallbackResponse());
  }
}