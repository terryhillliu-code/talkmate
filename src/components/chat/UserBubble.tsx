'use client';

import { Message } from '@/lib/types';

interface UserBubbleProps {
  message: Message;
}

export function UserBubble({ message }: UserBubbleProps) {
  return (
    <div className="flex justify-end max-w-[85%]">
      <div className="bg-slate-700 rounded-2xl rounded-tr-sm px-4 py-3">
        <p className="text-slate-100 leading-relaxed">{message.content}</p>
      </div>
    </div>
  );
}