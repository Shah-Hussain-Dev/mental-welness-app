'use client';

import React from 'react';
import { ClipboardList, Home, TrendingUp, User } from 'lucide-react';
import type { AppTab } from '@/types/mindcheck';

interface BottomNavProps {
  currentTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  isDarkMode: boolean;
}

const NAV_ITEMS: Array<{ id: AppTab; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'checkin', label: 'Check-in', icon: ClipboardList },
  { id: 'trends', label: 'Trends', icon: TrendingUp },
  { id: 'profile', label: 'Profile', icon: User },
];

export function BottomNav({ currentTab, onTabChange, isDarkMode }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className={`fixed bottom-0 left-0 right-0 z-40 ${
        isDarkMode
          ? 'bg-[#2a2218]/95 border-[#ffb757]/15'
          : 'bg-white/95 border-[#ddc4af]/30'
      } backdrop-blur-md border-t`}
    >
      <div className="max-w-3xl mx-auto grid grid-cols-4 items-center px-2 py-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className="min-h-[48px] flex flex-col items-center justify-center gap-1 py-1.5 px-2 transition-all active:scale-95 whitespace-nowrap"
            >
              <Icon
                className={`w-5 h-5 transition-colors ${
                  isActive
                    ? 'text-[#ffb757]'
                    : isDarkMode
                    ? 'text-[#ece5de]/45'
                    : 'text-[#8d654c]/45'
                }`}
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span
                className={`text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'text-[#ffb757]'
                    : isDarkMode
                    ? 'text-[#ece5de]/50'
                    : 'text-[#8d654c]/50'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
