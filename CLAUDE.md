# TalkMate 项目指令

## 项目概述
TalkMate 是帮助 10 岁语言表达能力偏弱的孩子"把话说清楚"的 AI 聊天工具。
核心理念：让孩子觉得在聊天，不是在上课。纠正是顺带的，聊天是主线。

## 用户画像
- 10 岁，能认字能打字
- 语言问题：缺主语、语序混乱、表达碎片化
- 心智正常，有自尊心，不喜欢幼稚风格
- 不要用"宝贝""小朋友"等低幼称呼

## 技术栈
- Next.js 14+ (App Router) + TypeScript + Tailwind CSS
- Zustand（状态管理）
- Web Speech API（语音识别 + TTS，不支持时静默降级）
- GLM-5 模型（已集成到开发环境）
- localStorage（带溢出保护和 LRU 淘汰机制）

## 架构规范
- 状态集中在 Zustand store，组件只负责渲染
- AI 必须返回结构化 JSON，后端做容错提取
- 移动端布局使用 h-dvh，不用 h-screen
- 所有浏览器 API 调用先检查 typeof window !== 'undefined'

## 设计规范
- 深色模式为主（slate-900 背景）
- 主题色 indigo
- 纠正建议用折叠卡片，默认收起，孩子主动点开
- 不要红色错号、不要"请跟我读"、不要夸张表扬
- 少量 emoji 点缀，不要满屏轰炸

## 常用命令
- npm run dev — 开发
- npm run build — 构建
- npm run lint — 检查