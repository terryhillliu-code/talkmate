'use client';

import { Message } from '@/lib/types';

interface UserBubbleProps {
  message: Message;
}

export function UserBubble({ message }: UserBubbleProps) {
  return (
    <div className="self-end max-w-[80%]">
      <div className="bg-indigo-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-md">
        <p className="leading-relaxed">{message.content}</p>
      </div>
    </div>
  );
}