'use client';

import { Message } from '@/lib/types';

interface UserBubbleProps {
  message: Message;
}

export function UserBubble({ message }: UserBubbleProps) {
  return (
    <div className="self-end max-w-[80%]">
      <div className="bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-lg shadow-purple-500/20">
        <p className="leading-relaxed">{message.content}</p>
      </div>
    </div>
  );
}