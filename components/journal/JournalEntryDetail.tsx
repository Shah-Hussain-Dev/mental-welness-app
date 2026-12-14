'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Calendar, Hash, Image as ImageIcon, Video } from 'lucide-react';
import { BackButton } from '@/components/shared/BackButton';
import { getEmotionEmoji } from '@/lib/journal';
import type { JournalEntry } from '@/types/mindcheck';

interface JournalEntryDetailProps {
  entry: JournalEntry;
  onBack: () => void;
  isDarkMode?: boolean;
}

export function JournalEntryDetail({
  entry,
  onBack,
  isDarkMode = false,
}: JournalEntryDetailProps) {
  const formattedDate = new Date(entry.timestamp).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#0b161b]' : 'bg-[#f4f8fa]'} pb-20`}>
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="flex items-center gap-4">
          <BackButton onClick={onBack} isDarkMode={isDarkMode} />
          <h1
            className={`text-2xl font-bold ${
              isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
            }`}
          >
            Journal Entry
          </h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-3xl border p-6 shadow-sm space-y-5 ${
            isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
          }`}
        >
          <div
            className={`pb-4 border-b ${
              isDarkMode ? 'border-[#223a46]' : 'border-[#dce7ee]'
            }`}
          >
            <div className="flex items-center gap-2 mb-3">
              <Calendar
                className={`w-4 h-4 ${isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'}`}
              />
              <span
                className={`text-sm font-medium ${
                  isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                }`}
              >
                {formattedDate}
              </span>
            </div>

            {entry.emotions && entry.emotions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {entry.emotions.map((emo) => (
                  <div
                    key={emo}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border ${
                      isDarkMode
                        ? 'bg-[#1a2f39] border-[#223a46] text-[#eaf2f6]'
                        : 'bg-[#f4f8fa] border-[#dce7ee] text-[#133447]'
                    }`}
                  >
                    <span>{getEmotionEmoji(emo)}</span>
                    <span>{emo}</span>
                    {entry.moodIntensities?.[emo] && (
                      <span className="text-xs opacity-65 tabular-nums">
                        ({entry.moodIntensities[emo]}/10)
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {entry.prompt && (
            <div
              className={`p-4 rounded-2xl border ${
                isDarkMode
                  ? 'bg-[#0b161b] border-[#223a46]'
                  : 'bg-[#f4f8fa] border-[#dce7ee]'
              }`}
            >
              <p
                className={`text-xs font-semibold mb-1 ${
                  isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'
                }`}
              >
                Prompt
              </p>
              <p
                className={`text-sm italic ${
                  isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                }`}
              >
                &ldquo;{entry.prompt}&rdquo;
              </p>
            </div>
          )}

          <p
            className={`text-base leading-relaxed whitespace-pre-wrap ${
              isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
            }`}
          >
            {entry.entry}
          </p>

          {entry.media && (
            <div className="rounded-2xl overflow-hidden">
              {entry.media.type === 'photo' ? (
                <img
                  src={entry.media.url}
                  alt="Journal attachment"
                  className="w-full h-auto"
                />
              ) : (
                <video src={entry.media.url} controls className="w-full h-auto" />
              )}
            </div>
          )}

          {entry.hashtags && entry.hashtags.length > 0 && (
            <div className="flex items-center flex-wrap gap-2 pt-2">
              <Hash className="w-4 h-4 opacity-50" />
              {entry.hashtags.map((tag) => (
                <span
                  key={tag}
                  className="bg-[#1677b3] text-white px-3 py-1 rounded-xl text-xs font-semibold"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </motion.div>

        <div
          className={`rounded-2xl border p-4 flex items-center justify-between text-xs ${
            isDarkMode
              ? 'bg-[#13222a] border-[#223a46] text-[#9eb7c4]'
              : 'bg-white border-[#dce7ee] text-[#567282]'
          }`}
        >
          <span>Created: {new Date(entry.timestamp).toLocaleString()}</span>
          {entry.media && (
            <div className="flex items-center gap-1">
              {entry.media.type === 'photo' ? (
                <ImageIcon className="w-3.5 h-3.5" />
              ) : (
                <Video className="w-3.5 h-3.5" />
              )}
              <span>{entry.media.type}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
