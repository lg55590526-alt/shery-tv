import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Highlighter,
  ListChecks,
  Mic,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Search,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  AppSettings,
  BibleBook,
  BibleHighlightColor,
  BibleTranslation,
  UserBibleHighlight,
  UserBibleNote,
} from '../types';
import {
  BIBLE_BOOKS,
  BIBLE_TRANSLATIONS,
  CHAPTER_SUMMARIES,
  STUDY_NOTES,
  STUDY_QUICK_PASSAGES,
  normalizeArabicDigits,
  parseCrossRefTarget,
  toArabicDigits,
} from '../data/bibleCatalog';
import { UI_COPY } from '../i18n/translations';

interface ParsedVerse {
  number: number;
  text: string;
  heading?: string;
}

interface BibleSectionProps {
  settings: AppSettings;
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
  sleepSignal?: number;
}

function extractTextFromContent(content: unknown): string {
  if (!content) return '';
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content.map(extractTextFromContent).join('');
  }
  if (typeof content === 'object') {
    const obj = content as Record<string, unknown>;
    if (typeof obj.text === 'string') return obj.text;
    if (Array.isArray(obj.content)) return extractTextFromContent(obj.content);
  }
  return '';
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function stripArabicDiacritics(str: string): string {
  return str.replace(/[\u064B-\u065F\u0670]/g, '');
}

const HIGHLIGHT_STYLES: Record<
  BibleHighlightColor,
  { bg: string; swatch: string; labelAr: string; labelEn: string }
> = {
  gold: {
    bg: 'bg-amber-100/80 dark:bg-amber-900/35',
    swatch: 'bg-[#E6B94D]',
    labelAr: 'ذهبي',
    labelEn: 'Gold',
  },
  teal: {
    bg: 'bg-teal-100/80 dark:bg-teal-900/35',
    swatch: 'bg-[#0D5C63]',
    labelAr: 'تركواز',
    labelEn: 'Teal',
  },
  purple: {
    bg: 'bg-purple-100/80 dark:bg-purple-900/35',
    swatch: 'bg-[#6B4C7B]',
    labelAr: 'موف',
    labelEn: 'Purple',
  },
  rose: {
    bg: 'bg-rose-100/80 dark:bg-rose-900/35',
    swatch: 'bg-rose-500',
    labelAr: 'وردي',
    labelEn: 'Rose',
  },
};

