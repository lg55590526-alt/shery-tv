import { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  BookMarked,
  BookOpen,
  Download,
  Globe,
  Library,
  Pause,
  Play,
  Plus,
  Radio,
  Settings,
  Tv,
  X,
} from 'lucide-react';
import {
  AppSection,
  AppSettings,
  LibraryTab,
  RadioStation,
  TvChannel,
  UserBibleHighlight,
  UserBibleNote,
} from './types';
import { DEFAULT_RADIO_STATIONS, DEFAULT_TV_CHANNELS, resolvePlayableUrl } from './data/channels';
import { CHRISTIAN_FILMS, CHRISTIAN_HYMNS, ChristianFilm, ChristianHymn } from './data/library';
import { getBrandLogoSrc } from './constants/branding';
import { UI_COPY } from './i18n/translations';
import { DailyVerseBanner } from './components/DailyVerseBanner';
import { TvSection } from './components/TvSection';
import { RadioSection } from './components/RadioSection';
import { BibleSection } from './components/BibleSection';
import { AgpeyaSection } from './components/AgpeyaSection';
import { LibrarySection } from './components/LibrarySection';
import { SettingsSection } from './components/SettingsSection';
import { AddChannelModal } from './components/AddChannelModal';
import { DownloadModal } from './components/DownloadModal';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_KEYS = {
  settings: 'sheri_tv_settings_v1',
  customTv: 'sheri_tv_custom_tv_v1',
  customRadio: 'sheri_tv_custom_radio_v1',
  channelOverrides: 'sheri_tv_channel_overrides_v1',
  customFilms: 'sheri_tv_custom_films_v1',
  customHymns: 'sheri_tv_custom_hymns_v1',
  favorites: 'sheri_tv_favorites_v1',
  bibleNotes: 'sheri_tv_bible_notes_v1',
  bibleHighlights: 'sheri_tv_bible_highlights_v1',
  bibleRef: 'sheri_tv_bible_ref_v1',
};

const LEGACY_KEYS: Record<string, string> = {
  sheri_tv_settings_v1: 'siri_tv_settings_v1',
  sheri_tv_custom_tv_v1: 'siri_tv_custom_tv_v1',
  sheri_tv_custom_radio_v1: 'siri_tv_custom_radio_v1',
  sheri_tv_channel_overrides_v1: 'siri_tv_channel_overrides_v1',
  sheri_tv_custom_films_v1: 'siri_tv_custom_films_v1',
  sheri_tv_custom_hymns_v1: 'siri_tv_custom_hymns_v1',
  sheri_tv_favorites_v1: 'siri_tv_favorites_v1',
  sheri_tv_bible_notes_v1: 'siri_tv_bible_notes_v1',
  sheri_tv_bible_ref_v1: 'siri_tv_bible_ref_v1',
};

const DEFAULT_SETTINGS: AppSettings = {
  language: 'ar',
  theme: 'light',
  bibleTranslation: 'arb_vdv',
  bibleFontSize: 'md',
  bibleNarrator: 'adel_nasohi',
  logoVariant: 'en',
};

const BIBLE_RADIO_QUEUE: Array<{
  bookId: string;
  chapter: number;
  labelAr: string;
  labelEn: string;
}> = [
  { bookId: 'PSA', chapter: 23, labelAr: 'المزامير — مزمور ٢٣', labelEn: 'Psalms 23' },
  { bookId: 'JHN', chapter: 1, labelAr: 'إنجيل يوحنا — الأصحاح ١', labelEn: 'John 1' },
  { bookId: 'JHN', chapter: 3, labelAr: 'إنجيل يوحنا — الأصحاح ٣', labelEn: 'John 3' },
  { bookId: 'PSA', chapter: 91, labelAr: 'المزامير — مزمور ٩١', labelEn: 'Psalms 91' },
  { bookId: 'MAT', chapter: 5, labelAr: 'إنجيل متى — الأصحاح ٥', labelEn: 'Matthew 5' },
  { bookId: 'ROM', chapter: 8, labelAr: 'رسالة رومية — الأصحاح ٨', labelEn: 'Romans 8' },
  { bookId: '1CO', chapter: 13, labelAr: '١ كورنثوس — الأصحاح ١٣', labelEn: '1 Corinthians 13' },
  { bookId: 'PHP', chapter: 4, labelAr: 'رسالة فيلبي — الأصحاح ٤', labelEn: 'Philippians 4' },
];

