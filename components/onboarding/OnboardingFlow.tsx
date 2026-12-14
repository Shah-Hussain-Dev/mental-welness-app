'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Calendar,
  Check,
  ClipboardCheck,
  Clock,
  Heart,
  Lock,
  Shield,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { HowItWorksModal } from '@/components/shared/HowItWorksModal';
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
        <div className="min-h-screen bg-[#ece5de] flex flex-col items-center justify-center p-6">
          <div className="max-w-md w-full space-y-8">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="relative mx-auto w-44 h-44"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#ffb757]/25 to-[#ddc4af]/25 rounded-full blur-3xl" />
              <div className="relative w-full h-full flex items-center justify-center">
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute"
                >
                  <Heart className="w-20 h-20 text-[#ffb757]" fill="#ffb757" strokeWidth={1.5} />
                </motion.div>
                <motion.div
                  animate={{ y: [0, 8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                  className="absolute left-10 top-6"
                >
                  <ClipboardCheck className="w-11 h-11 text-[#8d654c]/60" strokeWidth={1.5} />
                </motion.div>
                <motion.div
                  animate={{ rotate: [0, 180, 360], scale: [1, 1.15, 1] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                  className="absolute right-10 bottom-6"
                >
                  <Sparkles className="w-10 h-10 text-[#ffb757]/75" strokeWidth={1.5} />
                </motion.div>
              </div>
            </motion.div>

            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.45 }}
              className="text-center space-y-3"
            >
              <h1 className="text-4xl font-bold text-[#8d654c] text-balance">
                Welcome to MindCheck
              </h1>
              <p className="text-base text-[#8d654c]/75 leading-relaxed px-2">
                A gentle space to track your mood and stress patterns, notice what matters, and take
                care of yourself.
              </p>
            </motion.div>

            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.45 }}
              className="space-y-3 bg-white/60 rounded-2xl p-5"
            >
              {[
                'Quick, thoughtful check-ins',
                'Track patterns over time',
                'Supportive, judgment-free space',
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm text-[#8d654c]/85">
                  <Check className="w-4 h-4 text-[#ffb757] flex-shrink-0" strokeWidth={2.5} />
                  <span>{item}</span>
                </div>
              ))}
            </motion.div>

            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.45 }}
              className="space-y-3"
            >
              <button
                type="button"
                onClick={() => setStep('privacy')}
                className="w-full min-h-[52px] py-4 bg-[#ffb757] text-white rounded-2xl font-semibold text-lg shadow-lg shadow-[#ffb757]/25 active:scale-[0.98] transition-transform"
              >
                Get Started
              </button>
              <button
                type="button"
                onClick={() => setShowLearnMore(true)}
                className="w-full min-h-[44px] py-2.5 text-[#8d654c]/65 font-medium hover:text-[#8d654c] transition-colors"
              >
                Learn how this works
              </button>
              <button
                type="button"
                onClick={onComplete}
                className="w-full min-h-[40px] py-2 text-xs text-[#8d654c]/50 font-medium hover:text-[#8d654c] transition-colors"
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
      <div className="min-h-screen bg-[#ece5de] p-6 overflow-y-auto relative">
        <button
          type="button"
          onClick={() => setStep('welcome')}
          aria-label="Go back"
          className="w-11 h-11 bg-white/70 rounded-full flex items-center justify-center text-[#8d654c] hover:bg-white transition-colors active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="max-w-md mx-auto pt-4 pb-12 space-y-6">
          <div className="text-center space-y-3">
            <div className="mx-auto w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm">
              <Shield className="w-8 h-8 text-[#ffb757]" strokeWidth={2} />
            </div>
            <h1 className="text-3xl font-semibold text-[#8d654c] text-balance">Before We Begin</h1>
            <p className="text-[#8d654c]/70">A few important things to know</p>
          </div>

          <div className="bg-[#ffb757]/10 border-2 border-[#ffb757]/30 rounded-2xl p-4">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-[#ffb757] flex-shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h3 className="font-semibold text-[#8d654c]">This is a self-check tool</h3>
                <p className="text-sm text-[#8d654c]/80 leading-relaxed">
                  MindCheck helps you notice patterns in your mood and stress. It is{' '}
                  <strong>not a diagnostic tool</strong> and cannot replace professional mental
                  health support.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/65 rounded-2xl p-5 space-y-4">
            <div className="flex gap-3">
              <Lock className="w-5 h-5 text-[#8d654c] flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-[#8d654c] mb-1">Your privacy matters</h4>
                <p className="text-sm text-[#8d654c]/70 leading-relaxed">
                  All data is stored securely on your device. We don&apos;t share your information
                  with anyone.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Heart className="w-5 h-5 text-[#8d654c] flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-[#8d654c] mb-1">Support is available</h4>
                <p className="text-sm text-[#8d654c]/70 leading-relaxed">
                  If you&apos;re in crisis or need immediate help, we&apos;ll connect you with
                  support resources.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Sliders className="w-5 h-5 text-[#8d654c] flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-[#8d654c] mb-1">You&apos;re in control</h4>
                <p className="text-sm text-[#8d654c]/70 leading-relaxed">
                  Check in as often as feels right for you. Skip questions if needed. There&apos;s
                  no pressure.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/65 rounded-2xl p-5">
            <button
              type="button"
              onClick={() => setAcceptedPrivacy(!acceptedPrivacy)}
              className="flex items-start gap-3 w-full text-left min-h-[44px]"
            >
              <div
                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                  acceptedPrivacy
                    ? 'bg-[#ffb757] border-[#ffb757]'
                    : 'border-[#8d654c]/30 bg-white/50'
                }`}
              >
                {acceptedPrivacy && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
              </div>
              <span className="text-sm text-[#8d654c]/85 leading-relaxed">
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
                ? 'bg-[#ffb757] text-white shadow-lg shadow-[#ffb757]/25 active:scale-[0.98]'
                : 'bg-[#8d654c]/10 text-[#8d654c]/35 cursor-not-allowed'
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
      <div className="min-h-screen bg-[#ece5de] p-6 overflow-y-auto">
        <button
          type="button"
          onClick={() => setStep('privacy')}
          aria-label="Go back"
          className="w-11 h-11 bg-white/70 rounded-full flex items-center justify-center text-[#8d654c] hover:bg-white transition-colors active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="max-w-md mx-auto pt-4 pb-12 space-y-6">
          <div className="text-center space-y-3">
            <div className="mx-auto w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm">
              <Calendar className="w-8 h-8 text-[#ffb757]" strokeWidth={2} />
            </div>
            <h1 className="text-3xl font-semibold text-[#8d654c]">Set Your Rhythm</h1>
            <p className="text-[#8d654c]/70">How often would you like to check in?</p>
          </div>

          <div className="space-y-2.5">
            <label className="text-sm font-semibold text-[#8d654c] flex items-center gap-2">
              <Calendar className="w-4 h-4" />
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
                    className={`w-full min-h-[60px] p-4 rounded-2xl flex items-center justify-between transition-all ${
                      active
                        ? 'bg-[#ffb757] text-white shadow-lg shadow-[#ffb757]/20'
                        : 'bg-white/65 text-[#8d654c] hover:bg-white/85'
                    }`}
                  >
                    <div className="text-left">
                      <div className="font-semibold">{freq.label}</div>
                      <div className={`text-sm ${active ? 'text-white/85' : 'text-[#8d654c]/60'}`}>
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
            <label className="text-sm font-semibold text-[#8d654c] flex items-center gap-2">
              <Clock className="w-4 h-4" />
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
                    className={`min-h-[84px] p-4 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all ${
                      active
                        ? 'bg-[#ffb757] text-white shadow-lg shadow-[#ffb757]/20'
                        : 'bg-white/65 text-[#8d654c] hover:bg-white/85'
                    }`}
                  >
                    <span className="text-2xl">{time.icon}</span>
                    <span className="text-sm font-medium">{time.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white/65 rounded-2xl p-5 space-y-3">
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
                <div className="w-10 h-10 bg-[#ffb757]/15 rounded-xl flex items-center justify-center">
                  <Bell className="w-5 h-5 text-[#ffb757]" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-[#8d654c]">Gentle reminders</div>
                  <div className="text-sm text-[#8d654c]/60">
                    {notifPermission === 'denied'
                      ? 'Notifications blocked in browser'
                      : 'Supportive nudges, no pressure'}
                  </div>
                </div>
              </div>
              <div
                className={`w-14 h-8 rounded-full p-1 transition-all ${
                  prefs.reminders && notifPermission !== 'denied'
                    ? 'bg-[#ffb757]'
                    : 'bg-[#8d654c]/20'
                }`}
              >
                <div
                  className={`w-6 h-6 bg-white rounded-full transition-transform ${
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
            className="w-full min-h-[52px] py-4 bg-[#ffb757] text-white rounded-2xl font-semibold text-lg shadow-lg shadow-[#ffb757]/20 active:scale-[0.98] transition-transform"
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#ece5de] flex items-center justify-center p-6 relative">
      <button
        type="button"
        onClick={() => setStep('preferences')}
        aria-label="Go back"
        className="absolute top-6 left-6 w-11 h-11 bg-white/70 rounded-full flex items-center justify-center text-[#8d654c] hover:bg-white transition-colors active:scale-95"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>

      <div className="max-w-md w-full space-y-7 pt-8">
        <div className="text-center">
          <div className="mx-auto w-24 h-24 bg-gradient-to-br from-[#ffb757] to-[#ffb757]/75 rounded-full flex items-center justify-center shadow-lg">
            <Sparkles className="w-12 h-12 text-white" strokeWidth={2} />
          </div>
        </div>

        <div className="text-center space-y-3">
          <h1 className="text-3xl font-semibold text-[#8d654c]">You&apos;re all set!</h1>
          <p className="text-base text-[#8d654c]/75 leading-relaxed px-4">
            Would you like to take your first check-in now? It takes about 5 minutes.
          </p>
        </div>

        <div className="bg-white/65 rounded-2xl p-5 space-y-3">
          <h3 className="font-semibold text-[#8d654c] text-center">What to expect:</h3>
          <div className="space-y-2 text-sm text-[#8d654c]/80">
            {[
              'A few questions about your recent mood and stress',
              'Quick, playful focus activities between sections',
              'A gentle summary to help you reflect',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#ffb757] flex-shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {prefs.reminders && notificationsSupported && !notifAttempted && (
          <button
            type="button"
            onClick={handleRequestNotifications}
            className="w-full min-h-[50px] py-3.5 bg-white/85 border-2 border-[#ffb757] text-[#8d654c] rounded-2xl font-semibold text-base active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
          >
            <Bell className="w-5 h-5 text-[#ffb757]" />
            <span>Allow Notifications</span>
          </button>
        )}

        {notifAttempted && (
          <div
            className={`text-center text-sm py-2.5 rounded-xl ${
              notifGranted ? 'text-green-700 bg-green-50' : 'text-[#8d654c]/70 bg-white/50'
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
            className="w-full min-h-[52px] py-4 bg-[#ffb757] text-white rounded-2xl font-semibold text-lg shadow-lg shadow-[#ffb757]/20 active:scale-[0.98] transition-transform"
          >
            Start Check-in
          </button>
          <button
            type="button"
            onClick={onComplete}
            className="w-full min-h-[44px] py-3 text-[#8d654c]/65 font-medium hover:text-[#8d654c] transition-colors"
          >
            Explore Home First
          </button>
        </div>
      </div>
    </div>
  );
}
