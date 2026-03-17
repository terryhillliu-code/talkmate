"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/chat", label: "聊天", icon: "💬" },
  { href: "/challenge", label: "挑战", icon: "🎯" },
  { href: "/settings", label: "设置", icon: "⚙️" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="flex-none w-full bg-white/70 backdrop-blur-xl border-t border-purple-100 shadow-[0_-4px_20px_rgba(168,85,247,0.15)]">
      <div className="flex justify-around items-center h-14 pb-[env(safe-area-inset-bottom)]">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || pathname.startsWith(tab.href + "/");
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center py-1 px-4 transition-all ${
                isActive
                  ? "text-purple-600 drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]"
                  : "text-slate-400 hover:text-purple-400"
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="text-xs mt-0.5">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}