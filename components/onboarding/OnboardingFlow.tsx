'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Calendar,
  Check,
  Clock,
  HeartPulse,
  Lock,
  Shield,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { HowItWorksModal } from '@/components/shared/HowItWorksModal';
import { BRAND_CONFIG } from '@/config/brand';
import { computeNextNotificationAt, getPreferences, savePreferences } from '@/lib/storage';
import type { ReminderFrequency, ReminderPreferences, TimePreference } from '@/types/mindcheck';

interface OnboardingFlowProps {
  onComplete: () => void;
  onStartCheckIn: () => void;
}

type OnboardingStep = 'welcome' | 'privacy' | 'preferences' | 'ready';

export function OnboardingFlow({ onComplete, onStartCheckIn }: OnboardingFlowProps) {
  const [step, setStep] = useState<OnboardingStep>('welcome');
  const [showLearnMore, setShowLearnMore] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [prefs, setPrefs] = useState<ReminderPreferences>(() => getPreferences());
  const [notifAttempted, setNotifAttempted] = useState(false);
  const [notifGranted, setNotifGranted] = useState(false);

  const notificationsSupported =
    typeof window !== 'undefined' && 'Notification' in window;
  const notifPermission = notificationsSupported ? Notification.permission : 'default';

  const handleContinuePrefs = () => {
    const updated: ReminderPreferences = {
      ...prefs,
      nextNotificationAt:
        prefs.reminders && notifPermission === 'granted'
          ? computeNextNotificationAt(prefs)
          : null,
    };
    savePreferences(updated);
    setStep('ready');
  };

  const handleRequestNotifications = async () => {
    if (!notificationsSupported) return;
    try {
      const result = await Notification.requestPermission();
      setNotifAttempted(true);
      setNotifGranted(result === 'granted');
      if (result === 'granted') {
        const updated: ReminderPreferences = {
          ...prefs,
          reminders: true,
          nextNotificationAt: computeNextNotificationAt({ ...prefs, reminders: true }),
        };
        setPrefs(updated);
        savePreferences(updated);
      }
    } catch {
      setNotifAttempted(true);
      setNotifGranted(false);
    }
  };

  if (step === 'welcome') {
    return (
      <>
        <div className="min-h-screen bg-gradient-to-b from-[#f4f8fa] via-[#f4f8fa] to-[#e6f2f8] flex flex-col items-center justify-center p-6">
          <div className="max-w-md w-full space-y-7">
            <motion.div
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.45 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="bg-white/95 border border-[#dce7ee] rounded-3xl px-6 py-4 shadow-sm">
                <BrandLogo size="lg" priority showLabel={false} />
              </div>

              <div className="relative w-28 h-24 flex items-center justify-center">
                <div className="absolute inset-0 bg-gradient-to-br from-[#1677b3]/20 to-[#74a43b]/20 rounded-full blur-2xl" />
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-[#1677b3] to-[#126396] flex items-center justify-center shadow-lg shadow-[#1677b3]/25"
                >
                  <HeartPulse className="w-9 h-9 text-white" strokeWidth={1.8} />
                </motion.div>
              </div>
            </motion.div>

            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.45 }}
              className="text-center space-y-2.5"
            >
              <h1 className="text-3xl sm:text-4xl font-bold text-[#133447] text-balance tracking-tight">
                {BRAND_CONFIG.copy.welcomeTitle}
              </h1>
              <p className="text-base text-[#567282] leading-relaxed px-2">
                {BRAND_CONFIG.copy.welcomeSubtitle}
              </p>
            </motion.div>

            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.45 }}
              className="space-y-3 bg-white border border-[#dce7ee] rounded-2xl p-5 shadow-sm"
            >
              {[
                'Thoughtful, clinically validated wellness check-ins',
                'Interactive mood, stress, and cognitive trend tracking',
                'Private, calm space stored securely on your device',
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm text-[#133447]">
                  <span className="w-5 h-5 rounded-full bg-[#eef6e5] flex items-center justify-center flex-shrink-0">
                    <Check className="w-3.5 h-3.5 text-[#74a43b]" strokeWidth={2.8} />
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </motion.div>

            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.45, duration: 0.45 }}
              className="space-y-2.5"
            >
              <button
                type="button"
                onClick={() => setStep('privacy')}
                className="w-full min-h-[52px] py-4 bg-[#1677b3] hover:bg-[#126396] text-white rounded-2xl font-semibold text-lg shadow-lg shadow-[#1677b3]/25 active:scale-[0.98] transition-all"
              >
                Get Started
              </button>
              <button
                type="button"
                onClick={() => setShowLearnMore(true)}
                className="w-full min-h-[44px] py-2.5 text-[#1677b3] font-medium hover:text-[#126396] transition-colors"
              >
                Learn how this works
              </button>
              <button
                type="button"
                onClick={onComplete}
                className="w-full min-h-[40px] py-2 text-xs text-[#567282] font-medium hover:text-[#133447] transition-colors"
              >
                Skip intro &amp; explore app
              </button>
            </motion.div>
          </div>
        </div>
        {showLearnMore && <HowItWorksModal onClose={() => setShowLearnMore(false)} />}
      </>
    );
  }

  if (step === 'privacy') {
    return (
      <div className="min-h-screen bg-[#f4f8fa] p-6 overflow-y-auto relative">
        <button
          type="button"
          onClick={() => setStep('welcome')}
          aria-label="Go back"
          className="w-11 h-11 bg-white border border-[#dce7ee] rounded-full flex items-center justify-center text-[#133447] hover:bg-[#eaf2f6] transition-colors active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="max-w-md mx-auto pt-4 pb-12 space-y-6">
          <div className="text-center space-y-3">
            <div className="mx-auto w-16 h-16 bg-white border border-[#dce7ee] rounded-2xl flex items-center justify-center shadow-sm">
              <Shield className="w-8 h-8 text-[#1677b3]" strokeWidth={2} />
            </div>
            <h1 className="text-3xl font-semibold text-[#133447] text-balance">Before We Begin</h1>
            <p className="text-[#567282]">A few important things to know</p>
          </div>

          <div className="bg-[#e6f2f8] border border-[#1677b3]/25 rounded-2xl p-4">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-[#1677b3] flex-shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h3 className="font-semibold text-[#133447]">
                  {BRAND_CONFIG.copy.selfCheckHeading}
                </h3>
                <p className="text-sm text-[#133447]/85 leading-relaxed">
                  {BRAND_CONFIG.copy.selfCheckBody}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#dce7ee] rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex gap-3">
              <Lock className="w-5 h-5 text-[#1677b3] flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-[#133447] mb-1">Your privacy matters</h4>
                <p className="text-sm text-[#567282] leading-relaxed">
                  All data is stored securely on your device. We don&apos;t share your personal
                  information with anyone.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <HeartPulse className="w-5 h-5 text-[#74a43b] flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-[#133447] mb-1">Support is available</h4>
                <p className="text-sm text-[#567282] leading-relaxed">
                  If you&apos;re in crisis or need immediate help, we&apos;ll connect you with
                  trusted care and helpline resources.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Sliders className="w-5 h-5 text-[#1677b3] flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-[#133447] mb-1">You&apos;re in control</h4>
                <p className="text-sm text-[#567282] leading-relaxed">
                  Check in at your own pace. Skip prompts if needed. There&apos;s never any
                  pressure.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#dce7ee] rounded-2xl p-5 shadow-sm">
            <button
              type="button"
              onClick={() => setAcceptedPrivacy(!acceptedPrivacy)}
              className="flex items-start gap-3 w-full text-left min-h-[44px]"
            >
              <div
                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                  acceptedPrivacy
                    ? 'bg-[#1677b3] border-[#1677b3]'
                    : 'border-[#567282]/35 bg-[#f4f8fa]'
                }`}
              >
                {acceptedPrivacy && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
              </div>
              <span className="text-sm text-[#133447] leading-relaxed">
                I understand this is a self-reflection tool, not a diagnostic service. If I&apos;m
                experiencing a crisis, I&apos;ll seek immediate professional support.
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setStep('preferences')}
            disabled={!acceptedPrivacy}
            className={`w-full min-h-[52px] py-4 rounded-2xl font-semibold text-lg transition-all ${
              acceptedPrivacy
                ? 'bg-[#1677b3] hover:bg-[#126396] text-white shadow-lg shadow-[#1677b3]/25 active:scale-[0.98]'
                : 'bg-[#dce7ee] text-[#567282]/50 cursor-not-allowed'
            }`}
          >
            I Understand, Continue
          </button>
        </div>
      </div>
    );
  }

  if (step === 'preferences') {
    const frequencies: Array<{ value: ReminderFrequency; label: string; desc: string }> = [
      { value: 'weekly', label: 'Weekly', desc: 'Once a week' },
      { value: 'twice-weekly', label: 'Twice a week', desc: 'Every 3–4 days' },
      { value: 'monthly', label: 'Monthly', desc: 'Once a month' },
    ];
    const times: Array<{ value: TimePreference; label: string; icon: string }> = [
      { value: 'morning', label: 'Morning', icon: '🌅' },
      { value: 'afternoon', label: 'Afternoon', icon: '☀️' },
      { value: 'night', label: 'Evening', icon: '🌙' },
    ];

    return (
      <div className="min-h-screen bg-[#f4f8fa] p-6 overflow-y-auto">
        <button
          type="button"
          onClick={() => setStep('privacy')}
          aria-label="Go back"
          className="w-11 h-11 bg-white border border-[#dce7ee] rounded-full flex items-center justify-center text-[#133447] hover:bg-[#eaf2f6] transition-colors active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="max-w-md mx-auto pt-4 pb-12 space-y-6">
          <div className="text-center space-y-3">
            <div className="mx-auto w-16 h-16 bg-white border border-[#dce7ee] rounded-2xl flex items-center justify-center shadow-sm">
              <Calendar className="w-8 h-8 text-[#1677b3]" strokeWidth={2} />
            </div>
            <h1 className="text-3xl font-semibold text-[#133447]">Set Your Rhythm</h1>
            <p className="text-[#567282]">How often would you like to check in?</p>
          </div>

          <div className="space-y-2.5">
            <label className="text-sm font-semibold text-[#133447] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#1677b3]" />
              <span>Check-in Frequency</span>
            </label>
            <div className="space-y-2">
              {frequencies.map((freq) => {
                const active = prefs.frequency === freq.value;
                return (
                  <button
                    key={freq.value}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, frequency: freq.value })}
                    className={`w-full min-h-[60px] p-4 rounded-2xl flex items-center justify-between transition-all border ${
                      active
                        ? 'bg-[#1677b3] border-[#1677b3] text-white shadow-lg shadow-[#1677b3]/20'
                        : 'bg-white border-[#dce7ee] text-[#133447] hover:bg-[#eaf2f6]/60'
                    }`}
                  >
                    <div className="text-left">
                      <div className="font-semibold">{freq.label}</div>
                      <div className={`text-sm ${active ? 'text-white/85' : 'text-[#567282]'}`}>
                        {freq.desc}
                      </div>
                    </div>
                    {active && <Check className="w-5 h-5" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="text-sm font-semibold text-[#133447] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#1677b3]" />
              <span>Preferred Time</span>
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {times.map((time) => {
                const active = prefs.timePreference === time.value;
                return (
                  <button
                    key={time.value}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, timePreference: time.value })}
                    className={`min-h-[84px] p-4 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all border ${
                      active
                        ? 'bg-[#1677b3] border-[#1677b3] text-white shadow-lg shadow-[#1677b3]/20'
                        : 'bg-white border-[#dce7ee] text-[#133447] hover:bg-[#eaf2f6]/60'
                    }`}
                  >
                    <span className="text-2xl">{time.icon}</span>
                    <span className="text-sm font-medium">{time.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-[#dce7ee] rounded-2xl p-5 space-y-3 shadow-sm">
            <button
              type="button"
              onClick={() =>
                notificationsSupported &&
                notifPermission !== 'denied' &&
                setPrefs({ ...prefs, reminders: !prefs.reminders })
              }
              disabled={!notificationsSupported || notifPermission === 'denied'}
              className="w-full min-h-[48px] flex items-center justify-between disabled:opacity-60"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#e6f2f8] rounded-xl flex items-center justify-center">
                  <Bell className="w-5 h-5 text-[#1677b3]" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-[#133447]">Gentle reminders</div>
                  <div className="text-sm text-[#567282]">
                    {notifPermission === 'denied'
                      ? 'Notifications blocked in browser'
                      : 'Supportive nudges, no pressure'}
                  </div>
                </div>
              </div>
              <div
                className={`w-14 h-8 rounded-full p-1 transition-all ${
                  prefs.reminders && notifPermission !== 'denied'
                    ? 'bg-[#74a43b]'
                    : 'bg-[#dce7ee]'
                }`}
              >
                <div
                  className={`w-6 h-6 bg-white rounded-full shadow-sm transition-transform ${
                    prefs.reminders && notifPermission !== 'denied'
                      ? 'translate-x-6'
                      : 'translate-x-0'
                  }`}
                />
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={handleContinuePrefs}
            className="w-full min-h-[52px] py-4 bg-[#1677b3] hover:bg-[#126396] text-white rounded-2xl font-semibold text-lg shadow-lg shadow-[#1677b3]/20 active:scale-[0.98] transition-all"
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f8fa] flex items-center justify-center p-6 relative">
      <button
        type="button"
        onClick={() => setStep('preferences')}
        aria-label="Go back"
        className="absolute top-6 left-6 w-11 h-11 bg-white border border-[#dce7ee] rounded-full flex items-center justify-center text-[#133447] hover:bg-[#eaf2f6] transition-colors active:scale-95"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>

      <div className="max-w-md w-full space-y-7 pt-8">
        <div className="text-center">
          <div className="mx-auto w-24 h-24 bg-gradient-to-br from-[#1677b3] to-[#74a43b] rounded-full flex items-center justify-center shadow-lg shadow-[#1677b3]/25">
            <Sparkles className="w-12 h-12 text-white" strokeWidth={2} />
          </div>
        </div>

        <div className="text-center space-y-3">
          <h1 className="text-3xl font-semibold text-[#133447]">You&apos;re all set!</h1>
          <p className="text-base text-[#567282] leading-relaxed px-4">
            Would you like to take your first wellness check-in now? It takes about 5 minutes.
          </p>
        </div>

        <div className="bg-white border border-[#dce7ee] rounded-2xl p-5 space-y-3 shadow-sm">
          <h3 className="font-semibold text-[#133447] text-center">What to expect:</h3>
          <div className="space-y-2 text-sm text-[#567282]">
            {[
              'A few questions about your recent mood and stress',
              'Quick, playful cognitive focus activities between sections',
              'A gentle summary to help you reflect',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#74a43b] flex-shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {prefs.reminders && notificationsSupported && !notifAttempted && (
          <button
            type="button"
            onClick={handleRequestNotifications}
            className="w-full min-h-[50px] py-3.5 bg-white border-2 border-[#1677b3] text-[#1677b3] rounded-2xl font-semibold text-base active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
          >
            <Bell className="w-5 h-5 text-[#1677b3]" />
            <span>Allow Notifications</span>
          </button>
        )}

        {notifAttempted && (
          <div
            className={`text-center text-sm py-2.5 rounded-xl ${
              notifGranted ? 'text-[#547c27] bg-[#eef6e5]' : 'text-[#567282] bg-white border border-[#dce7ee]'
            }`}
          >
            {notifGranted
              ? 'Notifications enabled'
              : 'Notifications not enabled — you can change this in Profile later'}
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              onComplete();
              onStartCheckIn();
            }}
            className="w-full min-h-[52px] py-4 bg-[#1677b3] hover:bg-[#126396] text-white rounded-2xl font-semibold text-lg shadow-lg shadow-[#1677b3]/20 active:scale-[0.98] transition-all"
          >
            Start Check-in
          </button>
          <button
            type="button"
            onClick={onComplete}
            className="w-full min-h-[44px] py-3 text-[#567282] font-medium hover:text-[#133447] transition-colors"
          >
            Explore Home First
          </button>
        </div>
      </div>
    </div>
  );
}
