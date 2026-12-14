'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { CheckInFlow, type FlowStage } from '@/components/checkin/CheckInFlow';
import { DayLogFlow } from '@/components/daylog/DayLogFlow';
import { GamesHubScreen } from '@/components/games/GamesHubScreen';
import { HomeScreen } from '@/components/home/HomeScreen';
import { JournalEditor } from '@/components/journal/JournalEditor';
import { JournalEntriesScreen } from '@/components/journal/JournalEntriesScreen';
import { JournalEntryDetail } from '@/components/journal/JournalEntryDetail';
import { BottomNav } from '@/components/navigation/BottomNav';
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';
import { ProfileScreen } from '@/components/profile/ProfileScreen';
import { OfflineIndicator } from '@/components/pwa/OfflineIndicator';
import { ServiceWorkerRegister } from '@/components/pwa/ServiceWorkerRegister';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { TrendsScreen } from '@/components/trends/TrendsScreen';
import { STORAGE_KEYS } from '@/config/brand';
import {
  getOrCreateUserId,
  logAppError,
  readStorage,
  removeStorage,
  saveJournalEntry,
  writeStorage,
} from '@/lib/storage';
import type { AppTab, JournalEntry, JournalMedia } from '@/types/mindcheck';

type SubView =
  | null
  | 'games'
  | 'daylog'
  | 'journal-entries'
  | 'journal-editor'
  | 'journal-detail';

const emptySubscribe = () => () => {};

export default function YoloHealthWellnessPage() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [isOnboarded, setIsOnboarded] = useState<boolean>(() =>
    Boolean(readStorage<boolean>(STORAGE_KEYS.onboarded, false))
  );
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() =>
    Boolean(readStorage<boolean>(STORAGE_KEYS.darkMode, false))
  );
  const [currentTab, setCurrentTab] = useState<AppTab>('home');
  const [checkInStage, setCheckInStage] = useState<FlowStage>('selector');
  const [subView, setSubView] = useState<SubView>(null);
  const [selectedJournalEntry, setSelectedJournalEntry] = useState<JournalEntry | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      logAppError('js', event.message || 'Unhandled error', event.error?.stack);
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      logAppError('js', String(event.reason || 'Unhandled promise rejection'));
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);

  const handleToggleDarkMode = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    writeStorage(STORAGE_KEYS.darkMode, next);
    document.documentElement.classList.toggle('dark', next);
  };

  const handleCompleteOnboarding = (startCheckIn = false) => {
    writeStorage(STORAGE_KEYS.onboarded, true);
    setIsOnboarded(true);
    setSubView(null);
    setCheckInStage('selector');
    setCurrentTab(startCheckIn ? 'checkin' : 'home');
  };

  const handleLogout = () => {
    removeStorage(STORAGE_KEYS.onboarded);
    setIsOnboarded(false);
    setSubView(null);
    setCheckInStage('selector');
    setCurrentTab('home');
  };

  const handleSaveStandaloneJournal = (
    entry: string,
    hashtags: string[],
    emotions: string[],
    media: JournalMedia | null,
    prompt: string | null,
    moodIntensities: Record<string, number>
  ) => {
    saveJournalEntry({
      id: `journal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      entry,
      emotions,
      hashtags,
      moodIntensities,
      media,
      prompt,
      checkin_type: 'individual',
      timestamp: Date.now(),
      date: new Date().toISOString().split('T')[0],
      userId: getOrCreateUserId(),
    });
    setSubView('journal-entries');
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#f4f8fa] dark:bg-[#0b161b] flex flex-col items-center justify-center gap-4">
        <BrandLogo size="md" priority />
        <div className="w-8 h-8 rounded-full border-2 border-[#1677b3] border-t-transparent animate-spin" />
      </div>
    );
  }

  const showBottomNav =
    currentTab !== 'checkin' || checkInStage === 'selector' || checkInStage === 'complete';

  return (
    <>
      <ServiceWorkerRegister />
      <OfflineIndicator />

      {!isOnboarded ? (
        <OnboardingFlow
          onComplete={() => handleCompleteOnboarding(false)}
          onStartCheckIn={() => handleCompleteOnboarding(true)}
        />
      ) : subView === 'games' ? (
        <GamesHubScreen isDarkMode={isDarkMode} onBack={() => setSubView(null)} />
      ) : subView === 'daylog' ? (
        <DayLogFlow
          isDarkMode={isDarkMode}
          onComplete={() => setSubView(null)}
          onSkip={() => setSubView(null)}
        />
      ) : subView === 'journal-entries' ? (
        <JournalEntriesScreen
          isDarkMode={isDarkMode}
          onBack={() => setSubView(null)}
          onViewEntry={(entry) => {
            setSelectedJournalEntry(entry);
            setSubView('journal-detail');
          }}
          onStartNewEntry={() => setSubView('journal-editor')}
        />
      ) : subView === 'journal-editor' ? (
        <JournalEditor
          isDarkMode={isDarkMode}
          isStandalone
          onBack={() => setSubView('journal-entries')}
          onSkip={() => setSubView('journal-entries')}
          onViewEntries={() => setSubView('journal-entries')}
          onComplete={handleSaveStandaloneJournal}
        />
      ) : subView === 'journal-detail' && selectedJournalEntry ? (
        <JournalEntryDetail
          entry={selectedJournalEntry}
          isDarkMode={isDarkMode}
          onBack={() => setSubView('journal-entries')}
        />
      ) : (
        <>
          {currentTab === 'home' && (
            <HomeScreen
              isDarkMode={isDarkMode}
              onStartCheckIn={() => {
                setCheckInStage('selector');
                setCurrentTab('checkin');
              }}
              onNavigateToGames={() => setSubView('games')}
              onOpenDailyCheckIn={() => setSubView('daylog')}
              onOpenJournalEntries={() => setSubView('journal-entries')}
              onNavigateToTrends={() => setCurrentTab('trends')}
            />
          )}

          {currentTab === 'checkin' && (
            <CheckInFlow
              isDarkMode={isDarkMode}
              onComplete={() => {
                setCheckInStage('selector');
                setCurrentTab('trends');
              }}
              onCancel={() => {
                setCheckInStage('selector');
                setCurrentTab('home');
              }}
              onStageChange={setCheckInStage}
              onNavigateToJournal={() => {
                setCheckInStage('selector');
                setCurrentTab('home');
                setSubView('journal-entries');
              }}
              onNavigateToDayLog={() => {
                setCheckInStage('selector');
                setCurrentTab('home');
                setSubView('daylog');
              }}
            />
          )}

          {currentTab === 'trends' && (
            <TrendsScreen
              isDarkMode={isDarkMode}
              onBack={() => setCurrentTab('home')}
            />
          )}

          {currentTab === 'profile' && (
            <ProfileScreen
              isDarkMode={isDarkMode}
              onToggleDarkMode={handleToggleDarkMode}
              onLogout={handleLogout}
            />
          )}

          {showBottomNav && (
            <BottomNav
              currentTab={currentTab}
              onTabChange={(tab) => {
                setSubView(null);
                setCheckInStage('selector');
                setCurrentTab(tab);
              }}
              isDarkMode={isDarkMode}
            />
          )}
        </>
      )}
    </>
  );
}
