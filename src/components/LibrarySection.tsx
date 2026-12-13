import React, { useEffect, useRef, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Film,
  Heart,
  ImagePlus,
  Mic,
  Music,
  Pause,
  Play,
  Plus,
  Radio,
  ScrollText,
  Square,
  Tv,
  Volume2,
  X,
} from 'lucide-react';
import { readImageAsDataUrl } from '../utils/imageUpload';
import {
  AppSettings,
  BibleTranslation,
  LibraryTab,
  UserBibleHighlight,
  UserBibleNote,
} from '../types';
import {
  CHRISTIAN_FILMS,
  CHRISTIAN_HYMNS,
  ChristianFilm,
  ChristianHymn,
} from '../data/library';
import { BibleSection } from './BibleSection';
import { SermonsSection } from './SermonsSection';
import { SynaxariumSection } from './SynaxariumSection';
import { AgpeyaSection } from './AgpeyaSection';
import { UI_COPY } from '../i18n/translations';

interface LibrarySectionProps {
  settings: AppSettings;
  activeTab: LibraryTab;
  onChangeTab: (tab: LibraryTab) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  selectedBookId: string;
  selectedChapter: number;
  onSelectReference: (bookId: string, chapter: number) => void;
  onChangeTranslation: (id: BibleTranslation['id']) => void;
  onChangeFontSize: (size: AppSettings['bibleFontSize']) => void;
  onChangeNarrator: (narrator: AppSettings['bibleNarrator']) => void;
  userNotes: UserBibleNote[];
  onSaveUserNote: (note: UserBibleNote) => void;
  onDeleteUserNote: (key: string) => void;
  userHighlights?: UserBibleHighlight[];
  onToggleHighlight?: (highlight: UserBibleHighlight | null, key: string) => void;
  onSwitchToTvChannel: (channelId: string) => void;
  onSwitchToRadioStation: (stationId: string) => void;
  customFilms: ChristianFilm[];
  customHymns: ChristianHymn[];
  onAddCustomFilm: (film: ChristianFilm) => void;
  onAddCustomHymn: (hymn: ChristianHymn) => void;
  sleepSignal?: number;
}

