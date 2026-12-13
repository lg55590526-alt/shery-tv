import React, { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Heart,
  Link2,
  Maximize2,
  Monitor,
  Pause,
  PictureInPicture2,
  Play,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Tv,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppSettings, TvCategory, TvChannel } from '../types';
import { resolvePlayableUrl } from '../data/channels';
import { UI_COPY } from '../i18n/translations';

interface TvSectionProps {
  channels: TvChannel[];
  activeChannel: TvChannel;
  onSelectChannel: (channel: TvChannel) => void;
  onAttachChannelStream: (channelId: string, streamUrl: string) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenAddModal: () => void;
  settings: AppSettings;
  sleepSignal?: number;
}

const INITIAL_VISIBLE_CHANNELS = 18;

export const TvSection: React.FC<TvSectionProps> = ({
  channels,
  activeChannel,
  onSelectChannel,
  onAttachChannelStream,
  favorites,
  onToggleFavorite,
  onOpenAddModal,
  settings,
  sleepSignal = 0,
}) => {
  const t = UI_COPY[settings.language];
  const isAr = settings.language === 'ar';

  const [selectedCategory, setSelectedCategory] = useState<TvCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [showAllChannels, setShowAllChannels] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isCoverFit, setIsCoverFit] = useState(false);
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [qualityLevels, setQualityLevels] = useState<Array<{ index: number; height: number }>>([]);
  const [currentLevel, setCurrentLevel] = useState<number>(-1);

  const [isLoadingStream, setIsLoadingStream] = useState(true);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [customStreamDraft, setCustomStreamDraft] = useState('');
  const [brokenLogoIds, setBrokenLogoIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (sleepSignal > 0 && videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  }, [sleepSignal]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeChannel) return;

    setCustomStreamDraft('');
    setQualityLevels([]);
    setCurrentLevel(-1);
    setShowQualityMenu(false);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const rawUrl = activeChannel.streamUrl.trim();
    if (!rawUrl) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      setIsLoadingStream(false);
      setStreamError(null);
      setIsPlaying(false);
      return;
    }

    setIsLoadingStream(true);
    setStreamError(null);
    setIsPlaying(false);

    const playableUrl = resolvePlayableUrl(rawUrl);
    const isHls = rawUrl.includes('.m3u8');

    const attemptAutoPlay = async () => {
      try {
        await video.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    };

    if (isHls && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        manifestLoadingTimeOut: 14000,
        fragLoadingTimeOut: 14000,
      });
      hlsRef.current = hls;
      hls.loadSource(playableUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
        setIsLoadingStream(false);
        setStreamError(null);
        const levels = (data.levels || []).map((lvl, index) => ({
          index,
          height: lvl.height || 0,
        }));
        setQualityLevels(levels);
        void attemptAutoPlay();
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setIsLoadingStream(false);
          setStreamError(t.tv.streamErrorDesc);
        }
      });
    } else if (isHls && video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = playableUrl;
      const onLoaded = () => {
        setIsLoadingStream(false);
        void attemptAutoPlay();
      };
      const onError = () => {
        setIsLoadingStream(false);
        setStreamError(t.tv.streamErrorDesc);
      };
      video.addEventListener('loadedmetadata', onLoaded);
      video.addEventListener('error', onError);
      return () => {
        video.removeEventListener('loadedmetadata', onLoaded);
        video.removeEventListener('error', onError);
      };
    } else {
      video.src = playableUrl;
      const onCanPlay = () => {
        setIsLoadingStream(false);
        void attemptAutoPlay();
      };
      const onError = () => {
        setIsLoadingStream(false);
        setStreamError(t.tv.streamErrorDesc);
      };
      video.addEventListener('canplay', onCanPlay);
      video.addEventListener('error', onError);
      return () => {
        video.removeEventListener('canplay', onCanPlay);
        video.removeEventListener('error', onError);
      };
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [activeChannel, reloadNonce, t.tv.streamErrorDesc]);

  const handleTogglePlay = async () => {
    const video = videoRef.current;
    if (!video || !activeChannel.streamUrl) return;
    if (video.paused) {
      try {
        await video.play();
        setIsPlaying(true);
      } catch {
        setStreamError(t.tv.streamErrorDesc);
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const handleFullscreen = () => {
    const container = playerContainerRef.current;
    if (!container) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (container.requestFullscreen) {
      void container.requestFullscreen();
    }
  };

  const handlePictureInPicture = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await video.requestPictureInPicture();
      }
    } catch {
      // Ignore if browser restricts PiP
    }
  };

  const handleSelectQuality = (levelIndex: number) => {
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelIndex;
      setCurrentLevel(levelIndex);
    }
    setShowQualityMenu(false);
  };

  const handleCopyUrl = (channel: TvChannel) => {
    const text = channel.streamUrl || channel.externalPortalUrl || '';
    if (!text) return;
    void navigator.clipboard.writeText(text);
    setCopiedId(channel.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleAttachSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customStreamDraft.trim();
    if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) return;
    onAttachChannelStream(activeChannel.id, cleaned);
    setCustomStreamDraft('');
  };

  const handleChannelCardClick = (channel: TvChannel) => {
    onSelectChannel(channel);
    playerContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const categories: { key: TvCategory; label: string }[] = [
    { key: 'all', label: t.actions.allItems },
    { key: 'coptic', label: isAr ? 'قبطية' : 'Coptic' },
    { key: 'evangelical', label: isAr ? 'إنجيلية' : 'Evangelical' },
    { key: 'catholic', label: isAr ? 'كاثوليكية' : 'Catholic' },
    { key: 'kids_praise', label: isAr ? 'أطفال وتسبيح' : 'Kids & Praise' },
    { key: 'destinations', label: isAr ? 'قنوات الوجهات' : 'Destinations' },
    { key: 'custom', label: isAr ? 'مضافة' : 'Custom' },
  ];

  const filteredChannels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return channels.filter((ch) => {
      if (selectedCategory !== 'all' && ch.category !== selectedCategory) return false;
      if (favoritesOnly && !favorites.includes(ch.id)) return false;
      if (!q) return true;
      return (
        ch.nameAr.toLowerCase().includes(q) ||
        ch.nameEn.toLowerCase().includes(q) ||
        ch.descriptionAr.toLowerCase().includes(q) ||
        ch.descriptionEn.toLowerCase().includes(q)
      );
    });
  }, [channels, selectedCategory, favoritesOnly, favorites, searchQuery]);

  const isFiltering =
    selectedCategory !== 'all' || favoritesOnly || searchQuery.trim().length > 0;
  const visibleChannels =
    isFiltering || showAllChannels
      ? filteredChannels
      : filteredChannels.slice(0, INITIAL_VISIBLE_CHANNELS);
  const hasMoreChannels = !isFiltering && filteredChannels.length > INITIAL_VISIBLE_CHANNELS;

  const activeCategoryLabel = t.tv.categories[activeChannel.category];
  const isPortalOnly = !activeChannel.streamUrl.trim();

  return (
    <section className="space-y-4">
      {/* 1. Clean Widescreen Display at Top — NO settings bar covering the video picture */}
      <div className="rounded-2xl overflow-hidden border border-[#D8E2E4] dark:border-[#213038] bg-[#0B1114] text-white shadow-sm">
        <div
          ref={playerContainerRef}
          className="relative w-full aspect-video max-h-[500px] bg-black overflow-hidden"
        >
          <video
            ref={videoRef}
            onClick={() => void handleTogglePlay()}
            className={`w-full h-full bg-black cursor-pointer ${
              isCoverFit ? 'object-cover' : 'object-contain'
            }`}
            playsInline
            controls={false}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />

          {/* Official Portal + Custom Stream Attachment for portal-only networks */}
          {isPortalOnly && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1114] via-[#0D5C63]/35 to-[#6B4C7B]/35 p-5 text-center z-10 gap-3.5">
              {activeChannel.logoUrl ? (
                <img
                  src={activeChannel.logoUrl}
                  alt={isAr ? activeChannel.nameAr : activeChannel.nameEn}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover border border-[#D4AF37]/50 bg-white"
                />
              ) : (
                <div
                  className="w-14 h-14 rounded-2xl border border-[#D4AF37]/50 flex items-center justify-center shadow-lg"
                  style={{ backgroundColor: activeChannel.accentHex || '#0D5C63' }}
                >
                  <Tv className="w-7 h-7 text-[#E6B94D]" />
                </div>
              )}

              <div className="max-w-lg space-y-1">
                <h3 className="font-serif-display text-lg sm:text-2xl font-bold text-white">
                  {isAr ? activeChannel.nameAr : activeChannel.nameEn}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {t.tv.portalNoticeDesc}
                </p>
              </div>

              {activeChannel.externalPortalUrl && (
                <a
                  href={activeChannel.externalPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-bold rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white border border-[#D4AF37]/40 transition-colors"
                >
                  <ExternalLink className="w-4 h-4 text-[#E6B94D]" />
                  <span>{t.tv.openOfficialPortal}</span>
                </a>
              )}

              <form
                onSubmit={handleAttachSubmit}
                className="w-full max-w-md flex items-center gap-2"
              >
                <div className="relative flex-1">
                  <Link2 className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                  <input
                    type="url"
                    dir="ltr"
                    value={customStreamDraft}
                    onChange={(e) => setCustomStreamDraft(e.target.value)}
                    placeholder={t.tv.attachStreamPlaceholder}
                    className="w-full ps-8 pe-3 py-2 text-xs font-mono rounded-lg border border-white/20 bg-black/50 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[36px] px-3.5 py-2 text-xs font-bold rounded-lg bg-[#C69214] hover:bg-[#B48312] text-white whitespace-nowrap"
                >
                  {t.tv.attachStreamBtn}
                </button>
              </form>
            </div>
          )}

          {!isPortalOnly && isLoadingStream && !streamError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-slate-100 gap-3 p-6 text-center z-10">
              <RefreshCw className="w-8 h-8 animate-spin text-[#E6B94D]" />
              <p className="text-sm font-medium">
                {isAr
                  ? `جاري الاتصال ببث ${activeChannel.nameAr}...`
                  : `Connecting to ${activeChannel.nameEn}...`}
              </p>
            </div>
          )}

          {!isPortalOnly && streamError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B1114]/95 text-slate-100 gap-4 p-6 text-center z-10">
              <Tv className="w-10 h-10 text-[#E6B94D]" />
              <div className="max-w-md space-y-1.5">
                <h3 className="text-base font-semibold">{t.tv.streamErrorTitle}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{streamError}</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-lg bg-[#0D5C63] hover:bg-[#09474D] text-white transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#E6B94D]" />
                  <span>{t.actions.retry}</span>
                </button>
                {activeChannel.externalPortalUrl && (
                  <a
                    href={activeChannel.externalPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-lg bg-[#6B4C7B] hover:bg-[#5B3A6E] text-white transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{t.tv.openOfficialPortal}</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Clean Control Strip BELOW the video picture (keeps video 100% unobstructed) */}
        <div className="bg-[#131B20] border-t border-[#213038] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {activeChannel.logoUrl ? (
              <img
                src={activeChannel.logoUrl}
                alt={isAr ? activeChannel.nameAr : activeChannel.nameEn}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-lg object-cover border border-[#D4AF37]/40 bg-white shrink-0"
              />
            ) : (
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0 border border-[#D4AF37]/40"
                style={{ backgroundColor: activeChannel.accentHex || '#0D5C63' }}
              >
                {(activeChannel.shortCode || activeChannel.nameEn).slice(0, 4)}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-white truncate">
                {isAr ? activeChannel.nameAr : activeChannel.nameEn}
              </p>
              <p className="text-[11px] text-slate-300 truncate">
                {activeCategoryLabel} ·{' '}
                {isAr ? activeChannel.countryAr : activeChannel.countryEn}
                {activeChannel.quality ? ` · ${activeChannel.quality}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {!isPortalOnly && (
              <>
                <button
                  type="button"
                  onClick={() => void handleTogglePlay()}
                  aria-label={isPlaying ? t.actions.pause : t.actions.play}
                  className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 text-xs font-bold rounded-lg bg-[#0D5C63] hover:bg-[#09474D] text-white transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="w-3.5 h-3.5 text-[#E6B94D]" />
                  ) : (
                    <Play className="w-3.5 h-3.5 text-[#E6B94D]" />
                  )}
                  <span className="hidden sm:inline">
                    {isPlaying ? t.actions.pause : t.actions.play}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? t.actions.unmute : t.actions.mute}
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg border border-white/15 bg-[#0B1114] text-slate-200 hover:text-white transition-colors"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setIsCoverFit((v) => !v)}
                  aria-label="Aspect Fit"
                  className={`min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg border transition-colors ${
                    isCoverFit
                      ? 'bg-[#6B4C7B] border-[#6B4C7B] text-white'
                      : 'border-white/15 bg-[#0B1114] text-slate-200 hover:text-white'
                  }`}
                >
                  <Monitor className="w-4 h-4" />
                </button>

                {qualityLevels.length > 0 && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowQualityMenu((v) => !v)}
                      aria-label="Quality"
                      className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg border border-white/15 bg-[#0B1114] text-slate-200 hover:text-white transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                    {showQualityMenu && (
                      <div className="absolute bottom-11 end-0 w-36 rounded-xl bg-[#131B20] border border-[#213038] p-1.5 shadow-xl text-xs space-y-1 z-30">
                        <button
                          type="button"
                          onClick={() => handleSelectQuality(-1)}
                          className={`w-full text-start px-2.5 py-1.5 rounded-lg ${
                            currentLevel === -1
                              ? 'bg-[#0D5C63] text-white font-semibold'
                              : 'text-slate-200 hover:bg-[#1C2830]'
                          }`}
                        >
                          {isAr ? 'تلقائي (Auto)' : 'Auto'}
                        </button>
                        {qualityLevels.map((lvl) => (
                          <button
                            key={lvl.index}
                            type="button"
                            onClick={() => handleSelectQuality(lvl.index)}
                            className={`w-full text-start px-2.5 py-1.5 rounded-lg font-mono-tabular ${
                              currentLevel === lvl.index
                                ? 'bg-[#0D5C63] text-white font-semibold'
                                : 'text-slate-200 hover:bg-[#1C2830]'
                            }`}
                          >
                            {lvl.height ? `${lvl.height}p` : `Level ${lvl.index + 1}`}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handlePictureInPicture}
                  aria-label="Picture in Picture"
                  className="hidden sm:flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-white/15 bg-[#0B1114] text-slate-200 hover:text-white transition-colors"
                >
                  <PictureInPicture2 className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label={t.actions.fullscreen}
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg border border-white/15 bg-[#0B1114] text-slate-200 hover:text-white transition-colors"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => onToggleFavorite(activeChannel.id)}
              aria-label={t.actions.favorite}
              className={`min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg border transition-colors ${
                favorites.includes(activeChannel.id)
                  ? 'bg-[#C69214] border-[#C69214] text-white'
                  : 'border-white/15 bg-[#0B1114] text-slate-200 hover:text-white'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${favorites.includes(activeChannel.id) ? 'fill-current' : ''}`}
              />
            </button>

            <button
              type="button"
              onClick={() => handleCopyUrl(activeChannel)}
              aria-label={t.actions.copyUrl}
              className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg border border-white/15 bg-[#0B1114] text-slate-200 hover:text-white transition-colors"
            >
              {copiedId === activeChannel.id ? (
                <Check className="w-4 h-4 text-teal-300" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Rectangular "Show More" Bar ABOVE the Channel Logos (عرض المزيد مستطيل أعلى القنوات) */}
      <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center justify-between gap-3 flex-1">
            <div>
              <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0D5C63] dark:text-[#E6B94D]">
                {t.tv.sectionTitle}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t.tv.sectionSubtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.tv.searchPlaceholder}
                className="w-full min-h-[38px] ps-9 pe-3 py-1.5 text-xs rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D5C63]"
              />
            </div>

            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-[#6B4C7B] hover:bg-[#5B3A6E] text-white transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-[#E6B94D]" />
              <span>{t.actions.addChannel}</span>
            </button>
          </div>
        </div>

        {/* Full-Width Rectangular Show-More Bar directly above channel logos */}
        {hasMoreChannels && (
          <button
            type="button"
            onClick={() => setShowAllChannels((prev) => !prev)}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0D5C63] via-[#134E5E] to-[#6B4C7B] hover:opacity-95 text-white flex items-center justify-between gap-3 border border-[#D4AF37]/45 transition-opacity"
          >
            <span className="text-xs sm:text-sm font-bold flex items-center gap-2">
              <Tv className="w-4 h-4 text-[#E6B94D]" />
              <span>
                {showAllChannels ? t.tv.showLessChannels : t.tv.showMoreChannels}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono-tabular text-[#E6B94D]">
              <span>
                {showAllChannels
                  ? `${filteredChannels.length}`
                  : `${INITIAL_VISIBLE_CHANNELS} / ${filteredChannels.length}`}
              </span>
              {showAllChannels ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </span>
          </button>
        )}

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setSelectedCategory(cat.key)}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.key
                  ? 'bg-[#0D5C63] text-white'
                  : 'bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300 hover:border-[#0D5C63]'
              }`}
            >
              {cat.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setFavoritesOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
              favoritesOnly
                ? 'bg-[#C69214] text-white'
                : 'bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300 hover:border-[#C69214]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-current' : ''}`} />
            <span>{t.actions.favoritesOnly}</span>
          </button>
        </div>

        {/* 3. Channel Logo Cards Grid Directly Under the Display */}
        {visibleChannels.length === 0 ? (
          <div className="py-8 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t.tv.emptyTitle}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.tv.emptyDesc}</p>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-xl bg-[#0D5C63] text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.actions.addChannel}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {visibleChannels.map((channel) => {
              const isActive = channel.id === activeChannel.id;
              const isFav = favorites.includes(channel.id);
              const accent = channel.accentHex || '#0D5C63';

              return (
                <button
                  key={channel.id}
                  type="button"
                  onClick={() => handleChannelCardClick(channel)}
                  className={`group rounded-2xl overflow-hidden border text-start transition-transform duration-150 flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                    isActive
                      ? 'border-[#C69214] bg-[#0D5C63] text-white shadow-md scale-[1.01]'
                      : 'border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-slate-100 hover:border-[#0D5C63] dark:hover:border-[#D4AF37]'
                  }`}
                >
                  {/* Channel Logo / Image Box */}
                  <div
                    className="h-24 w-full flex items-center justify-center p-2.5 relative overflow-hidden"
                    style={{
                      backgroundColor:
                        channel.logoUrl && !brokenLogoIds[channel.id]
                          ? '#FFFFFF'
                          : isActive
                          ? '#09474D'
                          : accent,
                    }}
                  >
                    {channel.logoUrl && !brokenLogoIds[channel.id] ? (
                      <img
                        src={channel.logoUrl}
                        alt={isAr ? channel.nameAr : channel.nameEn}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenLogoIds((prev) => ({ ...prev, [channel.id]: true }))
                        }
                        className="max-h-20 w-auto max-w-[90%] object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-0.5">
                        <span className="font-serif-display text-lg sm:text-xl font-bold text-white tracking-tight text-center leading-tight">
                          {channel.shortCode ||
                            (isAr ? channel.nameAr : channel.nameEn).slice(0, 8)}
                        </span>
                      </div>
                    )}
                    {isFav && (
                      <Heart className="w-3.5 h-3.5 text-[#C69214] fill-current absolute top-2 end-2" />
                    )}
                  </div>

                  {/* Channel Name Under Logo */}
                  <div className="p-2.5 flex-1 flex flex-col justify-between gap-1">
                    <h3 className="text-xs font-bold leading-snug line-clamp-2">
                      {isAr ? channel.nameAr : channel.nameEn}
                    </h3>
                    <p
                      className={`text-[11px] truncate ${
                        isActive ? 'text-[#E6B94D]' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {isActive ? t.tv.nowPlaying : isAr ? channel.countryAr : channel.countryEn}
                      {channel.quality ? ` · ${channel.quality}` : ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
