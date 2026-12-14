'use client';

import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bold,
  BookOpen,
  Check,
  ChevronRight,
  Hash,
  Image as ImageIcon,
  Italic,
  List,
  ListOrdered,
  Plus,
  RefreshCw,
  Video,
  X,
} from 'lucide-react';
import { BackButton } from '@/components/shared/BackButton';
import { STORAGE_KEYS } from '@/config/brand';
import {
  DEFAULT_EMOTIONS,
  getCustomEmotions,
  getNextJournalPrompt,
  suggestEmotionEmoji,
} from '@/lib/journal';
import { readStorage, writeStorage } from '@/lib/storage';
import type { CustomEmotion, JournalMedia } from '@/types/mindcheck';

interface JournalEditorProps {
  onComplete: (
    entry: string,
    hashtags: string[],
    emotions: string[],
    media: JournalMedia | null,
    prompt: string | null,
    moodIntensities: Record<string, number>
  ) => void;
  onSkip: () => void;
  isDarkMode?: boolean;
  onBack?: () => void;
  isStandalone?: boolean;
  onViewEntries?: () => void;
}

function compressImage(file: File, maxWidth = 800, quality = 0.65): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

export function JournalEditor({
  onComplete,
  onSkip,
  isDarkMode = false,
  onBack,
  isStandalone = false,
  onViewEntries,
}: JournalEditorProps) {
  const [text, setText] = useState('');
  const [prompt, setPrompt] = useState<string>(() => getNextJournalPrompt());
  const [showPrompt, setShowPrompt] = useState(true);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [recentTags] = useState<string[]>(() => {
    const counts = readStorage<Record<string, number>>(STORAGE_KEYS.hashtagCount, {});
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag]) => tag);
  });
  const [showTagDropdown, setShowTagDropdown] = useState(false);

  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [customEmotions, setCustomEmotions] = useState<CustomEmotion[]>(() => getCustomEmotions());
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmoji, setCustomEmoji] = useState('😊');
  const [moodIntensities, setMoodIntensities] = useState<Record<string, number>>({});
  const [media, setMedia] = useState<JournalMedia | null>(null);
  const [mediaError, setMediaError] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allEmotions = [...DEFAULT_EMOTIONS, ...customEmotions];

  const addHashtag = (raw: string) => {
    const clean = raw.toLowerCase().trim().replace(/^#/, '');
    if (clean && !hashtags.includes(clean)) {
      setHashtags((prev) => [...prev, clean]);
    }
    setTagInput('');
    setShowTagDropdown(false);
  };

  const toggleEmotion = (label: string) => {
    if (selectedEmotions.includes(label)) {
      setSelectedEmotions((prev) => prev.filter((e) => e !== label));
      const next = { ...moodIntensities };
      delete next[label];
      setMoodIntensities(next);
    } else {
      setSelectedEmotions((prev) => [...prev, label]);
      setMoodIntensities((prev) => ({ ...prev, [label]: prev[label] || 5 }));
    }
  };

  const handleAddCustomEmotion = () => {
    const trimmed = customName.trim();
    if (!trimmed) return;
    const entry: CustomEmotion = { emoji: customEmoji || '🙂', label: trimmed };
    const updated = [...customEmotions, entry];
    setCustomEmotions(updated);
    writeStorage(STORAGE_KEYS.customEmotions, updated);
    setSelectedEmotions((prev) => [...prev, entry.label]);
    setMoodIntensities((prev) => ({ ...prev, [entry.label]: 5 }));
    setCustomName('');
    setCustomEmoji('😊');
    setShowCustomForm(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setMediaError('');
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (file.type.includes('video')) {
        if (file.size > 2 * 1024 * 1024) {
          setMediaError('Video is too large. Please choose a clip under 2MB.');
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          setMedia({ type: 'video', url: reader.result as string });
        };
        reader.readAsDataURL(file);
      } else {
        const compressed = await compressImage(file);
        setMedia({ type: 'photo', url: compressed });
      }
    } catch {
      setMediaError('Could not process this file. Please try another.');
    }
  };

  const applyFormat = (fmt: 'bold' | 'italic' | 'bullet' | 'number') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = text.slice(start, end);
    const before = text.slice(0, start);
    const after = text.slice(end);

    let next = text;
    let cursor = end;

    if (fmt === 'bold') {
      const inner = selected || 'bold text';
      next = `${before}**${inner}**${after}`;
      cursor = start + 2 + inner.length;
    } else if (fmt === 'italic') {
      const inner = selected || 'italic text';
      next = `${before}*${inner}*${after}`;
      cursor = start + 1 + inner.length;
    } else if (fmt === 'bullet') {
      const prefix = before.length > 0 && !before.endsWith('\n') ? '\n• ' : '• ';
      next = `${before}${prefix}${selected}${after}`;
      cursor = start + prefix.length + selected.length;
    } else {
      const prefix = before.length > 0 && !before.endsWith('\n') ? '\n1. ' : '1. ';
      next = `${before}${prefix}${selected}${after}`;
      cursor = start + prefix.length + selected.length;
    }

    setText(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(cursor, cursor);
    }, 0);
  };

  const handleSaveClick = () => {
    if (!text.trim()) {
      onSkip();
      return;
    }
    setShowConfirmModal(true);
  };

  return (
    <div
      className={`min-h-screen ${
        isDarkMode ? 'bg-[#0b161b]' : 'bg-[#f4f8fa]'
      } flex items-center justify-center p-5 py-8 pb-24`}
    >
      <div className="max-w-lg w-full space-y-5 relative">
        <div className="flex items-center justify-between">
          {isStandalone && onBack ? (
            <BackButton onClick={onBack} isDarkMode={isDarkMode} />
          ) : (
            <div />
          )}
          {isStandalone && onViewEntries && (
            <button
              type="button"
              onClick={onViewEntries}
              aria-label="View saved entries"
              className={`min-h-[44px] px-4 rounded-full border flex items-center gap-2 text-sm font-medium active:scale-95 transition-transform shadow-sm whitespace-nowrap shrink-0 ${
                isDarkMode
                  ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6]'
                  : 'bg-white border-[#dce7ee] text-[#133447]'
              }`}
            >
              <BookOpen className="w-4 h-4 text-[#1677b3]" />
              <span>Saved Entries</span>
            </button>
          )}
        </div>

        <div className="text-center space-y-2.5">
          <div className="w-14 h-14 bg-gradient-to-br from-[#1677b3] to-[#126396] rounded-full flex items-center justify-center mx-auto shadow-md shadow-[#1677b3]/20">
            <BookOpen className="w-7 h-7 text-white" strokeWidth={2} />
          </div>
          {showPrompt ? (
            <>
              <h2
                className={`text-2xl font-semibold text-balance ${
                  isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                }`}
              >
                {prompt || 'How are you feeling today?'}
              </h2>
              <p className={`text-sm ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}>
                Take a moment to reflect
              </p>
              <div className="flex justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPrompt(getNextJournalPrompt())}
                  className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium flex items-center gap-2 active:scale-95 transition-transform whitespace-nowrap shrink-0 ${
                    isDarkMode
                      ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6]'
                      : 'bg-white border-[#dce7ee] text-[#133447]'
                  }`}
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Different Question</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPrompt(false)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium flex items-center gap-2 active:scale-95 transition-transform whitespace-nowrap shrink-0 ${
                    isDarkMode
                      ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6]'
                      : 'bg-white border-[#dce7ee] text-[#133447]'
                  }`}
                >
                  <X className="w-4 h-4" />
                  <span>Write Freely</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <h2
                className={`text-2xl font-semibold ${
                  isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                }`}
              >
                Free Writing
              </h2>
              <p className={`text-sm ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}>
                Express yourself freely
              </p>
              <button
                type="button"
                onClick={() => {
                  setPrompt(getNextJournalPrompt());
                  setShowPrompt(true);
                }}
                className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium inline-flex items-center gap-2 ${
                  isDarkMode
                    ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6]'
                    : 'bg-white border-[#dce7ee] text-[#133447]'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Get a Prompt</span>
              </button>
            </>
          )}
        </div>

        {/* Formatting Toolbar + Textarea */}
        <div className="space-y-2">
          <div
            className={`flex items-center gap-1 p-1.5 rounded-xl border ${
              isDarkMode
                ? 'bg-[#13222a] border-[#223a46]'
                : 'bg-white border-[#dce7ee]'
            }`}
          >
            {[
              { id: 'bold' as const, icon: Bold, label: 'Bold' },
              { id: 'italic' as const, icon: Italic, label: 'Italic' },
              { id: 'bullet' as const, icon: List, label: 'Bullet List' },
              { id: 'number' as const, icon: ListOrdered, label: 'Numbered List' },
            ].map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => applyFormat(btn.id)}
                  title={btn.label}
                  aria-label={btn.label}
                  className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-[#1677b3]/10 active:scale-95 transition-all ${
                    isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
            <div
              className={`flex-1 text-right pr-2 text-xs tabular-nums ${
                isDarkMode ? 'text-[#9eb7c4]/70' : 'text-[#567282]/70'
              }`}
            >
              {text.length} chars
            </div>
          </div>

          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share your thoughts..."
            className={`w-full h-44 p-4 rounded-2xl resize-none border focus:outline-none focus:ring-2 focus:ring-[#1677b3]/35 ${
              isDarkMode
                ? 'bg-[#13222a] text-[#eaf2f6] placeholder-[#9eb7c4]/50 border-[#223a46]'
                : 'bg-white text-[#133447] placeholder-[#567282]/50 border-[#dce7ee]'
            }`}
          />
        </div>

        {/* Hashtags */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <Hash
              className={`w-4 h-4 ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}
            />
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onFocus={() => setShowTagDropdown(true)}
              onBlur={() => setTimeout(() => setShowTagDropdown(false), 180)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && tagInput.trim()) {
                  e.preventDefault();
                  addHashtag(tagInput);
                }
              }}
              placeholder="Type hashtag and press Enter..."
              className={`flex-1 min-h-[44px] px-3.5 py-2 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#1677b3]/35 ${
                isDarkMode
                  ? 'bg-[#13222a] text-[#eaf2f6] placeholder-[#9eb7c4]/50 border-[#223a46]'
                  : 'bg-white text-[#133447] placeholder-[#567282]/50 border-[#dce7ee]'
              }`}
            />
          </div>

          {showTagDropdown && recentTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {recentTags
                .filter((t) => !hashtags.includes(t))
                .map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onMouseDown={() => addHashtag(tag)}
                    className={`min-h-[36px] px-3 py-1 rounded-xl border text-xs font-medium ${
                      isDarkMode
                        ? 'bg-[#13222a] border-[#223a46] text-[#9eb7c4]'
                        : 'bg-white border-[#dce7ee] text-[#567282]'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
            </div>
          )}

          {hashtags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {hashtags.map((tag) => (
                <div
                  key={tag}
                  className="bg-[#1677b3] text-white px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-semibold"
                >
                  <span>#{tag}</span>
                  <button
                    type="button"
                    onClick={() => setHashtags((prev) => prev.filter((t) => t !== tag))}
                    aria-label={`Remove ${tag}`}
                    className="hover:bg-white/20 rounded-full p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Emotions */}
        <div className="space-y-3">
          <p className={`text-sm font-medium ${isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'}`}>
            How are you feeling? (optional)
          </p>
          <div className="flex flex-wrap gap-2">
            {allEmotions.map((emo) => {
              const active = selectedEmotions.includes(emo.label);
              return (
                <button
                  key={emo.label}
                  type="button"
                  onClick={() => toggleEmotion(emo.label)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-sm font-medium transition-all active:scale-95 flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#1677b3] border-[#1677b3] text-white shadow-sm'
                      : isDarkMode
                      ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6] hover:bg-[#1a2f39]'
                      : 'bg-white border-[#dce7ee] text-[#133447] hover:bg-[#eaf2f6]'
                  }`}
                >
                  <span>{emo.emoji}</span>
                  <span>{emo.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowCustomForm(!showCustomForm)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-sm font-medium transition-all active:scale-95 flex items-center gap-1.5 ${
                isDarkMode
                  ? 'bg-[#13222a] border-[#223a46] text-[#9eb7c4] hover:bg-[#1a2f39]'
                  : 'bg-white border-[#dce7ee] text-[#567282] hover:bg-[#eaf2f6]'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Add custom</span>
            </button>
          </div>

          {showCustomForm && (
            <div
              className={`p-4 rounded-2xl border space-y-2.5 ${
                isDarkMode
                  ? 'bg-[#13222a] border-[#223a46]'
                  : 'bg-white border-[#dce7ee]'
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customEmoji}
                  onChange={(e) => setCustomEmoji(e.target.value)}
                  maxLength={2}
                  aria-label="Emotion emoji"
                  className={`w-14 min-h-[44px] px-2 py-2 rounded-xl text-center text-lg border ${
                    isDarkMode
                      ? 'bg-[#0b161b] text-[#eaf2f6] border-[#223a46]'
                      : 'bg-[#f4f8fa] text-[#133447] border-[#dce7ee]'
                  }`}
                />
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomName(val);
                    const matched = suggestEmotionEmoji(val);
                    if (matched) setCustomEmoji(matched);
                  }}
                  placeholder="Emotion name (e.g. Exhausted)"
                  className={`flex-1 min-h-[44px] px-3 py-2 rounded-xl text-sm border ${
                    isDarkMode
                      ? 'bg-[#0b161b] text-[#eaf2f6] border-[#223a46]'
                      : 'bg-[#f4f8fa] text-[#133447] border-[#dce7ee]'
                  }`}
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleAddCustomEmotion}
                  className="flex-1 min-h-[44px] bg-[#1677b3] text-white rounded-xl text-sm font-semibold"
                >
                  Add Emotion
                </button>
                <button
                  type="button"
                  onClick={() => setShowCustomForm(false)}
                  className={`flex-1 min-h-[44px] rounded-xl text-sm font-medium ${
                    isDarkMode ? 'bg-[#1a2f39] text-[#eaf2f6]' : 'bg-[#eaf2f6] text-[#133447]'
                  }`}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {selectedEmotions.length > 0 && (
            <div className="space-y-3 pt-1">
              <p className={`text-xs ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}>
                How intense are these feelings? (1–10)
              </p>
              {selectedEmotions.map((label) => {
                const emo = allEmotions.find((e) => e.label === label);
                const val = moodIntensities[label] || 5;
                const pct = ((val - 1) / 9) * 100;
                return (
                  <div
                    key={label}
                    className={`p-3.5 rounded-2xl border ${
                      isDarkMode
                        ? 'bg-[#13222a] border-[#223a46]'
                        : 'bg-white border-[#dce7ee]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`text-sm font-medium ${
                          isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                        }`}
                      >
                        {emo?.emoji} {label}
                      </span>
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'
                        }`}
                      >
                        {val}/10
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={val}
                      onChange={(e) =>
                        setMoodIntensities((prev) => ({
                          ...prev,
                          [label]: parseInt(e.target.value, 10),
                        }))
                      }
                      className="w-full wellness-slider cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #1677b3 0%, #1677b3 ${pct}%, ${
                          isDarkMode ? '#1a2f39' : '#dce7ee'
                        } ${pct}%, ${isDarkMode ? '#1a2f39' : '#dce7ee'} 100%)`,
                      }}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Media Attachment */}
        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            onChange={handleFileChange}
            className="hidden"
          />
          {media ? (
            <div
              className={`p-3.5 rounded-2xl border ${
                isDarkMode
                  ? 'bg-[#13222a] border-[#223a46]'
                  : 'bg-white border-[#dce7ee]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  {media.type === 'photo' ? (
                    <ImageIcon className="w-4 h-4 text-[#1677b3]" />
                  ) : (
                    <Video className="w-4 h-4 text-[#1677b3]" />
                  )}
                  <span className={isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'}>
                    {media.type === 'photo' ? 'Photo attached' : 'Video attached'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMedia(null)}
                  className="text-xs font-medium text-red-500 px-2 py-1"
                >
                  Remove
                </button>
              </div>
              {media.type === 'photo' && (
                <img
                  src={media.url}
                  alt="Journal attachment preview"
                  className="mt-3 w-full h-36 object-cover rounded-xl"
                />
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-all active:scale-95 ${
                isDarkMode
                  ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6] hover:bg-[#1a2f39]'
                  : 'bg-white border-[#dce7ee] text-[#133447] hover:bg-[#eaf2f6]'
              }`}
            >
              <ImageIcon className="w-4 h-4 text-[#1677b3]" />
              <span>Choose Photo/Video (optional)</span>
            </button>
          )}
          {mediaError && <p className="text-xs text-red-500">{mediaError}</p>}
        </div>

        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            onClick={handleSaveClick}
            className="w-full min-h-[52px] bg-gradient-to-r from-[#1677b3] to-[#126396] text-white py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[#1677b3]/20 active:scale-[0.98] transition-transform"
          >
            <span>{isStandalone ? 'Save Entry' : 'Continue'}</span>
            <ChevronRight className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onSkip}
            className={`w-full min-h-[44px] py-3 text-sm font-medium ${
              isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
            }`}
          >
            {isStandalone ? 'Cancel' : 'Skip for now'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showConfirmModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-6"
          >
            <motion.div
              initial={{ scale: 0.92, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 16 }}
              className={`max-w-sm w-full rounded-3xl p-7 shadow-2xl border ${
                isDarkMode
                  ? 'bg-[#13222a] border-[#223a46]'
                  : 'bg-white border-[#dce7ee]'
              }`}
            >
              <div className="w-16 h-16 bg-[#74a43b] rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                <Check className="w-8 h-8 text-white" strokeWidth={3} />
              </div>
              <h3
                className={`text-2xl font-semibold text-center mb-1 ${
                  isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                }`}
              >
                Entry Saved!
              </h3>
              <p
                className={`text-sm text-center mb-4 ${
                  isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                }`}
              >
                Your thoughts have been recorded
              </p>

              <div
                className={`rounded-2xl p-4 mb-5 border ${
                  isDarkMode
                    ? 'bg-[#0b161b] border-[#223a46]'
                    : 'bg-[#f4f8fa] border-[#dce7ee]'
                }`}
              >
                <p
                  className={`text-sm line-clamp-3 ${
                    isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                  }`}
                >
                  {text}
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowConfirmModal(false);
                    onComplete(
                      text,
                      hashtags,
                      selectedEmotions,
                      media,
                      showPrompt ? prompt : null,
                      moodIntensities
                    );
                  }}
                  className="w-full min-h-[48px] bg-gradient-to-r from-[#1677b3] to-[#126396] text-white py-3 rounded-2xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[#1677b3]/20"
                >
                  <span>Done</span>
                  <Check className="w-4 h-4" />
                </button>
                {isStandalone && (
                  <button
                    type="button"
                    onClick={() => {
                      onComplete(
                        text,
                        hashtags,
                        selectedEmotions,
                        media,
                        showPrompt ? prompt : null,
                        moodIntensities
                      );
                      setText('');
                      setHashtags([]);
                      setSelectedEmotions([]);
                      setMoodIntensities({});
                      setMedia(null);
                      setPrompt(getNextJournalPrompt());
                      setShowConfirmModal(false);
                    }}
                    className={`w-full min-h-[44px] py-3 rounded-2xl text-sm font-medium ${
                      isDarkMode ? 'bg-[#1a2f39] text-[#eaf2f6]' : 'bg-[#eaf2f6] text-[#133447]'
                    }`}
                  >
                    Write Another Entry
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