const PSALMS_RADIO_QUEUE: Array<{
  bookId: string;
  chapter: number;
  labelAr: string;
  labelEn: string;
}> = [
  { bookId: 'PSA', chapter: 1, labelAr: 'سفر المزامير — مزمور ١', labelEn: 'Psalm 1' },
  { bookId: 'PSA', chapter: 23, labelAr: 'سفر المزامير — مزمور ٢٣', labelEn: 'Psalm 23' },
  { bookId: 'PSA', chapter: 27, labelAr: 'سفر المزامير — مزمور ٢٧', labelEn: 'Psalm 27' },
  { bookId: 'PSA', chapter: 46, labelAr: 'سفر المزامير — مزمور ٤٦', labelEn: 'Psalm 46' },
  { bookId: 'PSA', chapter: 51, labelAr: 'سفر المزامير — مزمور ٥١', labelEn: 'Psalm 51' },
  { bookId: 'PSA', chapter: 91, labelAr: 'سفر المزامير — مزمور ٩١', labelEn: 'Psalm 91' },
  { bookId: 'PSA', chapter: 103, labelAr: 'سفر المزامير — مزمور ١٠٣', labelEn: 'Psalm 103' },
  { bookId: 'PSA', chapter: 121, labelAr: 'سفر المزامير — مزمور ١٢١', labelEn: 'Psalm 121' },
  { bookId: 'PSA', chapter: 150, labelAr: 'سفر المزامير — مزمور ١٥٠', labelEn: 'Psalm 150' },
];

