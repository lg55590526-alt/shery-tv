import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Heart, Search, Square, Volume2 } from 'lucide-react';
import { AppSettings, SermonItem, SermonMediaType } from '../types';
import { SERMONS_LIST } from '../data/sermons';
import { UI_COPY } from '../i18n/translations';

interface SermonsSectionProps {
  settings: AppSettings;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenScripture: (bookId: string, chapter: number) => void;
  sleepSignal?: number;
}

export const SermonsSection: React.FC<SermonsSectionProps> = ({
  settings,
  favorites,
  onToggleFavorite,
  onOpenScripture,
  sleepSignal = 0,
}) => {
  const t = UI_COPY[settings.language];
  const isAr = settings.language === 'ar';

  const [selectedType, setSelectedType] = useState<'all' | SermonMediaType>('all');
  const [selectedSpeaker, setSelectedSpeaker] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSermon, setActiveSermon] = useState<SermonItem>(SERMONS_LIST[0]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    if (sleepSignal > 0 && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }
  }, [sleepSignal]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakers = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of SERMONS_LIST) {
      map.set(s.speakerAr, isAr ? s.speakerAr : s.speakerEn);
    }
    return Array.from(map.entries());
  }, [isAr]);

  const filteredSermons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SERMONS_LIST.filter((s) => {
      if (selectedType !== 'all' && s.mediaType !== selectedType) return false;
      if (selectedSpeaker !== 'all' && s.speakerAr !== selectedSpeaker) return false;
      if (!q) return true;
      return (
        s.titleAr.toLowerCase().includes(q) ||
        s.titleEn.toLowerCase().includes(q) ||
        s.speakerAr.toLowerCase().includes(q) ||
        s.occasionAr.toLowerCase().includes(q) ||
        s.summaryAr.toLowerCase().includes(q)
      );
    });
  }, [selectedType, selectedSpeaker, searchQuery]);

  const handleToggleSpeech = (sermon: SermonItem) => {
    if (!('speechSynthesis' in window)) return;
    if (speakingId === sermon.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const text = isAr ? sermon.audioTextAr : sermon.audioTextEn;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = isAr ? 'ar-EG' : 'en-US';
    utterance.rate = 0.95;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(sermon.id);
    window.speechSynthesis.speak(utterance);
  };

  const typeLabel = (type: SermonMediaType) => {
    if (type === 'liturgy') return t.sermons.typeLiturgy;
    if (type === 'praise') return t.sermons.typePraise;
    if (type === 'reflection') return t.sermons.typeReflection;
    return t.sermons.typeSermon;
  };

  return (
    <div className="space-y-6">
      {/* Filter Toolbar by Type, Speaker & Search */}
      <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-4 space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: t.sermons.allTypes },
                { id: 'sermon', label: t.sermons.typeSermon },
                { id: 'liturgy', label: t.sermons.typeLiturgy },
                { id: 'praise', label: t.sermons.typePraise },
                { id: 'reflection', label: t.sermons.typeReflection },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedType(item.id)}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                  selectedType === item.id
                    ? 'bg-[#0D5C63] text-white'
                    : 'bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label={t.sermons.allSpeakers}
              value={selectedSpeaker}
              onChange={(e) => setSelectedSpeaker(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 text-xs font-semibold rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-slate-200"
            >
              <option value="all">{t.sermons.allSpeakers}</option>
              {speakers.map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.sermons.searchPlaceholder}
                className="w-full min-h-[40px] ps-9 pe-3 py-2 text-xs rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D5C63]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Start List */}
        <div className="lg:col-span-5 bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl overflow-hidden divide-y divide-[#D8E2E4] dark:divide-[#213038]">
          {filteredSermons.map((sermon, idx) => {
            const isSelected = activeSermon.id === sermon.id;
            return (
              <div
                key={sermon.id}
                onClick={() => setActiveSermon(sermon)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveSermon(sermon);
                  }
                }}
                className={`cursor-pointer p-4 transition-colors space-y-1.5 ${
                  isSelected
                    ? 'bg-[#0D5C63] text-white'
                    : 'hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={
                      isSelected ? 'text-[#E6B94D]' : 'text-[#6B4C7B] dark:text-purple-300'
                    }
                  >
                    {String(idx + 1).padStart(2, '0')} · {typeLabel(sermon.mediaType)} ·{' '}
                    {isAr ? sermon.occasionAr : sermon.occasionEn}
                  </span>
                  <span className="font-mono-tabular opacity-80">{sermon.duration}</span>
                </div>
                <h4 className="text-sm font-bold leading-snug">
                  {isAr ? sermon.titleAr : sermon.titleEn}
                </h4>
                <p
                  className={`text-xs truncate ${
                    isSelected ? 'text-teal-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {isAr ? sermon.speakerAr : sermon.speakerEn} ·{' '}
                  {isAr ? sermon.scriptureRefAr : sermon.scriptureRefEn}
                </p>
              </div>
            );
          })}
        </div>

        {/* Right/End Detailed Reading & Audio Card */}
        <article className="lg:col-span-7 bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#D4AF37]/30">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#9E720A] dark:text-[#E6B94D]">
                {typeLabel(activeSermon.mediaType)} ·{' '}
                {isAr ? activeSermon.occasionAr : activeSermon.occasionEn} ·{' '}
                {isAr ? activeSermon.speakerAr : activeSermon.speakerEn}
              </p>
              <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1A2326] dark:text-slate-50">
                {isAr ? activeSermon.titleAr : activeSermon.titleEn}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => onToggleFavorite(activeSermon.id)}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                favorites.includes(activeSermon.id)
                  ? 'bg-[#C69214] border-[#C69214] text-white'
                  : 'border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  favorites.includes(activeSermon.id) ? 'fill-current' : ''
                }`}
              />
              <span>
                {favorites.includes(activeSermon.id)
                  ? t.actions.favorited
                  : t.actions.favorite}
              </span>
            </button>
          </div>

          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {isAr ? activeSermon.summaryAr : activeSermon.summaryEn}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleToggleSpeech(activeSermon)}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-xs font-semibold rounded-xl bg-[#6B4C7B] hover:bg-[#5B3A6E] text-white transition-colors"
            >
              {speakingId === activeSermon.id ? (
                <>
                  <Square className="w-3.5 h-3.5" />
                  <span>{t.sermons.stopSermon}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#E6B94D]" />
                  <span>{t.sermons.listenSermon}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenScripture(
                  activeSermon.scriptureBookId,
                  activeSermon.scriptureChapter
                )
              }
              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-xs font-semibold rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#E6B94D]" />
              <span>
                {t.actions.openInBible} (
                {isAr ? activeSermon.scriptureRefAr : activeSermon.scriptureRefEn})
              </span>
            </button>
          </div>

          {/* Outline */}
          <div className="space-y-3 pt-4 border-t border-[#D8E2E4] dark:border-[#213038]">
            <h4 className="text-xs font-bold text-[#0D5C63] dark:text-teal-300">
              {t.sermons.outlineTitle}
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              {(isAr ? activeSermon.outlineAr : activeSermon.outlineEn).map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono-tabular text-xs font-bold text-[#C69214] mt-1">
                    {idx + 1}.
                  </span>
                  <span className="leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D4AF37]/40 space-y-1">
            <p className="text-xs font-semibold text-[#9E720A] dark:text-[#E6B94D]">
              {t.sermons.keyQuoteTitle}
            </p>
            <p className="font-serif-display text-lg font-bold text-[#1A2326] dark:text-slate-100 leading-relaxed">
              «{isAr ? activeSermon.keyQuoteAr : activeSermon.keyQuoteEn}»
            </p>
          </div>
        </article>
      </div>
    </div>
  );
};
