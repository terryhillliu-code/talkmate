import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

// 讯飞 TTS API 配置
const XUNFEI_TTS_URL = 'wss://tts-api.xfyun.cn/v2/tts';

interface TTSRequest {
  text: string;
  voice?: string; // 发音人
  speed?: number; // 语速 0-100
  volume?: number; // 音量 0-100
  pitch?: number; // 音高 0-100
}

// 生成讯飞鉴权 URL
function generateAuthUrl(apiKey: string, apiSecret: string): string {
  const host = 'tts-api.xfyun.cn';
  const path = '/v2/tts';
  const date = new Date().toUTCString();

  // 生成签名
  const signatureOrigin = `host: ${host}\ndate: ${date}\nGET ${path} HTTP/1.1`;
  const signature = crypto
    .createHmac('sha256', apiSecret)
    .update(signatureOrigin)
    .digest('base64');

  const authorizationOrigin = `api_key="${apiKey}", algorithm="hmac-sha256", headers="host date request-line", signature="${signature}"`;
  const authorization = Buffer.from(authorizationOrigin).toString('base64');

  // 构建完整 URL
  const url = `${XUNFEI_TTS_URL}?authorization=${authorization}&date=${encodeURIComponent(date)}&host=${host}`;

  return url;
}

export async function POST(request: NextRequest) {
  try {
    const body: TTSRequest = await request.json();
    const { text, voice = 'x4_lingxiaoxuan_oral', speed = 50, volume = 50, pitch = 50 } = body;

    if (!text || !text.trim()) {
      return NextResponse.json({ error: '文本不能为空' }, { status: 400 });
    }

    // 检查环境变量
    const appId = process.env.XUNFEI_APP_ID;
    const apiKey = process.env.XUNFEI_API_KEY;
    const apiSecret = process.env.XUNFEI_API_SECRET;

    if (!appId || !apiKey || !apiSecret) {
      console.warn('讯飞 TTS 未配置，使用降级方案');
      return NextResponse.json({ error: 'TTS_NOT_CONFIGURED' }, { status: 503 });
    }

    // 生成鉴权 URL
    const authUrl = generateAuthUrl(apiKey, apiSecret);

    // 构建请求参数
    const businessParams = {
      aue: 'lame', // mp3 格式
      sfl: 1, // 开启流式返回
      auf: 'audio/L16;rate=16000',
      vcn: voice, // 发音人
      speed: speed,
      volume: volume,
      pitch: pitch,
      bgs: 0,
      tte: 'UTF8',
    };

    const requestData = {
      common: { app_id: appId },
      business: businessParams,
      data: {
        status: 2, // 一次性发送
        text: Buffer.from(text).toString('base64'),
        encoding: 'UTF8',
      },
    };

    // 使用 WebSocket 连接讯飞 API
    const audioBuffer = await new Promise<Buffer>((resolve, reject) => {
      const chunks: Buffer[] = [];
      let hasError = false;

      // 动态导入 WebSocket（Node.js 环境）
      const WebSocket = require('ws');
      const ws = new WebSocket(authUrl);

      ws.on('open', () => {
        ws.send(JSON.stringify(requestData));
      });

      ws.on('message', (data: Buffer) => {
        try {
          const response = JSON.parse(data.toString());
          if (response.code !== 0) {
            console.error('讯飞 TTS 错误:', response.message);
            hasError = true;
            ws.close();
            reject(new Error(response.message));
            return;
          }

          // 收集音频数据
          if (response.data && response.data.audio) {
            const audioData = Buffer.from(response.data.audio, 'base64');
            chunks.push(audioData);
          }

          // 合成完成
          if (response.data && response.data.status === 2) {
            ws.close();
          }
        } catch (e) {
          console.error('解析响应失败:', e);
        }
      });

      ws.on('close', () => {
        if (!hasError) {
          resolve(Buffer.concat(chunks));
        }
      });

      ws.on('error', (error: Error) => {
        console.error('WebSocket 错误:', error);
        reject(error);
      });

      // 超时保护
      setTimeout(() => {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close();
          reject(new Error('TTS 超时'));
        }
      }, 30000);
    });

    // 返回音频数据
    return new NextResponse(new Uint8Array(audioBuffer), {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('TTS API 错误:', error);
    return NextResponse.json({ error: 'TTS 服务暂时不可用' }, { status: 500 });
  }
}