// Brand logo resolution handled via getBrandLogoSrc(settings)

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key) || (LEGACY_KEYS[key] ? localStorage.getItem(LEGACY_KEYS[key]) : null);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() =>
    loadJson<AppSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [customTvChannels, setCustomTvChannels] = useState<TvChannel[]>(() =>
    loadJson<TvChannel[]>(STORAGE_KEYS.customTv, [])
  );
  const [customRadioStations, setCustomRadioStations] = useState<RadioStation[]>(() =>
    loadJson<RadioStation[]>(STORAGE_KEYS.customRadio, [])
  );
  const [channelStreamOverrides, setChannelStreamOverrides] = useState<Record<string, string>>(() =>
    loadJson<Record<string, string>>(STORAGE_KEYS.channelOverrides, {})
  );
  const [customFilms, setCustomFilms] = useState<ChristianFilm[]>(() =>
    loadJson<ChristianFilm[]>(STORAGE_KEYS.customFilms, [])
  );
  const [customHymns, setCustomHymns] = useState<ChristianHymn[]>(() =>
    loadJson<ChristianHymn[]>(STORAGE_KEYS.customHymns, [])
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.favorites, [])
  );
  const [userNotes, setUserNotes] = useState<UserBibleNote[]>(() =>
    loadJson<UserBibleNote[]>(STORAGE_KEYS.bibleNotes, [])
  );
  const [userHighlights, setUserHighlights] = useState<UserBibleHighlight[]>(() =>
    loadJson<UserBibleHighlight[]>(STORAGE_KEYS.bibleHighlights, [])
  );
  const [bibleRef, setBibleRef] = useState<{ bookId: string; chapter: number }>(() =>
    loadJson<{ bookId: string; chapter: number }>(STORAGE_KEYS.bibleRef, {
      bookId: 'JHN',
      chapter: 1,
    })
  );

  const [activeSection, setActiveSection] = useState<AppSection>('tv');
  const [libraryTab, setLibraryTab] = useState<LibraryTab>('films');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  // Global Sleep Timer state
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);
  const [sleepSignal, setSleepSignal] = useState(0);

  const allTvChannels = useMemo(
    () =>
      [...customTvChannels, ...DEFAULT_TV_CHANNELS].map((ch) =>
        channelStreamOverrides[ch.id]
          ? { ...ch, streamUrl: channelStreamOverrides[ch.id], quality: 'LIVE' }
          : ch
      ),
    [customTvChannels, channelStreamOverrides]
  );

  const allRadioStations = useMemo(
    () => [...customRadioStations, ...DEFAULT_RADIO_STATIONS],
    [customRadioStations]
  );

  const allFilms = useMemo(
    () => [...customFilms, ...CHRISTIAN_FILMS],
    [customFilms]
  );

  const allHymns = useMemo(
    () => [...customHymns, ...CHRISTIAN_HYMNS],
    [customHymns]
  );

  const headerLogoSrc = getBrandLogoSrc(settings);

  useEffect(() => {
    setLogoError(false);
  }, [headerLogoSrc]);

  const [activeTvChannelId, setActiveTvChannelId] = useState<string>(
    () => allTvChannels[0]?.id || 'ctv'
  );
  const activeTvChannel = useMemo(
    () => allTvChannels.find((c) => c.id === activeTvChannelId) || allTvChannels[0],
    [allTvChannels, activeTvChannelId]
  );

  // Persistent Radio Audio Controller across all tabs (supports MP3/AAC + HLS .m3u8 + Bible Radio)
  const radioAudioRef = useRef<HTMLAudioElement | null>(null);
  const radioHlsRef = useRef<Hls | null>(null);
  const [activeRadioStation, setActiveRadioStation] = useState<RadioStation | null>(null);
  const [isRadioPlaying, setIsRadioPlaying] = useState(false);
  const [isRadioLoading, setIsRadioLoading] = useState(false);
  const [radioError, setRadioError] = useState<string | null>(null);
  const [bibleQueueIdx, setBibleQueueIdx] = useState(0);

  const t = UI_COPY[settings.language];
  const isAr = settings.language === 'ar';

  useEffect(() => {
    const html = document.documentElement;
    html.lang = settings.language;
    html.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
    if (settings.theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customTv, JSON.stringify(customTvChannels));
  }, [customTvChannels]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customRadio, JSON.stringify(customRadioStations));
  }, [customRadioStations]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.channelOverrides,
      JSON.stringify(channelStreamOverrides)
    );
  }, [channelStreamOverrides]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customFilms, JSON.stringify(customFilms));
  }, [customFilms]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customHymns, JSON.stringify(customHymns));
  }, [customHymns]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.bibleNotes, JSON.stringify(userNotes));
  }, [userNotes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.bibleHighlights, JSON.stringify(userHighlights));
  }, [userHighlights]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.bibleRef, JSON.stringify(bibleRef));
  }, [bibleRef]);

  useEffect(() => {
    return () => {
      if (radioHlsRef.current) {
        radioHlsRef.current.destroy();
        radioHlsRef.current = null;
      }
    };
  }, []);

  // Global Sleep Timer Countdown
  useEffect(() => {
    if (sleepRemainingSec === null) return;
    if (sleepRemainingSec <= 0) {
      setSleepRemainingSec(null);
      setSleepSignal((s) => s + 1);
      const el = radioAudioRef.current;
      if (el && !el.paused) {
        el.pause();
        setIsRadioPlaying(false);
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    const timer = window.setTimeout(() => {
      setSleepRemainingSec((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [sleepRemainingSec]);

  const handleSetSleepTimer = (minutes: number | null) => {
    if (minutes === null) {
      setSleepRemainingSec(null);
    } else {
      setSleepRemainingSec(minutes * 60);
    }
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getBibleRadioMp3Url = (scheme: string, index: number) => {
    const queue = scheme.includes('psalms_adel') ? PSALMS_RADIO_QUEUE : BIBLE_RADIO_QUEUE;
    const item = queue[index % queue.length];
    return `https://audio.bible.helloao.org/api/arb_vdv/${item.bookId}/${item.chapter}/audio/wordproject.mp3`;
  };

  const handlePlayRadioStation = async (station: RadioStation, queueIndex = bibleQueueIdx) => {
    const el = radioAudioRef.current;
    if (!el) return;
    setRadioError(null);
    setIsRadioLoading(true);
    setActiveRadioStation(station);

    if (radioHlsRef.current) {
      radioHlsRef.current.destroy();
      radioHlsRef.current = null;
    }

    const rawUrl = station.streamUrl.trim();
    if (rawUrl.startsWith('bible-radio://')) {
      el.src = getBibleRadioMp3Url(rawUrl, queueIndex);
      try {
        await el.play();
        setIsRadioPlaying(true);
        setIsRadioLoading(false);
      } catch {
        setIsRadioPlaying(false);
        setIsRadioLoading(false);
        setRadioError(t.radio.audioError);
      }
      return;
    }

    const playableUrl = resolvePlayableUrl(rawUrl);
    if (rawUrl.includes('.m3u8') && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        manifestLoadingTimeOut: 14000,
      });
      radioHlsRef.current = hls;
      hls.loadSource(playableUrl);
      hls.attachMedia(el);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        void el
          .play()
          .then(() => {
            setIsRadioPlaying(true);
            setIsRadioLoading(false);
          })
          .catch(() => {
            setIsRadioPlaying(false);
            setIsRadioLoading(false);
            setRadioError(t.radio.audioError);
          });
      });
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) {
          setIsRadioPlaying(false);
          setIsRadioLoading(false);
          setRadioError(t.radio.audioError);
        }
      });
      return;
    }

    el.src = playableUrl;
    try {
      await el.play();
      setIsRadioPlaying(true);
      setIsRadioLoading(false);
    } catch {
      setIsRadioPlaying(false);
      setIsRadioLoading(false);
      setRadioError(t.radio.audioError);
    }
  };

  const handleRadioEnded = () => {
    if (activeRadioStation?.streamUrl.startsWith('bible-radio://')) {
      const queue = activeRadioStation.streamUrl.includes('psalms_adel')
        ? PSALMS_RADIO_QUEUE
        : BIBLE_RADIO_QUEUE;
      const nextIdx = (bibleQueueIdx + 1) % queue.length;
      setBibleQueueIdx(nextIdx);
      void handlePlayRadioStation(activeRadioStation, nextIdx);
    } else {
      setIsRadioPlaying(false);
    }
  };

  const handleToggleRadioPlay = async () => {
    const el = radioAudioRef.current;
    if (!el || !activeRadioStation) return;
    if (el.paused) {
      setRadioError(null);
      setIsRadioLoading(true);
      try {
        await el.play();
        setIsRadioPlaying(true);
        setIsRadioLoading(false);
      } catch {
        setIsRadioPlaying(false);
        setIsRadioLoading(false);
        setRadioError(t.radio.audioError);
      }
    } else {
      el.pause();
      setIsRadioPlaying(false);
    }
  };

  const handleStopRadio = () => {
    if (radioHlsRef.current) {
      radioHlsRef.current.destroy();
      radioHlsRef.current = null;
    }
    const el = radioAudioRef.current;
    if (el) {
      el.pause();
      el.removeAttribute('src');
      el.load();
    }
    setIsRadioPlaying(false);
    setIsRadioLoading(false);
    setActiveRadioStation(null);
    setRadioError(null);
  };

  const handleAddTvChannel = (channel: TvChannel) => {
    setCustomTvChannels((prev) => [channel, ...prev]);
    setActiveTvChannelId(channel.id);
    setActiveSection('tv');
  };

  const handleAttachChannelStream = (channelId: string, streamUrl: string) => {
    setChannelStreamOverrides((prev) => ({ ...prev, [channelId]: streamUrl }));
  };

  const handleAddRadioStation = (station: RadioStation) => {
    setCustomRadioStations((prev) => [station, ...prev]);
    void handlePlayRadioStation(station);
    setActiveSection('radio');
  };

  const handleImportChannels = (
    target: 'tv' | 'radio',
    items: Array<{ name: string; url: string }>
  ) => {
    const stamp = Date.now();
    if (target === 'tv') {
      const added: TvChannel[] = items.map((item, idx) => ({
        id: `m3u-tv-${stamp}-${idx}`,
        nameAr: item.name,
        nameEn: item.name,
        shortCode: item.name.slice(0, 6),
        category: 'custom',
        streamUrl: item.url,
        countryAr: 'مستوردة',
        countryEn: 'Imported',
        descriptionAr: 'قناة مستوردة من قائمة M3U.',
        descriptionEn: 'Channel imported from M3U playlist.',
        quality: 'HLS',
        isCustom: true,
        accentHex: '#0D5C63',
      }));
      setCustomTvChannels((prev) => [...added, ...prev]);
      if (added[0]) setActiveTvChannelId(added[0].id);
      setActiveSection('tv');
    } else {
      const added: RadioStation[] = items.map((item, idx) => ({
        id: `m3u-radio-${stamp}-${idx}`,
        nameAr: item.name,
        nameEn: item.name,
        shortCode: item.name.slice(0, 6),
        category: 'custom',
        streamUrl: item.url,
        countryAr: 'مستوردة',
        countryEn: 'Imported',
        bitrate: 'STREAM',
        descriptionAr: 'محطة مستوردة من قائمة M3U.',
        descriptionEn: 'Station imported from M3U playlist.',
        isCustom: true,
        accentHex: '#6B4C7B',
      }));
      setCustomRadioStations((prev) => [...added, ...prev]);
      setActiveSection('radio');
    }
  };

  const handleSaveUserNote = (note: UserBibleNote) => {
    setUserNotes((prev) => {
      const filtered = prev.filter((n) => n.key !== note.key);
      return [note, ...filtered];
    });
  };

  const handleDeleteUserNote = (key: string) => {
    setUserNotes((prev) => prev.filter((n) => n.key !== key));
  };

  const handleToggleHighlight = (highlight: UserBibleHighlight | null, key: string) => {
    setUserHighlights((prev) => {
      const filtered = prev.filter((h) => h.key !== key);
      return highlight ? [highlight, ...filtered] : filtered;
    });
  };

  const handleOpenBibleRef = (bookId: string, chapter: number) => {
    setBibleRef({ bookId, chapter });
    setActiveSection('bible');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchToTvChannel = (channelId: string) => {
    const found = allTvChannels.find((c) => c.id === channelId);
    if (found) setActiveTvChannelId(found.id);
    setActiveSection('tv');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchToRadioStation = (stationId: string) => {
    const found = allRadioStations.find((s) => s.id === stationId);
    if (found) {
      void handlePlayRadioStation(found);
    }
    setActiveSection('radio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportBackup = () => {
    const payload = {
      settings,
      customTvChannels,
      customRadioStations,
      channelStreamOverrides,
      customFilms,
      customHymns,
      favorites,
      userNotes,
      userHighlights,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sheri-tv-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (jsonText: string): boolean => {
    try {
      const data = JSON.parse(jsonText);
      if (data.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
      if (Array.isArray(data.customTvChannels)) setCustomTvChannels(data.customTvChannels);
      if (Array.isArray(data.customRadioStations))
        setCustomRadioStations(data.customRadioStations);
      if (data.channelStreamOverrides && typeof data.channelStreamOverrides === 'object') {
        setChannelStreamOverrides(data.channelStreamOverrides);
      }
      if (Array.isArray(data.customFilms)) setCustomFilms(data.customFilms);
      if (Array.isArray(data.customHymns)) setCustomHymns(data.customHymns);
      if (Array.isArray(data.favorites)) setFavorites(data.favorites);
      if (Array.isArray(data.userNotes)) setUserNotes(data.userNotes);
      if (Array.isArray(data.userHighlights)) setUserHighlights(data.userHighlights);
      return true;
    } catch {
      return false;
    }
  };

  const handleResetDefaults = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  const navItems: Array<{
    id: AppSection;
    label: string;
    icon: typeof Tv;
  }> = [
    { id: 'tv', label: t.nav.tv, icon: Tv },
    { id: 'radio', label: t.nav.radio, icon: Radio },
    { id: 'bible', label: t.nav.bible, icon: BookOpen },
    { id: 'agpeya', label: t.nav.agpeya, icon: BookMarked },
    { id: 'library', label: t.nav.library, icon: Library },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const activeBibleQueue = activeRadioStation?.streamUrl.includes('psalms_adel')
    ? PSALMS_RADIO_QUEUE
    : BIBLE_RADIO_QUEUE;
  const currentBibleChapterItem =
    activeBibleQueue[bibleQueueIdx % activeBibleQueue.length];
  const bibleRadioChapterInfo = isAr
    ? `البث الكتابي الحالي: ${currentBibleChapterItem.labelAr}`
    : `Current Scripture Audio: ${currentBibleChapterItem.labelEn}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-[#F4F6F8] transition-colors pb-24">
      <audio
        ref={radioAudioRef}
        onEnded={handleRadioEnded}
        onError={() => {
          setIsRadioPlaying(false);
          setIsRadioLoading(false);
          setRadioError(t.radio.audioError);
        }}
      />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 dark:bg-[#0B1114]/95 backdrop-blur-sm border-b border-[#D8E2E4] dark:border-[#213038]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-6">
          {/* Zone 1: Brand Emblem + Wordmark (Sheri TV / شيري تي في) */}
          <button
            type="button"
            onClick={() => setActiveSection('tv')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            {!logoError && (
              <img
                src={headerLogoSrc}
                alt={t.brandEn}
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-10 h-10 rounded-xl object-cover border border-[#D4AF37]/50"
              />
            )}
            <div className="flex flex-col items-start leading-tight">
              <span className="font-serif-display text-xl sm:text-2xl font-bold tracking-tight text-[#0D5C63] dark:text-[#E6B94D]">
                {t.brand}
              </span>
              <span className="text-[10px] font-bold tracking-wider uppercase text-[#6B4C7B] dark:text-purple-300">
                {t.brandEn}
              </span>
            </div>
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold">
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#C69214] text-[#0D5C63] dark:border-[#E6B94D] dark:text-[#E6B94D]'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0D5C63] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language Switch (AR/EN), Download & Add Channel Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  language: prev.language === 'ar' ? 'en' : 'ar',
                }))
              }
              aria-label={isAr ? 'تبديل اللغة إلى الإنجليزية' : 'Switch language to Arabic'}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-bold rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-white dark:bg-[#131B20] text-[#0D5C63] dark:text-[#E6B94D] hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C] transition-colors whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{isAr ? 'EN' : 'عربي'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDownloadModalOpen(true)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-xl border border-[#D4AF37]/60 bg-white dark:bg-[#131B20] text-[#0D5C63] dark:text-[#E6B94D] hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#C69214] dark:text-[#E6B94D]" />
              <span className="hidden sm:inline">{t.actions.download}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-[#E6B94D]" />
              <span>{t.actions.addChannel}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 space-y-6">
        {activeSection === 'tv' && (
          <>
            <TvSection
              channels={allTvChannels}
              activeChannel={activeTvChannel}
              onSelectChannel={(ch) => setActiveTvChannelId(ch.id)}
              onAttachChannelStream={handleAttachChannelStream}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              onOpenAddModal={() => setIsAddModalOpen(true)}
              settings={settings}
              sleepSignal={sleepSignal}
            />
            <DailyVerseBanner
              settings={settings}
              onOpenAgpeya={() => {
                setActiveSection('agpeya');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenSynaxarium={() => {
                setLibraryTab('synaxarium');
                setActiveSection('library');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenSettings={() => {
                setActiveSection('settings');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}

        {activeSection === 'radio' && (
          <RadioSection
            stations={allRadioStations}
            activeStation={activeRadioStation}
            isRadioPlaying={isRadioPlaying}
            isRadioLoading={isRadioLoading}
            radioError={radioError}
            bibleRadioChapterInfo={
              activeRadioStation?.streamUrl.startsWith('bible-radio://')
                ? bibleRadioChapterInfo
                : null
            }
            onPlayStation={(st) => void handlePlayRadioStation(st)}
            onTogglePlay={() => void handleToggleRadioPlay()}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            settings={settings}
          />
        )}

        {activeSection === 'bible' && (
          <BibleSection
            settings={settings}
            selectedBookId={bibleRef.bookId}
            selectedChapter={bibleRef.chapter}
            onSelectReference={(bookId, chapter) => setBibleRef({ bookId, chapter })}
            onChangeTranslation={(bibleTranslation) =>
              setSettings((prev) => ({ ...prev, bibleTranslation }))
            }
            onChangeFontSize={(bibleFontSize) =>
              setSettings((prev) => ({ ...prev, bibleFontSize }))
            }
            onChangeNarrator={(bibleNarrator) =>
              setSettings((prev) => ({ ...prev, bibleNarrator }))
            }
            userNotes={userNotes}
            onSaveUserNote={handleSaveUserNote}
            onDeleteUserNote={handleDeleteUserNote}
            userHighlights={userHighlights}
            onToggleHighlight={handleToggleHighlight}
            sleepSignal={sleepSignal}
          />
        )}

        {activeSection === 'agpeya' && (
          <AgpeyaSection
            settings={settings}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onChangeFontSize={(bibleFontSize) =>
              setSettings((prev) => ({ ...prev, bibleFontSize }))
            }
            sleepSignal={sleepSignal}
          />
        )}

        {activeSection === 'library' && (
          <LibrarySection
            settings={settings}
            activeTab={libraryTab}
            onChangeTab={setLibraryTab}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            selectedBookId={bibleRef.bookId}
            selectedChapter={bibleRef.chapter}
            onSelectReference={(bookId, chapter) => setBibleRef({ bookId, chapter })}
            onChangeTranslation={(bibleTranslation) =>
              setSettings((prev) => ({ ...prev, bibleTranslation }))
            }
            onChangeFontSize={(bibleFontSize) =>
              setSettings((prev) => ({ ...prev, bibleFontSize }))
            }
            onChangeNarrator={(bibleNarrator) =>
              setSettings((prev) => ({ ...prev, bibleNarrator }))
            }
            userNotes={userNotes}
            onSaveUserNote={handleSaveUserNote}
            onDeleteUserNote={handleDeleteUserNote}
            userHighlights={userHighlights}
            onToggleHighlight={handleToggleHighlight}
            onSwitchToTvChannel={handleSwitchToTvChannel}
            onSwitchToRadioStation={handleSwitchToRadioStation}
            customFilms={customFilms}
            customHymns={customHymns}
            onAddCustomFilm={(film) => setCustomFilms((prev) => [film, ...prev])}
            onAddCustomHymn={(hymn) => setCustomHymns((prev) => [hymn, ...prev])}
            sleepSignal={sleepSignal}
          />
        )}

        {activeSection === 'settings' && (
          <SettingsSection
            settings={settings}
            onUpdateSettings={(next) => setSettings((prev) => ({ ...prev, ...next }))}
            sleepRemainingSec={sleepRemainingSec}
            onSetSleepTimer={handleSetSleepTimer}
            customTvChannels={customTvChannels}
            customRadioStations={customRadioStations}
            onAddTvChannel={handleAddTvChannel}
            onAddRadioStation={handleAddRadioStation}
            onDeleteCustomTv={(id) => {
              setCustomTvChannels((prev) => prev.filter((c) => c.id !== id));
              if (activeTvChannel.id === id) {
                setActiveTvChannelId(DEFAULT_TV_CHANNELS[0].id);
              }
            }}
            onDeleteCustomRadio={(id) => {
              setCustomRadioStations((prev) => prev.filter((s) => s.id !== id));
              if (activeRadioStation?.id === id) {
                handleStopRadio();
              }
            }}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            onOpenDownloadModal={() => setIsDownloadModalOpen(true)}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onResetDefaults={handleResetDefaults}
          />
        )}
      </main>

      {/* Persistent Mini Radio Player Bar across Tabs */}
      {activeRadioStation && activeSection !== 'radio' && (
        <div className="sticky bottom-20 z-30 bg-[#6B4C7B] text-white border-t border-[#D4AF37]/40 px-4 py-2.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setActiveSection('radio')}
              className="flex items-center gap-3 min-w-0 text-start"
            >
              <Radio className="w-4 h-4 text-[#E6B94D] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">
                  {isAr ? activeRadioStation.nameAr : activeRadioStation.nameEn}
                </p>
                <p className="text-[11px] text-purple-100 truncate">
                  {activeRadioStation.streamUrl.startsWith('bible-radio://')
                    ? bibleRadioChapterInfo
                    : t.radio.nowListening}
                </p>
              </div>
            </button>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleToggleRadioPlay()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#C69214] hover:bg-[#B48312] text-white transition-colors"
              >
                {isRadioPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>{t.actions.pause}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>{t.actions.play}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleStopRadio}
                aria-label={t.actions.stop}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Editorial Footer */}
      <footer className="border-t border-[#D8E2E4] dark:border-[#213038] bg-white/70 dark:bg-[#0B1114]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2 text-center sm:text-start">
            <span className="font-semibold text-[#0D5C63] dark:text-[#E6B94D]">
              {t.footer.brandLine}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#6B4C7B] dark:text-purple-300 font-semibold">
              {t.footer.presenter}
            </span>
          </div>
          <p>{t.footer.note}</p>
        </div>
      </footer>

      {/* Large, High-Contrast Bottom Switcher Navigation Bar */}
      <nav
        aria-label="Bottom Section Switcher"
        className="fixed bottom-0 inset-x-0 z-40 h-20 bg-[#FAF8F5]/95 dark:bg-[#0B1114]/95 backdrop-blur-md border-t-2 border-[#D4AF37]/45 shadow-[0_-6px_24px_rgba(0,0,0,0.08)]"
      >
        <div className="max-w-5xl mx-auto h-full px-1 sm:px-4 grid grid-cols-6 items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`h-[68px] rounded-2xl flex flex-col items-center justify-center gap-1 transition-all px-1 ${
                  active
                    ? 'bg-[#0D5C63] text-white dark:bg-[#E6B94D] dark:text-[#0B1114] shadow-sm'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-[#0D5C63]/10 dark:hover:bg-white/10'
                }`}
              >
                <Icon
                  strokeWidth={active ? 2.4 : 2}
                  className={`w-7 h-7 sm:w-8 sm:h-8 shrink-0 ${
                    active ? 'text-[#E6B94D] dark:text-[#0B1114]' : 'text-[#0D5C63] dark:text-[#E6B94D]'
                  }`}
                />
                <span className="text-[11px] sm:text-xs font-bold truncate max-w-full leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <AddChannelModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddTvChannel={handleAddTvChannel}
        onAddRadioStation={handleAddRadioStation}
        onImportChannels={handleImportChannels}
        settings={settings}
      />

      <DownloadModal
        isOpen={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)}
        settings={settings}
        tvChannels={allTvChannels}
        radioStations={allRadioStations}
        films={allFilms}
        hymns={allHymns}
        favorites={favorites}
        userNotes={userNotes}
        userHighlights={userHighlights}
        onExportBackup={handleExportBackup}
      />

      <OfflineIndicator language={settings.language} />
    </div>
  );
}
