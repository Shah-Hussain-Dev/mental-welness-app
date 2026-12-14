'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Filter, Image as ImageIcon, Plus, Search, X } from 'lucide-react';
import { BackButton } from '@/components/shared/BackButton';
import { getEmotionEmoji } from '@/lib/journal';
import { getJournalEntries, subscribeStorageUpdates } from '@/lib/storage';
import type { JournalEntry } from '@/types/mindcheck';

interface JournalEntriesScreenProps {
  isDarkMode?: boolean;
  onBack: () => void;
  onViewEntry: (entry: JournalEntry) => void;
  onStartNewEntry: () => void;
}

function groupEntriesByWeek(entries: JournalEntry[]): Record<string, JournalEntry[]> {
  const groups: Record<string, JournalEntry[]> = {};
  entries.forEach((entry) => {
    const d = new Date(entry.timestamp);
    const start = new Date(d);
    start.setDate(d.getDate() - d.getDay());
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const key = `${start.getDate()}.${String(start.getMonth() + 1).padStart(2, '0')} - ${end.getDate()}.${String(
      end.getMonth() + 1
    ).padStart(2, '0')}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(entry);
  });
  return groups;
}

export function JournalEntriesScreen({
  isDarkMode = false,
  onBack,
  onViewEntry,
  onStartNewEntry,
}: JournalEntriesScreenProps) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const load = () => {
      const list = getJournalEntries().sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      setEntries(list);
    };
    load();
    return subscribeStorageUpdates(load);
  }, []);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => e.hashtags?.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [entries]);

  const allEmotions = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => e.emotions?.forEach((emo) => set.add(emo)));
    return Array.from(set).sort();
  }, [entries]);

  const filtered = useMemo(() => {
    return entries.filter((item) => {
      const q = searchQuery.toLowerCase();
      const matchesText =
        !q ||
        item.entry.toLowerCase().includes(q) ||
        item.hashtags?.some((t) => t.toLowerCase().includes(q));
      const matchesTags =
        selectedTags.length === 0 || item.hashtags?.some((t) => selectedTags.includes(t));
      const matchesEmotions =
        selectedEmotions.length === 0 ||
        item.emotions?.some((emo) => selectedEmotions.includes(emo));
      return matchesText && matchesTags && matchesEmotions;
    });
  }, [entries, searchQuery, selectedTags, selectedEmotions]);

  const grouped = useMemo(() => groupEntriesByWeek(filtered), [filtered]);

  return (
    <div
      className={`min-h-screen ${
        isDarkMode
          ? 'bg-gradient-to-b from-[#07141a] via-[#0b1b23] to-[#08151c]'
          : 'bg-gradient-to-b from-[#dff0fa] via-[#eef6fa] to-[#f4faf6]'
      } pb-24`}
    >
      <div
        className={`sticky top-0 z-10 ${
          isDarkMode ? 'bg-[#07141a]/90' : 'bg-[#dff0fa]/90'
        } backdrop-blur-md px-5 pt-6 pb-4`}
      >
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="flex items-center gap-4">
            <BackButton onClick={onBack} isDarkMode={isDarkMode} />
            <div className="flex-1 min-w-0">
              <h1
                className={`text-2xl font-bold ${
                  isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                }`}
              >
                My Journal
              </h1>
              <p
                className={`text-sm tabular-nums ${
                  isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                }`}
              >
                {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              aria-label="Toggle filters"
              className={`w-11 h-11 rounded-full border flex items-center justify-center active:scale-95 transition-transform ${
                showFilters
                  ? 'bg-[#1677b3] border-[#1677b3] text-white'
                  : isDarkMode
                  ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6]'
                  : 'bg-white border-[#dce7ee] text-[#133447]'
              }`}
            >
              <Filter className="w-5 h-5" />
            </button>
          </div>

          <div className="relative">
            <Search
              className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${
                isDarkMode ? 'text-[#9eb7c4]/60' : 'text-[#567282]/60'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search entries or hashtags..."
              className={`w-full min-h-[48px] pl-12 pr-12 py-3 rounded-2xl border focus:outline-none focus:ring-2 focus:ring-[#1677b3]/35 ${
                isDarkMode
                  ? 'bg-[#13222a] text-[#eaf2f6] placeholder-[#9eb7c4]/50 border-[#223a46]'
                  : 'bg-white text-[#133447] placeholder-[#567282]/50 border-[#dce7ee]'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2"
              >
                <X className="w-4 h-4 opacity-60" />
              </button>
            )}
          </div>

          {showFilters && (
            <div
              className={`rounded-2xl border p-4 space-y-4 ${
                isDarkMode
                  ? 'bg-[#13222a] border-[#223a46]'
                  : 'bg-white border-[#dce7ee]'
              }`}
            >
              {allTags.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-xs font-semibold ${
                        isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                      }`}
                    >
                      Filter by hashtag
                    </span>
                    {(selectedTags.length > 0 || selectedEmotions.length > 0) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTags([]);
                          setSelectedEmotions([]);
                        }}
                        className="text-xs font-semibold text-[#1677b3]"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {allTags.map((tag) => {
                      const active = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() =>
                            setSelectedTags((prev) =>
                              active ? prev.filter((t) => t !== tag) : [...prev, tag]
                            )
                          }
                          className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-medium ${
                            active
                              ? 'bg-[#1677b3] text-white'
                              : isDarkMode
                              ? 'bg-[#1a2f39] text-[#9eb7c4]'
                              : 'bg-[#eaf2f6] text-[#133447]'
                          }`}
                        >
                          #{tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {allEmotions.length > 0 && (
                <div>
                  <p
                    className={`text-xs font-semibold mb-2 ${
                      isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                    }`}
                  >
                    Filter by emotion
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {allEmotions.map((emo) => {
                      const active = selectedEmotions.includes(emo);
                      return (
                        <button
                          key={emo}
                          type="button"
                          onClick={() =>
                            setSelectedEmotions((prev) =>
                              active ? prev.filter((e) => e !== emo) : [...prev, emo]
                            )
                          }
                          className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-medium flex items-center gap-1 ${
                            active
                              ? 'bg-[#1677b3] text-white'
                              : isDarkMode
                              ? 'bg-[#1a2f39] text-[#9eb7c4]'
                              : 'bg-[#eaf2f6] text-[#133447]'
                          }`}
                        >
                          <span>{getEmotionEmoji(emo)}</span>
                          <span>{emo}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-5 space-y-6">
        <button
          type="button"
          onClick={onStartNewEntry}
          className={`w-full rounded-3xl border p-6 text-center shadow-sm active:scale-[0.99] transition-transform ${
            isDarkMode
              ? 'bg-[#13222a] border-[#223a46]'
              : 'bg-white border-[#dce7ee]'
          }`}
        >
          <h3
            className={`text-lg font-semibold ${
              isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
            }`}
          >
            What&apos;s on your mind today?
          </h3>
          <p
            className={`text-sm mt-1 mb-4 ${
              isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
            }`}
          >
            Take a moment to reflect and write
          </p>
          <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#1677b3] to-[#126396] text-white text-sm font-semibold shadow-sm">
            <Plus className="w-4 h-4" />
            <span>Start writing</span>
          </span>
        </button>

        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen
              className={`w-14 h-14 mx-auto mb-3 ${
                isDarkMode ? 'text-[#9eb7c4]/30' : 'text-[#567282]/30'
              }`}
            />
            <h3
              className={`text-lg font-semibold ${
                isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
              }`}
            >
              No entries found
            </h3>
            <p className={`text-sm mt-1 ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}>
              {searchQuery || selectedTags.length > 0 || selectedEmotions.length > 0
                ? 'Try adjusting your filters'
                : 'Start writing to see your entries here'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([weekLabel, items]) => (
              <div key={weekLabel} className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h3
                    className={`text-sm font-bold ${
                      isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                    }`}
                  >
                    {weekLabel}
                  </h3>
                  <span
                    className={`text-xs ${
                      isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                    }`}
                  >
                    {items.length} {items.length === 1 ? 'entry' : 'entries'}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {items.map((entry, idx) => (
                    <motion.button
                      key={entry.id}
                      type="button"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      onClick={() => onViewEntry(entry)}
                      className={`relative text-left rounded-2xl border p-4 shadow-sm h-40 flex flex-col justify-between active:scale-[0.98] transition-all ${
                        isDarkMode
                          ? 'bg-[#13222a] border-[#223a46] hover:bg-[#1a2f39]'
                          : 'bg-white border-[#dce7ee] hover:bg-[#f8fbfd]'
                      }`}
                    >
                      <div>
                        <div
                          className={`text-xs font-bold mb-1.5 ${
                            isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'
                          }`}
                        >
                          {entry.date}
                        </div>
                        <p
                          className={`text-xs leading-relaxed line-clamp-4 ${
                            isDarkMode ? 'text-[#eaf2f6]/85' : 'text-[#133447]/80'
                          }`}
                        >
                          {entry.entry}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="flex gap-1">
                          {entry.emotions?.slice(0, 3).map((emo) => (
                            <span key={emo} className="text-sm" title={emo}>
                              {getEmotionEmoji(emo)}
                            </span>
                          ))}
                        </div>
                        {entry.media && (
                          <ImageIcon
                            className={`w-3.5 h-3.5 ${
                              isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                            }`}
                          />
                        )}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