export const BibleSection: React.FC<BibleSectionProps> = ({
  settings,
  selectedBookId,
  selectedChapter,
  onSelectReference,
  onChangeTranslation,
  onChangeFontSize,
  onChangeNarrator,
  userNotes,
  onSaveUserNote,
  onDeleteUserNote,
  userHighlights = [],
  onToggleHighlight,
  sleepSignal = 0,
}) => {
  const t = UI_COPY[settings.language];
  const isAr = settings.language === 'ar';

  const [isBookPickerOpen, setIsBookPickerOpen] = useState(false);
  const [testamentTab, setTestamentTab] = useState<'OT' | 'NT'>(() => {
    const found = BIBLE_BOOKS.find((b) => b.id === selectedBookId);
    return found?.testament || 'NT';
  });
  const [bookSearch, setBookSearch] = useState('');
  const [verseQuery, setVerseQuery] = useState('');
  const [paperWarm, setPaperWarm] = useState(false);

  const [verses, setVerses] = useState<ParsedVerse[]>([]);
  const [audioLinks, setAudioLinks] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [sideTab, setSideTab] = useState<'study' | 'highlights' | 'notes'>('study');
  const [selectedVerseNum, setSelectedVerseNum] = useState<number | null>(null);
  const [editingVerse, setEditingVerse] = useState<ParsedVerse | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [copiedVerseNum, setCopiedVerseNum] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoAdvancePlayRef = useRef(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [isTtsSpeaking, setIsTtsSpeaking] = useState(false);

  const activeBook: BibleBook = useMemo(
    () => BIBLE_BOOKS.find((b) => b.id === selectedBookId) || BIBLE_BOOKS[42],
    [selectedBookId]
  );

  // Stop audio when Sleep Timer expires
  useEffect(() => {
    if (sleepSignal > 0) {
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setIsAudioPlaying(false);
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        setIsTtsSpeaking(false);
      }
    }
  }, [sleepSignal]);

  useEffect(() => {
    setTestamentTab(activeBook.testament);
  }, [activeBook]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setEditingVerse(null);
    setSelectedVerseNum(null);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsAudioPlaying(false);
    setAudioCurrentTime(0);
    setAudioDuration(0);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsTtsSpeaking(false);
    }

    const url = `https://bible.helloao.org/api/${settings.bibleTranslation}/${selectedBookId}/${selectedChapter}.json`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        const parsed: ParsedVerse[] = [];
        let pendingHeading: string | undefined;

        const items = data?.chapter?.content || [];
        for (const item of items) {
          if (item.type === 'heading') {
            const h = extractTextFromContent(item.content).trim();
            if (h) pendingHeading = h;
          } else if (item.type === 'verse') {
            const text = extractTextFromContent(item.content).replace(/\s+/g, ' ').trim();
            if (text) {
              parsed.push({
                number: Number(item.number),
                text,
                heading: pendingHeading,
              });
              pendingHeading = undefined;
            }
          }
        }

        setVerses(parsed);
        setAudioLinks(data?.thisChapterAudioLinks || {});
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError(t.bible.errorLoading);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [settings.bibleTranslation, selectedBookId, selectedChapter, reloadNonce, t.bible.errorLoading]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const primaryAudioUrl = useMemo(() => {
    const customBase = settings.customAudioBaseUrl?.trim();
    if (customBase) {
      const orderPadded = String(activeBook.order).padStart(2, '0');
      const chapterPadded = String(selectedChapter).padStart(3, '0');
      return customBase
        .replace(/\{book\}/gi, selectedBookId)
        .replace(/\{bookOrder\}/gi, orderPadded)
        .replace(/\{chapter\}/gi, String(selectedChapter))
        .replace(/\{chapter3\}/gi, chapterPadded);
    }
    const keys = Object.keys(audioLinks);
    if (keys.length > 0 && audioLinks[keys[0]]) {
      return audioLinks[keys[0]];
    }
    if (settings.bibleNarrator === 'adel_nasohi') {
      return `https://audio.bible.helloao.org/api/arb_vdv/${selectedBookId}/${selectedChapter}/audio/wordproject.mp3`;
    }
    return null;
  }, [
    settings.customAudioBaseUrl,
    settings.bibleNarrator,
    activeBook.order,
    audioLinks,
    selectedBookId,
    selectedChapter,
  ]);

  const useMp3Player =
    settings.bibleNarrator === 'adel_nasohi' && Boolean(primaryAudioUrl);

  useEffect(() => {
    setAudioError(null);
    setIsAudioLoading(false);
    if (autoAdvancePlayRef.current && useMp3Player && audioRef.current) {
      autoAdvancePlayRef.current = false;
      const el = audioRef.current;
      el.playbackRate = playbackRate;
      setIsAudioLoading(true);
      void el
        .play()
        .then(() => {
          setIsAudioPlaying(true);
          setIsAudioLoading(false);
        })
        .catch(() => {
          setIsAudioPlaying(false);
          setIsAudioLoading(false);
        });
    }
  }, [primaryAudioUrl, useMp3Player, playbackRate]);

  const handleToggleMp3 = async () => {
    const el = audioRef.current;
    if (!el || !primaryAudioUrl) return;
    setAudioError(null);
    if (el.paused) {
      setIsAudioLoading(true);
      try {
        el.playbackRate = playbackRate;
        await el.play();
        setIsAudioPlaying(true);
        setIsAudioLoading(false);
      } catch {
        setIsAudioPlaying(false);
        setIsAudioLoading(false);
        setAudioError(
          isAr
            ? 'تعذر تشغيل الملف الصوتي. جرّب إعادة المحاولة أو التبديل للقارئ المدمج.'
            : 'Unable to play chapter audio. Retry or switch to Voice Reader.'
        );
      }
    } else {
      el.pause();
      setIsAudioPlaying(false);
    }
  };

  const handleSeekOffset = (deltaSeconds: number) => {
    const el = audioRef.current;
    if (!el) return;
    const next = Math.max(0, Math.min(el.duration || 0, el.currentTime + deltaSeconds));
    el.currentTime = next;
    setAudioCurrentTime(next);
  };

  const handleToggleTts = (customText?: string) => {
    if (!('speechSynthesis' in window)) return;
    if (isTtsSpeaking && !customText) {
      window.speechSynthesis.cancel();
      setIsTtsSpeaking(false);
      return;
    }
    const fullText = customText || verses.map((v) => v.text).join(' ');
    if (!fullText) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.lang = 'ar-EG';
    utterance.rate = playbackRate;
    utterance.onend = () => setIsTtsSpeaking(false);
    utterance.onerror = () => setIsTtsSpeaking(false);
    setIsTtsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  };

  const filteredBooks = useMemo(() => {
    const q = stripArabicDiacritics(bookSearch.trim().toLowerCase());
    return BIBLE_BOOKS.filter((book) => {
      if (!q && book.testament !== testamentTab) return false;
      if (!q) return true;
      return (
        stripArabicDiacritics(book.name.toLowerCase()).includes(q) ||
        stripArabicDiacritics(book.commonName.toLowerCase()).includes(q) ||
        book.englishName.toLowerCase().includes(q)
      );
    });
  }, [testamentTab, bookSearch]);

  const displayedVerses = useMemo(() => {
    const q = stripArabicDiacritics(verseQuery.trim().toLowerCase());
    if (!q) return verses;
    return verses.filter((v) =>
      stripArabicDiacritics(v.text.toLowerCase()).includes(q) ||
      String(v.number) === normalizeArabicDigits(q)
    );
  }, [verses, verseQuery]);

  const handleVerseSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeArabicDigits(verseQuery.trim());
    const match = normalized.match(/^(.+?)\s+(\d+)$/);
    if (match) {
      const bookToken = stripArabicDiacritics(match[1].trim().toLowerCase());
      const chapNum = Number(match[2]);
      const matchedBook = BIBLE_BOOKS.find(
        (b) =>
          stripArabicDiacritics(b.commonName.toLowerCase()).includes(bookToken) ||
          stripArabicDiacritics(b.name.toLowerCase()).includes(bookToken) ||
          b.englishName.toLowerCase().includes(bookToken)
      );
      if (matchedBook && chapNum >= 1 && chapNum <= matchedBook.numberOfChapters) {
        onSelectReference(matchedBook.id, chapNum);
        setVerseQuery('');
      }
    }
  };

  const chapterStudyNotes = useMemo(
    () => STUDY_NOTES.filter((n) => n.bookId === selectedBookId && n.chapter === selectedChapter),
    [selectedBookId, selectedChapter]
  );

  const chapterSummary = CHAPTER_SUMMARIES[selectedBookId];

  const userNotesMap = useMemo(() => {
    const map = new Map<string, UserBibleNote>();
    for (const n of userNotes) {
      map.set(n.key, n);
    }
    return map;
  }, [userNotes]);

  const userHighlightsMap = useMemo(() => {
    const map = new Map<string, UserBibleHighlight>();
    for (const h of userHighlights) {
      map.set(h.key, h);
    }
    return map;
  }, [userHighlights]);

  const fontSizeClass = {
    sm: 'text-base leading-[2]',
    md: 'text-lg leading-[2.1]',
    lg: 'text-xl leading-[2.2]',
    xl: 'text-2xl leading-[2.3]',
  }[settings.bibleFontSize];

  const handleOpenVerseNote = (verse: ParsedVerse) => {
    const key = `${selectedBookId}-${selectedChapter}-${verse.number}`;
    const existing = userNotesMap.get(key);
    setEditingVerse(verse);
    setNoteDraft(existing?.note || '');
    setSideTab('notes');
  };

  const handleSaveVerseNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVerse || !noteDraft.trim()) return;
    const key = `${selectedBookId}-${selectedChapter}-${editingVerse.number}`;
    onSaveUserNote({
      key,
      bookId: selectedBookId,
      chapter: selectedChapter,
      verse: editingVerse.number,
      textSnippet: editingVerse.text.slice(0, 90),
      note: noteDraft.trim(),
      updatedAt: new Date().toISOString(),
    });
    setEditingVerse(null);
    setNoteDraft('');
  };

  const handleCopyVerse = (verse: ParsedVerse) => {
    const citation = isAr
      ? `${activeBook.commonName} ${toArabicDigits(selectedChapter)} : ${toArabicDigits(verse.number)}`
      : `${activeBook.englishName} ${selectedChapter}:${verse.number}`;
    const formatted = `«${verse.text}» (${citation})`;
    void navigator.clipboard.writeText(formatted);
    setCopiedVerseNum(verse.number);
    setTimeout(() => setCopiedVerseNum(null), 1600);
  };

  const handleSelectHighlight = (verse: ParsedVerse, color: BibleHighlightColor) => {
    if (!onToggleHighlight) return;
    const key = `${selectedBookId}-${selectedChapter}-${verse.number}`;
    const existing = userHighlightsMap.get(key);
    if (existing?.color === color) {
      onToggleHighlight(null, key);
    } else {
      onToggleHighlight(
        {
          key,
          bookId: selectedBookId,
          chapter: selectedChapter,
          verse: verse.number,
          textSnippet: verse.text.slice(0, 100),
          color,
        },
        key
      );
    }
  };

  const handlePrevChapter = () => {
    if (selectedChapter > 1) {
      onSelectReference(selectedBookId, selectedChapter - 1);
    }
  };

  const handleNextChapter = () => {
    if (selectedChapter < activeBook.numberOfChapters) {
      onSelectReference(selectedBookId, selectedChapter + 1);
    }
  };

  const handleAudioEnded = () => {
    setIsAudioPlaying(false);
    if (autoAdvance && selectedChapter < activeBook.numberOfChapters) {
      autoAdvancePlayRef.current = true;
      onSelectReference(selectedBookId, selectedChapter + 1);
    }
  };

  return (
    <section className="space-y-4">
      {/* 1. Study Bible App Top Control Bar */}
      <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Book + Chapter App Selector Button */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setIsBookPickerOpen((v) => !v)}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white font-bold text-sm transition-colors"
            >
              <BookOpen className="w-4 h-4 text-[#E6B94D]" />
              <span>
                {isAr
                  ? `${activeBook.name} · ${toArabicDigits(selectedChapter)}`
                  : `${activeBook.englishName} · ${selectedChapter}`}
              </span>
              <ChevronDown className="w-4 h-4 text-[#E6B94D]" />
            </button>

            <select
              aria-label={t.bible.translation}
              value={settings.bibleTranslation}
              onChange={(e) =>
                onChangeTranslation(e.target.value as BibleTranslation['id'])
              }
              className="min-h-[42px] px-3 py-2 text-xs font-bold rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-slate-100"
            >
              {BIBLE_TRANSLATIONS.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {isAr ? tr.shortAr : tr.shortEn}
                </option>
              ))}
            </select>
          </div>

          {/* Search & Typography Controls */}
          <div className="flex flex-wrap items-center gap-2 flex-1 sm:flex-initial justify-end">
            <form onSubmit={handleVerseSearchSubmit} className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={verseQuery}
                onChange={(e) => setVerseQuery(e.target.value)}
                placeholder={
                  isAr ? 'ابحث في الأصحاح أو اكتب: مزمور 23' : 'Search or jump (e.g. Psalm 23)'
                }
                className="w-full min-h-[40px] ps-9 pe-3 py-1.5 text-xs rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D5C63]"
              />
            </form>

            <div className="flex items-center border border-[#D8E2E4] dark:border-[#213038] rounded-xl overflow-hidden">
              {(['sm', 'md', 'lg', 'xl'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onChangeFontSize(sz)}
                  className={`min-h-[38px] px-2.5 text-xs font-bold transition-colors ${
                    settings.bibleFontSize === sz
                      ? 'bg-[#0D5C63] text-white'
                      : 'bg-white dark:bg-[#131B20] text-slate-600 dark:text-slate-400 hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C]'
                  }`}
                >
                  {sz === 'sm' ? 'أ-' : sz === 'md' ? 'أ' : sz === 'lg' ? 'أ+' : 'أ++'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPaperWarm((w) => !w)}
              className={`min-h-[38px] px-3 text-xs font-bold rounded-xl border transition-colors ${
                paperWarm
                  ? 'bg-[#F3E7C9] border-[#C69214] text-[#4E3814]'
                  : 'border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300'
              }`}
            >
              {isAr ? 'ورق دافئ' : 'Warm Paper'}
            </button>
          </div>
        </div>

        {/* Quick Study Passages Shortcut Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {STUDY_QUICK_PASSAGES.map((item) => {
            const active =
              item.bookId === selectedBookId && item.chapter === selectedChapter;
            return (
              <button
                key={`${item.bookId}-${item.chapter}`}
                type="button"
                onClick={() => onSelectReference(item.bookId, item.chapter)}
                className={`min-h-[32px] px-3 py-1 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#6B4C7B] text-white'
                    : 'bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300 hover:border-[#6B4C7B]'
                }`}
              >
                {isAr ? item.labelAr : item.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable Book & Chapter Picker Modal/Drawer */}
      {isBookPickerOpen && (
        <div className="bg-white dark:bg-[#131B20] border border-[#C69214]/60 rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTestamentTab('OT')}
                className={`min-h-[38px] px-4 text-xs font-bold rounded-xl transition-colors ${
                  testamentTab === 'OT'
                    ? 'bg-[#0D5C63] text-white'
                    : 'bg-[#FAF8F5] dark:bg-[#0B1114] text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.bible.oldTestament}
              </button>
              <button
                type="button"
                onClick={() => setTestamentTab('NT')}
                className={`min-h-[38px] px-4 text-xs font-bold rounded-xl transition-colors ${
                  testamentTab === 'NT'
                    ? 'bg-[#0D5C63] text-white'
                    : 'bg-[#FAF8F5] dark:bg-[#0B1114] text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.bible.newTestament}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsBookPickerOpen(false)}
              aria-label={t.actions.close}
              className="p-2 rounded-lg text-slate-500 hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="search"
              value={bookSearch}
              onChange={(e) => setBookSearch(e.target.value)}
              placeholder={t.bible.searchBooks}
              className="w-full min-h-[40px] ps-9 pe-3 py-2 text-xs rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-64 overflow-y-auto pe-1">
              {filteredBooks.map((book) => {
                const active = book.id === selectedBookId;
                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => onSelectReference(book.id, 1)}
                    className={`min-h-[40px] flex items-center justify-between px-3 py-2 text-start text-xs rounded-xl border transition-colors ${
                      active
                        ? 'bg-[#0D5C63] border-[#0D5C63] text-white font-bold'
                        : 'border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300 hover:border-[#0D5C63]'
                    }`}
                  >
                    <span className="truncate">{isAr ? book.name : book.englishName}</span>
                    <span className="text-[11px] font-mono-tabular opacity-75">
                      {book.numberOfChapters}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="md:col-span-5 border-t md:border-t-0 md:border-s border-[#D8E2E4] dark:border-[#213038] pt-3 md:pt-0 md:ps-4 space-y-2">
              <p className="text-xs font-bold text-[#6B4C7B] dark:text-[#E6B94D]">
                {t.bible.chapter} — {isAr ? activeBook.name : activeBook.englishName}
              </p>
              <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5 max-h-56 overflow-y-auto">
                {Array.from({ length: activeBook.numberOfChapters }, (_, idx) => idx + 1).map(
                  (ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => {
                        onSelectReference(selectedBookId, ch);
                        setIsBookPickerOpen(false);
                      }}
                      className={`min-h-[38px] text-xs font-mono-tabular rounded-lg border transition-colors ${
                        ch === selectedChapter
                          ? 'bg-[#C69214] border-[#C69214] text-white font-bold'
                          : 'border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300 hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C]'
                      }`}
                    >
                      {isAr ? toArabicDigits(ch) : ch}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Integrated Study Bible Audio Player (Dr. Adel Nasohi / Voice Reader) */}
      <div className="rounded-2xl bg-[#131B20] text-white border border-[#D4AF37]/40 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Mic className="w-4 h-4 text-[#E6B94D]" />
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#E6B94D]">
                {settings.bibleNarrator === 'adel_nasohi'
                  ? t.bible.narratorAdel
                  : t.bible.narratorTts}
              </p>
              <p className="text-[11px] text-slate-300">
                {isAr
                  ? `${activeBook.name} — الأصحاح ${toArabicDigits(selectedChapter)}`
                  : `${activeBook.englishName} — Chapter ${selectedChapter}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onChangeNarrator(
                  settings.bibleNarrator === 'adel_nasohi' ? 'tts' : 'adel_nasohi'
                )
              }
              className="min-h-[34px] px-3 text-xs font-semibold rounded-lg border border-white/20 bg-[#0B1114] text-slate-200 hover:text-white transition-colors"
            >
              {settings.bibleNarrator === 'adel_nasohi'
                ? isAr
                  ? 'تبديل للقارئ المدمج'
                  : 'Switch to Voice Reader'
                : isAr
                ? 'صوت د. عادل نصحي'
                : 'Dr. Adel Nasohi Audio'}
            </button>

            {[0.75, 1, 1.25, 1.5].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRateChange(r)}
                className={`min-h-[34px] px-2.5 text-xs font-mono-tabular rounded-lg border transition-colors ${
                  playbackRate === r
                    ? 'bg-[#6B4C7B] text-white border-[#6B4C7B]'
                    : 'border-white/15 bg-[#0B1114] text-slate-300'
                }`}
              >
                {r}x
              </button>
            ))}

            <button
              type="button"
              onClick={() => setAutoAdvance((a) => !a)}
              className={`min-h-[34px] px-2.5 text-xs font-semibold rounded-lg border transition-colors ${
                autoAdvance
                  ? 'bg-[#C69214] border-[#C69214] text-white'
                  : 'border-white/15 bg-[#0B1114] text-slate-300'
              }`}
            >
              {isAr ? 'تلقائي' : 'Auto Next'}
            </button>
          </div>
        </div>

        {useMp3Player && primaryAudioUrl ? (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <audio
                ref={audioRef}
                src={primaryAudioUrl}
                onLoadStart={() => setIsAudioLoading(true)}
                onCanPlay={() => setIsAudioLoading(false)}
                onTimeUpdate={(e) => setAudioCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration)}
                onEnded={handleAudioEnded}
                onError={() => {
                  setIsAudioPlaying(false);
                  setIsAudioLoading(false);
                }}
              />
              <button
                type="button"
                onClick={handleToggleMp3}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-bold rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white transition-colors whitespace-nowrap"
              >
                {isAudioLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-[#E6B94D]" />
                    <span>{isAr ? 'جاري التحميل...' : 'Loading...'}</span>
                  </>
                ) : isAudioPlaying ? (
                  <>
                    <Pause className="w-4 h-4 text-[#E6B94D]" />
                    <span>{t.actions.pause}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 text-[#E6B94D]" />
                    <span>{t.actions.listenChapter}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSeekOffset(-15)}
                aria-label="Rewind 15s"
                className="min-h-[38px] px-2.5 flex items-center gap-1 text-[11px] font-mono-tabular rounded-xl border border-white/15 bg-[#0B1114] text-slate-200 hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>15s</span>
              </button>

              <button
                type="button"
                onClick={() => handleSeekOffset(15)}
                aria-label="Forward 15s"
                className="min-h-[38px] px-2.5 flex items-center gap-1 text-[11px] font-mono-tabular rounded-xl border border-white/15 bg-[#0B1114] text-slate-200 hover:text-white"
              >
                <span>15s</span>
                <RotateCw className="w-3.5 h-3.5" />
              </button>

              <input
                type="range"
                min={0}
                max={audioDuration || 100}
                value={audioCurrentTime}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  if (audioRef.current) {
                    audioRef.current.currentTime = next;
                  }
                  setAudioCurrentTime(next);
                }}
                className="flex-1 min-w-[140px] accent-[#E6B94D]"
              />

              <span className="text-xs font-mono-tabular text-slate-300 whitespace-nowrap">
                {formatSeconds(audioCurrentTime)} / {formatSeconds(audioDuration)}
              </span>

              <a
                href={`/api/bible-audio?book=${encodeURIComponent(selectedBookId)}&chapter=${selectedChapter}&download=1`}
                download={`Adel-Nasohi-${selectedBookId}-${selectedChapter}.mp3`}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-xl border border-[#D4AF37]/40 bg-[#0B1114] text-[#E6B94D] hover:bg-[#1C2830] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>MP3</span>
              </a>
            </div>
            {audioError && (
              <p className="text-xs text-amber-300">{audioError}</p>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-300">{t.bible.ttsFallbackNotice}</p>
            <button
              type="button"
              onClick={() => handleToggleTts()}
              disabled={loading || verses.length === 0}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-bold rounded-xl bg-[#6B4C7B] hover:bg-[#5B3A6E] disabled:opacity-50 text-white transition-colors whitespace-nowrap"
            >
              {isTtsSpeaking ? (
                <>
                  <Square className="w-4 h-4" />
                  <span>{t.actions.stopAudio}</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-[#E6B94D]" />
                  <span>{t.actions.listenChapter}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* 3. Main Study Workspace: Scripture Reader + Study Companion */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Reading Sheet */}
        <div
          className={`lg:col-span-8 rounded-2xl border p-5 sm:p-8 space-y-6 transition-colors ${
            paperWarm
              ? 'bg-[#FBF5E6] border-[#DFC99B] text-[#2A2013]'
              : 'bg-white dark:bg-[#131B20] border-[#D8E2E4] dark:border-[#213038] text-[#1A2326] dark:text-slate-100'
          }`}
        >
          {/* Chapter Header + Prev/Next */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D4AF37]/30">
            <div>
              <h3
                className={`font-serif-display text-2xl sm:text-3xl font-bold ${
                  paperWarm ? 'text-[#5C3D0E]' : 'text-[#0D5C63] dark:text-[#E6B94D]'
                }`}
              >
                {isAr
                  ? `${activeBook.name} — الأصحاح ${toArabicDigits(selectedChapter)}`
                  : `${activeBook.englishName} — Chapter ${selectedChapter}`}
              </h3>
              <p
                className={`text-xs mt-1 ${
                  paperWarm ? 'text-[#6E5432]' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {isAr
                  ? 'اضغط على أي آية للتظليل بالألوان، عرض الشواهد والتفسير، النسخ، أو تدوين ملاحظة'
                  : 'Tap any verse to highlight, view study notes & cross-references, copy, or save a note'}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={selectedChapter <= 1}
                onClick={handlePrevChapter}
                aria-label="Previous Chapter"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-[#D8E2E4] dark:border-[#213038] disabled:opacity-35 hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C]"
              >
                <ChevronRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
              </button>
              <span className="px-2 text-xs font-mono-tabular opacity-75">
                {selectedChapter} / {activeBook.numberOfChapters}
              </span>
              <button
                type="button"
                disabled={selectedChapter >= activeBook.numberOfChapters}
                onClick={handleNextChapter}
                aria-label="Next Chapter"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-[#D8E2E4] dark:border-[#213038] disabled:opacity-35 hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C]"
              >
                <ChevronLeft className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
              </button>
            </div>
          </div>

          {/* Verses Stream */}
          {loading ? (
            <div className="py-14 text-center space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin text-[#0D5C63] dark:text-[#E6B94D] mx-auto" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t.bible.loadingChapter}
              </p>
            </div>
          ) : error ? (
            <div className="py-14 text-center space-y-3">
              <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-xl bg-[#0D5C63] text-white"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t.actions.retry}</span>
              </button>
            </div>
          ) : displayedVerses.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-semibold">
                {isAr ? 'لا توجد آيات مطابقة لبحثك في هذا الأصحاح.' : 'No verses match your search.'}
              </p>
            </div>
          ) : (
            <article dir="rtl" lang="ar" className="space-y-3 font-serif-display">
              {displayedVerses.map((v) => {
                const key = `${selectedBookId}-${selectedChapter}-${v.number}`;
                const hasNote = userNotesMap.has(key);
                const highlight = userHighlightsMap.get(key);
                const isSelected = selectedVerseNum === v.number;
                const matchingStudyNotes = chapterStudyNotes.filter(
                  (sn) =>
                    v.number >= sn.verseStart && v.number <= (sn.verseEnd ?? sn.verseStart)
                );

                return (
                  <div key={v.number} className="space-y-2">
                    {v.heading && (
                      <h4
                        className={`text-lg sm:text-xl font-bold pt-4 pb-1 ${
                          paperWarm
                            ? 'text-[#7A5108]'
                            : 'text-[#9E720A] dark:text-[#E6B94D]'
                        }`}
                      >
                        {v.heading}
                      </h4>
                    )}

                    <p
                      onClick={() =>
                        setSelectedVerseNum((prev) => (prev === v.number ? null : v.number))
                      }
                      className={`cursor-pointer rounded-xl px-3.5 py-2 transition-colors ${fontSizeClass} ${
                        highlight
                          ? HIGHLIGHT_STYLES[highlight.color].bg
                          : isSelected
                          ? 'bg-[#0D5C63]/10 dark:bg-[#0D5C63]/25'
                          : 'hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <span
                        className={`inline-block font-mono-tabular text-xs font-bold me-2 select-none ${
                          paperWarm
                            ? 'text-[#0D5C63]'
                            : 'text-[#0D5C63] dark:text-[#E6B94D]'
                        }`}
                      >
                        ({toArabicDigits(v.number)})
                      </span>
                      <span>{v.text}</span>
                      {hasNote && (
                        <Bookmark className="inline-block w-3.5 h-3.5 text-[#6B4C7B] dark:text-[#E6B94D] ms-2 fill-current" />
                      )}
                      {matchingStudyNotes.length > 0 && (
                        <span className="inline-block text-[11px] font-sans font-bold text-[#6B4C7B] dark:text-purple-300 ms-2">
                          [تفسير]
                        </span>
                      )}
                    </p>

                    {/* Inline Verse Study Action Bar */}
                    {isSelected && (
                      <div className="rounded-xl border border-[#D4AF37]/50 bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-slate-100 p-3 space-y-3 font-sans">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {/* Highlight Color Swatches */}
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                              <Highlighter className="w-3.5 h-3.5 text-[#C69214]" />
                              <span>{isAr ? 'تظليل:' : 'Highlight:'}</span>
                            </span>
                            {(Object.keys(HIGHLIGHT_STYLES) as BibleHighlightColor[]).map(
                              (col) => {
                                const activeColor = highlight?.color === col;
                                return (
                                  <button
                                    key={col}
                                    type="button"
                                    onClick={() => handleSelectHighlight(v, col)}
                                    aria-label={HIGHLIGHT_STYLES[col].labelEn}
                                    className={`w-6 h-6 rounded-full ${HIGHLIGHT_STYLES[col].swatch} transition-transform ${
                                      activeColor
                                        ? 'ring-2 ring-offset-2 ring-[#0D5C63] scale-110'
                                        : 'opacity-80 hover:opacity-100'
                                    }`}
                                  />
                                );
                              }
                            )}
                          </div>

                          {/* Verse Utility Actions */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenVerseNote(v)}
                              className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#0D5C63] text-white hover:bg-[#09474D]"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>{isAr ? 'ملاحظة' : 'Note'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleCopyVerse(v)}
                              className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 text-xs font-semibold rounded-lg border border-[#D8E2E4] dark:border-[#213038] bg-white dark:bg-[#131B20]"
                            >
                              {copiedVerseNum === v.number ? (
                                <Check className="w-3.5 h-3.5 text-[#0D5C63]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {copiedVerseNum === v.number ? t.actions.copied : t.actions.copyUrl}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleTts(v.text)}
                              className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#6B4C7B] text-white hover:bg-[#5B3A6E]"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>{isAr ? 'قراءة' : 'Speak'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Inline Study Commentary & Clickable Cross-References */}
                        {matchingStudyNotes.length > 0 && (
                          <div className="pt-2 border-t border-[#D8E2E4] dark:border-[#213038] space-y-2">
                            {matchingStudyNotes.map((sn) => (
                              <div key={sn.id} className="space-y-1.5">
                                <p className="text-xs font-bold text-[#0D5C63] dark:text-[#E6B94D]">
                                  {isAr ? sn.titleAr : sn.titleEn}
                                </p>
                                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                                  {isAr ? sn.commentaryAr : sn.commentaryEn}
                                </p>
                                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                  {sn.crossRefs.map((refStr) => {
                                    const target = parseCrossRefTarget(refStr);
                                    return target ? (
                                      <button
                                        key={refStr}
                                        type="button"
                                        onClick={() =>
                                          onSelectReference(target.bookId, target.chapter)
                                        }
                                        className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-[#0D5C63]/10 text-[#0D5C63] dark:text-[#E6B94D] hover:underline"
                                      >
                                        {refStr}
                                      </button>
                                    ) : (
                                      <span
                                        key={refStr}
                                        className="text-[11px] text-slate-500"
                                      >
                                        {refStr}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </article>
          )}

          {/* Bottom Chapter Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-[#D8E2E4] dark:border-[#213038]">
            <button
              type="button"
              disabled={selectedChapter <= 1}
              onClick={handlePrevChapter}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-bold rounded-xl border border-[#D8E2E4] dark:border-[#213038] disabled:opacity-40 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
              <span>
                {isAr
                  ? `الأصحاح ${toArabicDigits(selectedChapter - 1)}`
                  : `Chapter ${selectedChapter - 1}`}
              </span>
            </button>

            <span className="text-xs font-mono-tabular opacity-75">
              {selectedChapter} / {activeBook.numberOfChapters}
            </span>

            <button
              type="button"
              disabled={selectedChapter >= activeBook.numberOfChapters}
              onClick={handleNextChapter}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-bold rounded-xl border border-[#D8E2E4] dark:border-[#213038] disabled:opacity-40 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <span>
                {isAr
                  ? `الأصحاح ${toArabicDigits(selectedChapter + 1)}`
                  : `Chapter ${selectedChapter + 1}`}
              </span>
              <ChevronLeft className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
            </button>
          </div>
        </div>

        {/* Companion Study Panel: Commentary, Highlights & Notes */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-5 space-y-5">
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#FAF8F5] dark:bg-[#0B1114] rounded-xl">
            <button
              type="button"
              onClick={() => setSideTab('study')}
              className={`min-h-[38px] px-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                sideTab === 'study'
                  ? 'bg-[#0D5C63] text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {isAr ? 'التفسير' : 'Study'}
            </button>
            <button
              type="button"
              onClick={() => setSideTab('highlights')}
              className={`min-h-[38px] px-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                sideTab === 'highlights'
                  ? 'bg-[#C69214] text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {isAr ? `التظليل (${userHighlights.length})` : `Marks (${userHighlights.length})`}
            </button>
            <button
              type="button"
              onClick={() => setSideTab('notes')}
              className={`min-h-[38px] px-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                sideTab === 'notes'
                  ? 'bg-[#6B4C7B] text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {isAr ? `ملاحظاتي (${userNotes.length})` : `Notes (${userNotes.length})`}
            </button>
          </div>

          {sideTab === 'study' && (
            <div className="space-y-5">
              {chapterSummary && (
                <div className="space-y-2 pb-4 border-b border-[#D8E2E4] dark:border-[#213038]">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#9E720A] dark:text-[#E6B94D]">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>
                      {isAr ? `مقدمة ${activeBook.name}` : `Introduction: ${activeBook.englishName}`}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isAr ? chapterSummary.ar : chapterSummary.en}
                  </p>
                </div>
              )}

              {chapterStudyNotes.length > 0 ? (
                <div className="space-y-5">
                  {chapterStudyNotes.map((note) => (
                    <div
                      key={note.id}
                      className="space-y-2 pb-4 border-b border-[#D8E2E4] dark:border-[#213038] last:border-0 last:pb-0"
                    >
                      <p className="text-xs font-mono-tabular font-semibold text-[#6B4C7B] dark:text-purple-300">
                        {isAr
                          ? `الآيات ${toArabicDigits(note.verseStart)}${
                              note.verseEnd && note.verseEnd !== note.verseStart
                                ? `–${toArabicDigits(note.verseEnd)}`
                                : ''
                            }`
                          : `Verses ${note.verseStart}${
                              note.verseEnd && note.verseEnd !== note.verseStart
                                ? `–${note.verseEnd}`
                                : ''
                            }`}
                      </p>
                      <h5 className="text-sm font-bold text-[#1A2326] dark:text-slate-100">
                        {isAr ? note.titleAr : note.titleEn}
                      </h5>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {isAr ? note.commentaryAr : note.commentaryEn}
                      </p>
                      <div className="pt-1 space-y-1.5">
                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {t.bible.crossRefs}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {note.crossRefs.map((refStr) => {
                            const target = parseCrossRefTarget(refStr);
                            return target ? (
                              <button
                                key={refStr}
                                type="button"
                                onClick={() => onSelectReference(target.bookId, target.chapter)}
                                className="px-2 py-0.5 text-xs font-semibold rounded-md bg-[#0D5C63]/10 text-[#0D5C63] dark:text-[#E6B94D] hover:underline"
                              >
                                {refStr}
                              </button>
                            ) : (
                              <span key={refStr} className="text-xs text-[#0D5C63] dark:text-[#E6B94D]">
                                {refStr}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {t.bible.noStudyNotesForChapter}
                  </p>
                  <div className="pt-2 border-t border-[#D8E2E4] dark:border-[#213038] space-y-2">
                    <p className="text-xs font-bold text-[#0D5C63] dark:text-[#E6B94D] flex items-center gap-1.5">
                      <ListChecks className="w-3.5 h-3.5" />
                      <span>{isAr ? 'أصحاحات بها شروحات دراسية:' : 'Chapters with Study Notes:'}</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {STUDY_QUICK_PASSAGES.map((p) => (
                        <button
                          key={`${p.bookId}-${p.chapter}-rail`}
                          type="button"
                          onClick={() => onSelectReference(p.bookId, p.chapter)}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] hover:border-[#0D5C63]"
                        >
                          {isAr ? p.labelAr : p.labelEn}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {sideTab === 'highlights' && (
            <div className="space-y-3">
              {userHighlights.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {isAr
                    ? 'لم تظلّل آيات بعد. اضغط على أي آية واختر لون التظليل لحفظها هنا.'
                    : 'No highlighted verses yet. Tap any verse and select a highlight color.'}
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
                  {userHighlights.map((h) => {
                    const b = BIBLE_BOOKS.find((item) => item.id === h.bookId);
                    return (
                      <div
                        key={h.key}
                        className="p-3 rounded-xl border border-[#D8E2E4] dark:border-[#213038] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectReference(h.bookId, h.chapter)}
                            className="inline-flex items-center gap-2 text-xs font-bold text-[#0D5C63] dark:text-[#E6B94D] hover:underline"
                          >
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${HIGHLIGHT_STYLES[h.color].swatch}`}
                            />
                            <span>
                              {isAr ? b?.commonName : b?.englishName} {h.chapter}:{h.verse}
                            </span>
                          </button>
                          {onToggleHighlight && (
                            <button
                              type="button"
                              onClick={() => onToggleHighlight(null, h.key)}
                              aria-label={t.actions.delete}
                              className="p-1 text-slate-400 hover:text-red-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 font-serif-display line-clamp-2">
                          «{h.textSnippet}»
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {sideTab === 'notes' && (
            <div className="space-y-4">
              {editingVerse && (
                <form
                  onSubmit={handleSaveVerseNote}
                  className="p-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] space-y-3"
                >
                  <p className="text-xs font-semibold text-[#1A2326] dark:text-slate-200">
                    {t.bible.addPersonalNote} ({isAr ? activeBook.commonName : activeBook.englishName}{' '}
                    {selectedChapter}:{editingVerse.number})
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 font-serif-display">
                    «{editingVerse.text}»
                  </p>
                  <textarea
                    rows={3}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder={t.bible.notePlaceholder}
                    className="w-full p-2.5 text-xs rounded-lg border border-[#D8E2E4] dark:border-[#213038] bg-white dark:bg-[#131B20] text-[#1A2326] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D5C63]"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingVerse(null)}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400"
                    >
                      {t.actions.cancel}
                    </button>
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#0D5C63] text-white hover:bg-[#09474D]"
                    >
                      {t.bible.saveNote}
                    </button>
                  </div>
                </form>
              )}

              {userNotes.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {t.bible.noPersonalNotes}
                </p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {userNotes.map((n) => {
                    const b = BIBLE_BOOKS.find((item) => item.id === n.bookId);
                    return (
                      <div
                        key={n.key}
                        className="p-3 rounded-xl border border-[#D8E2E4] dark:border-[#213038] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectReference(n.bookId, n.chapter)}
                            className="text-xs font-bold text-[#0D5C63] dark:text-[#E6B94D] hover:underline"
                          >
                            {isAr ? b?.commonName : b?.englishName} {n.chapter}:{n.verse}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteUserNote(n.key)}
                            aria-label={t.actions.delete}
                            className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          {n.note}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
};
