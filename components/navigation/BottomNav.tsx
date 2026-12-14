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
          ? 'bg-[#0c1b22]/95 border-[#1e3947]'
          : 'bg-white/95 border-[#d0e3ee]'
      } backdrop-blur-md border-t shadow-[0_-6px_24px_rgba(22,119,179,0.08)]`}
    >
      <div className="max-w-3xl mx-auto grid grid-cols-4 items-center px-3 py-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className="min-h-[52px] flex flex-col items-center justify-center gap-1 py-1 px-2 transition-all active:scale-95 whitespace-nowrap"
            >
              <div
                className={`px-4 py-1.5 rounded-full transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#1677b3] to-[#138bb0] text-white shadow-sm shadow-[#1677b3]/25'
                    : isDarkMode
                    ? 'bg-transparent text-[#98b8c8]/75'
                    : 'bg-transparent text-[#4b6b7d]/80'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 2} />
              </div>
              <span
                className={`text-[11px] transition-colors ${
                  isActive
                    ? isDarkMode
                      ? 'font-bold text-[#3ea3df]'
                      : 'font-bold text-[#1677b3]'
                    : isDarkMode
                    ? 'font-medium text-[#98b8c8]/75'
                    : 'font-medium text-[#4b6b7d]'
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