export const LibrarySection: React.FC<LibrarySectionProps> = ({
  settings,
  activeTab,
  onChangeTab,
  favorites,
  onToggleFavorite,
  selectedBookId,
  selectedChapter,
  onSelectReference,
  onChangeTranslation,
  onChangeFontSize,
  onChangeNarrator,
  userNotes,
  onSaveUserNote,
  onDeleteUserNote,
  userHighlights,
  onToggleHighlight,
  onSwitchToTvChannel,
  onSwitchToRadioStation,
  customFilms,
  customHymns,
  onAddCustomFilm,
  onAddCustomHymn,
  sleepSignal = 0,
}) => {
  const t = UI_COPY[settings.language];
  const isAr = settings.language === 'ar';

  const allFilms = [...customFilms, ...CHRISTIAN_FILMS];
  const allHymns = [...customHymns, ...CHRISTIAN_HYMNS];

  const [activeFilm, setActiveFilm] = useState<ChristianFilm>(allFilms[0]);
  const [activeHymn, setActiveHymn] = useState<ChristianHymn>(allHymns[0]);
  const [speakingHymnId, setSpeakingHymnId] = useState<string | null>(null);
  const [isHymnAudioPlaying, setIsHymnAudioPlaying] = useState(false);
  const hymnAudioRef = useRef<HTMLAudioElement | null>(null);
  const filmVideoRef = useRef<HTMLVideoElement | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newPosterUrl, setNewPosterUrl] = useState('');
  const [newNote, setNewNote] = useState('');
  const posterInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (sleepSignal > 0) {
      if (filmVideoRef.current && !filmVideoRef.current.paused) {
        filmVideoRef.current.pause();
      }
      if (hymnAudioRef.current && !hymnAudioRef.current.paused) {
        hymnAudioRef.current.pause();
        setIsHymnAudioPlaying(false);
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        setSpeakingHymnId(null);
      }
    }
  }, [sleepSignal]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggleHymnRecite = (hymn: ChristianHymn) => {
    if (hymn.audioUrl && hymnAudioRef.current) {
      if (isHymnAudioPlaying && activeHymn.id === hymn.id) {
        hymnAudioRef.current.pause();
        setIsHymnAudioPlaying(false);
      } else {
        setActiveHymn(hymn);
        hymnAudioRef.current.src = hymn.audioUrl;
        void hymnAudioRef.current.play().then(() => setIsHymnAudioPlaying(true));
      }
      return;
    }

    if (!('speechSynthesis' in window)) return;
    if (speakingHymnId === hymn.id) {
      window.speechSynthesis.cancel();
      setSpeakingHymnId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const lines = isAr ? hymn.lyricsAr : hymn.lyricsEn;
    const utterance = new SpeechSynthesisUtterance(
      `${isAr ? hymn.titleAr : hymn.titleEn}. ${lines.join(' ')}`
    );
    utterance.lang = isAr ? 'ar-EG' : 'en-US';
    utterance.rate = 0.9;
    utterance.onend = () => setSpeakingHymnId(null);
    utterance.onerror = () => setSpeakingHymnId(null);
    setSpeakingHymnId(hymn.id);
    window.speechSynthesis.speak(utterance);
  };

  const handleSaveCustomMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) return;
    try {
      const parsed = new URL(newUrl.trim());
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return;
    } catch {
      return;
    }

    if (activeTab === 'films') {
      const created: ChristianFilm = {
        id: `custom-film-${Date.now()}`,
        titleAr: newTitle.trim(),
        titleEn: newTitle.trim(),
        categoryAr: 'فيلم مضاف',
        categoryEn: 'Custom Film',
        duration: 'HD',
        year: '2026',
        synopsisAr: newNote.trim() || 'فيلم مسيحي مضاف إلى المكتبة.',
        synopsisEn: newNote.trim() || 'Custom Christian film added to library.',
        videoUrl: newUrl.trim(),
        posterUrl: newPosterUrl.trim() || undefined,
        scriptureRefAr: 'المكتبة',
        scriptureRefEn: 'Library',
        isCustom: true,
      };
      onAddCustomFilm(created);
      setActiveFilm(created);
    } else if (activeTab === 'hymns') {
      const created: ChristianHymn = {
        id: `custom-hymn-${Date.now()}`,
        titleAr: newTitle.trim(),
        titleEn: newTitle.trim(),
        albumAr: 'ترانيم مضافة',
        albumEn: 'Custom Album',
        singerAr: isAr ? 'مضافة للمكتبة' : 'Custom Hymn',
        singerEn: 'Custom Hymn',
        categoryAr: 'ترانيم مضافة',
        categoryEn: 'Custom',
        duration: 'MP3',
        accentHex: '#6B4C7B',
        audioUrl: newUrl.trim(),
        lyricsAr: newNote.trim() ? newNote.trim().split('\n') : ['ترنيمة صوتية مضافة.'],
        lyricsEn: newNote.trim() ? newNote.trim().split('\n') : ['Custom audio hymn.'],
        isCustom: true,
      };
      onAddCustomHymn(created);
      setActiveHymn(created);
    }

    setNewTitle('');
    setNewUrl('');
    setNewPosterUrl('');
    setNewNote('');
    setShowAddForm(false);
  };

  const tabs: Array<{ id: LibraryTab; label: string; icon: React.ReactNode }> = [
    { id: 'bible', label: t.library.tabBible, icon: <BookOpen className="w-4 h-4" /> },
    { id: 'agpeya', label: t.library.tabAgpeya, icon: <BookMarked className="w-4 h-4" /> },
    { id: 'synaxarium', label: t.library.tabSynaxarium, icon: <ScrollText className="w-4 h-4" /> },
    { id: 'hymns', label: t.library.tabHymns, icon: <Music className="w-4 h-4" /> },
    { id: 'films', label: t.library.tabFilms, icon: <Film className="w-4 h-4" /> },
    { id: 'sermons', label: t.library.tabSermons, icon: <Mic className="w-4 h-4" /> },
  ];

  return (
    <section className="space-y-6">
      <audio
        ref={hymnAudioRef}
        onEnded={() => setIsHymnAudioPlaying(false)}
        onError={() => setIsHymnAudioPlaying(false)}
      />

      {/* Library Header + 4 Specialized Library Tabs */}
      <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#9E720A] dark:text-[#E6B94D]">
            {t.library.sectionTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            {t.library.sectionSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] rounded-xl overflow-x-auto max-w-full">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onChangeTab(tab.id);
                  setShowAddForm(false);
                }}
                className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-[#0D5C63] text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-[#1B262C]'
                }`}
              >
                <span className={activeTab === tab.id ? 'text-[#E6B94D]' : ''}>
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {(activeTab === 'films' || activeTab === 'hymns') && (
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6B4C7B] hover:bg-[#5B3A6E] text-white transition-colors whitespace-nowrap"
            >
              {showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 text-[#E6B94D]" />}
              <span>
                {activeTab === 'films' ? t.library.addFilmBtn : t.library.addHymnBtn}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Add Film / Hymn Form */}
      {showAddForm && (activeTab === 'films' || activeTab === 'hymns') && (
        <form
          onSubmit={handleSaveCustomMedia}
          className="bg-white dark:bg-[#131B20] border border-[#D4AF37]/40 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-4 space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.library.customTitleLabel}
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={activeTab === 'films' ? t.library.tabFilms : t.library.tabHymns}
              className="w-full min-h-[40px] px-3 py-2 text-sm rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114]"
            />
          </div>

          <div className="md:col-span-4 space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.library.customUrlLabel}
            </label>
            <input
              type="url"
              dir="ltr"
              required
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder={
                activeTab === 'films'
                  ? 'https://example.com/film.mp4'
                  : 'https://example.com/hymn.mp3'
              }
              className="w-full min-h-[40px] px-3 py-2 text-sm font-mono rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114]"
            />
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {activeTab === 'films' ? t.addModal.description : t.library.lyricsLabel}
            </label>
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 text-sm rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114]"
            />
          </div>

          {activeTab === 'films' && (
            <div className="md:col-span-11 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isAr ? 'صورة غلاف الفيلم (اختياري)' : 'Film Poster Image (optional)'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={newPosterUrl}
                  onChange={(e) => setNewPosterUrl(e.target.value)}
                  placeholder="https://example.com/poster.jpg"
                  className="flex-1 min-h-[40px] px-3 py-2 text-xs font-mono rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114]"
                />
                <button
                  type="button"
                  onClick={() => posterInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#C69214] hover:bg-[#B48312] text-white shrink-0"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{t.addModal.uploadLogoBtn}</span>
                </button>
                <input
                  ref={posterInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    void readImageAsDataUrl(file, 480).then(setNewPosterUrl);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </div>
            </div>
          )}

          <div className="md:col-span-1">
            <button
              type="submit"
              className="w-full min-h-[40px] px-4 py-2 text-xs font-semibold rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white"
            >
              {t.actions.save}
            </button>
          </div>
        </form>
      )}

      {/* TAB 1: Study Bible */}
      {activeTab === 'bible' && (
        <BibleSection
          settings={settings}
          selectedBookId={selectedBookId}
          selectedChapter={selectedChapter}
          onSelectReference={onSelectReference}
          onChangeTranslation={onChangeTranslation}
          onChangeFontSize={onChangeFontSize}
          onChangeNarrator={onChangeNarrator}
          userNotes={userNotes}
          onSaveUserNote={onSaveUserNote}
          onDeleteUserNote={onDeleteUserNote}
          userHighlights={userHighlights}
          onToggleHighlight={onToggleHighlight}
          sleepSignal={sleepSignal}
        />
      )}

      {/* TAB 2: Holy Agpeya */}
      {activeTab === 'agpeya' && (
        <AgpeyaSection
          settings={settings}
          favorites={favorites}
          onToggleFavorite={onToggleFavorite}
          onChangeFontSize={onChangeFontSize}
          sleepSignal={sleepSignal}
        />
      )}

      {/* TAB 3: Daily Synaxarium */}
      {activeTab === 'synaxarium' && (
        <SynaxariumSection
          settings={settings}
          favorites={favorites}
          onToggleFavorite={onToggleFavorite}
          sleepSignal={sleepSignal}
        />
      )}

      {/* TAB 2: Hymns & Albums Library */}
      {activeTab === 'hymns' && (
        <div className="space-y-6">
          {/* Album & Hymn Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {allHymns.map((hymn) => {
              const isSelected = activeHymn.id === hymn.id;
              return (
                <button
                  key={hymn.id}
                  type="button"
                  onClick={() => setActiveHymn(hymn)}
                  className={`rounded-2xl border p-4 text-start flex items-center gap-3.5 transition-colors ${
                    isSelected
                      ? 'bg-[#6B4C7B] border-[#C69214] text-white shadow-sm'
                      : 'bg-white dark:bg-[#131B20] border-[#D8E2E4] dark:border-[#213038] text-[#1A2326] dark:text-slate-100 hover:border-[#6B4C7B]'
                  }`}
                >
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 border border-white/15"
                    style={{ backgroundColor: hymn.accentHex || '#6B4C7B' }}
                  >
                    <Music className="w-6 h-6 text-[#E6B94D]" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p
                      className={`text-[11px] truncate ${
                        isSelected ? 'text-[#E6B94D]' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {isAr ? hymn.albumAr : hymn.albumEn} · {hymn.duration}
                    </p>
                    <h3 className="text-sm font-bold truncate">
                      {isAr ? hymn.titleAr : hymn.titleEn}
                    </h3>
                    <p
                      className={`text-xs truncate ${
                        isSelected ? 'text-purple-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {isAr ? hymn.singerAr : hymn.singerEn}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Hymn Audio Player & Lyrics Reader */}
          <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#D4AF37]/30">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#6B4C7B] dark:text-purple-300">
                  {isAr ? activeHymn.albumAr : activeHymn.albumEn} ·{' '}
                  {isAr ? activeHymn.categoryAr : activeHymn.categoryEn} ·{' '}
                  {isAr ? activeHymn.singerAr : activeHymn.singerEn}
                </p>
                <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1A2326] dark:text-slate-50">
                  {isAr ? activeHymn.titleAr : activeHymn.titleEn}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => onToggleFavorite(activeHymn.id)}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                  favorites.includes(activeHymn.id)
                    ? 'bg-[#C69214] border-[#C69214] text-white'
                    : 'border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    favorites.includes(activeHymn.id) ? 'fill-current' : ''
                  }`}
                />
                <span>
                  {favorites.includes(activeHymn.id)
                    ? t.actions.favorited
                    : t.actions.favorite}
                </span>
              </button>
            </div>

            <div className="space-y-3 font-serif-display text-lg sm:text-xl leading-loose text-[#1A2326] dark:text-slate-100">
              {(isAr ? activeHymn.lyricsAr : activeHymn.lyricsEn).map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#D8E2E4] dark:border-[#213038]">
              <button
                type="button"
                onClick={() => handleToggleHymnRecite(activeHymn)}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-xs font-semibold rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white transition-colors"
              >
                {activeHymn.audioUrl ? (
                  isHymnAudioPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 text-[#E6B94D]" />
                      <span>{t.actions.pause}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-[#E6B94D]" />
                      <span>{t.actions.play}</span>
                    </>
                  )
                ) : speakingHymnId === activeHymn.id ? (
                  <>
                    <Square className="w-3.5 h-3.5" />
                    <span>{t.actions.stopAudio}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#E6B94D]" />
                    <span>{t.library.reciteHymn}</span>
                  </>
                )}
              </button>

              {activeHymn.relatedRadioId && (
                <button
                  type="button"
                  onClick={() => onSwitchToRadioStation(activeHymn.relatedRadioId!)}
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-xs font-semibold rounded-xl bg-[#6B4C7B] hover:bg-[#5B3A6E] text-white transition-colors"
                >
                  <Radio className="w-3.5 h-3.5 text-[#E6B94D]" />
                  <span>{t.library.listenLiveRadio}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Christian Films Library (Poster Cards + Embedded Cinema Player) */}
      {activeTab === 'films' && (
        <div className="space-y-6">
          {/* Active Film Player */}
          <div className="rounded-2xl overflow-hidden border border-[#D8E2E4] dark:border-[#213038] bg-[#0B1114] text-white">
            {activeFilm.videoUrl ? (
              <div className="w-full aspect-video max-h-[480px] bg-black">
                <video
                  ref={filmVideoRef}
                  key={activeFilm.id}
                  src={activeFilm.videoUrl}
                  controls
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              </div>
            ) : (
              <div className="w-full aspect-video max-h-[420px] bg-gradient-to-br from-[#0B1114] via-[#0D5C63]/50 to-[#6B4C7B]/50 flex flex-col items-center justify-center p-8 text-center gap-4">
                <Film className="w-12 h-12 text-[#E6B94D]" />
                <div className="max-w-md space-y-2">
                  <h4 className="font-serif-display text-2xl font-bold">
                    {isAr ? activeFilm.titleAr : activeFilm.titleEn}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {t.library.filmChannelNotice}
                  </p>
                </div>
                {activeFilm.relatedChannelId && (
                  <button
                    type="button"
                    onClick={() => onSwitchToTvChannel(activeFilm.relatedChannelId!)}
                    className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 text-xs font-semibold rounded-xl bg-[#C69214] hover:bg-[#B48312] text-white transition-colors"
                  >
                    <Tv className="w-4 h-4" />
                    <span>{t.library.watchOnChannel}</span>
                  </button>
                )}
              </div>
            )}

            <div className="p-6 bg-[#131B20] border-t border-[#213038] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>
                  {isAr ? activeFilm.categoryAr : activeFilm.categoryEn} · {activeFilm.year} ·{' '}
                  {activeFilm.duration} ·{' '}
                  {isAr ? activeFilm.scriptureRefAr : activeFilm.scriptureRefEn}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(activeFilm.id)}
                  className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-semibold ${
                    favorites.includes(activeFilm.id)
                      ? 'bg-[#C69214] border-[#C69214] text-white'
                      : 'border-[#213038] text-slate-200 hover:bg-[#1B262C]'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      favorites.includes(activeFilm.id) ? 'fill-current' : ''
                    }`}
                  />
                  <span>
                    {favorites.includes(activeFilm.id)
                      ? t.actions.favorited
                      : t.actions.favorite}
                  </span>
                </button>
              </div>
              <h3 className="font-serif-display text-2xl font-bold text-white">
                {isAr ? activeFilm.titleAr : activeFilm.titleEn}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {isAr ? activeFilm.synopsisAr : activeFilm.synopsisEn}
              </p>
            </div>
          </div>

          {/* Poster Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {allFilms.map((film) => {
              const isSelected = activeFilm.id === film.id;
              return (
                <button
                  key={film.id}
                  type="button"
                  onClick={() => setActiveFilm(film)}
                  className={`rounded-2xl overflow-hidden border text-start flex flex-col transition-transform duration-150 ${
                    isSelected
                      ? 'border-[#C69214] bg-[#0D5C63] text-white shadow-md scale-[1.01]'
                      : 'border-[#D8E2E4] dark:border-[#213038] bg-white dark:bg-[#131B20] text-[#1A2326] dark:text-slate-100 hover:border-[#0D5C63]'
                  }`}
                >
                  <div className="w-full aspect-[3/4] bg-[#0B1114] relative overflow-hidden">
                    {film.posterUrl ? (
                      <img
                        src={film.posterUrl}
                        alt={isAr ? film.titleAr : film.titleEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#0D5C63] via-[#131B20] to-[#6B4C7B] flex flex-col items-center justify-center p-6 text-center gap-3">
                        <Film className="w-10 h-10 text-[#E6B94D]" />
                        <span className="font-serif-display text-lg font-bold text-white leading-snug">
                          {isAr ? film.titleAr : film.titleEn}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 to-transparent" />
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                    <p
                      className={`text-[11px] font-semibold ${
                        isSelected ? 'text-[#E6B94D]' : 'text-[#6B4C7B] dark:text-purple-300'
                      }`}
                    >
                      {isAr ? film.categoryAr : film.categoryEn} · {film.duration}
                    </p>
                    <h4 className="text-sm font-bold leading-snug line-clamp-2">
                      {isAr ? film.titleAr : film.titleEn}
                    </h4>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: Sermons & Liturgies */}
      {activeTab === 'sermons' && (
        <SermonsSection
          settings={settings}
          favorites={favorites}
          onToggleFavorite={onToggleFavorite}
          onOpenScripture={(bookId, chapter) => {
            onSelectReference(bookId, chapter);
            onChangeTab('bible');
          }}
          sleepSignal={sleepSignal}
        />
      )}
    </section>
  );
};
