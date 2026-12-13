import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Heart,
  Pause,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Volume2,
} from 'lucide-react';
import { AppSettings, RadioCategory, RadioStation } from '../types';
import { UI_COPY } from '../i18n/translations';

interface RadioSectionProps {
  stations: RadioStation[];
  activeStation: RadioStation | null;
  isRadioPlaying: boolean;
  isRadioLoading: boolean;
  radioError: string | null;
  bibleRadioChapterInfo: string | null;
  onPlayStation: (station: RadioStation) => void;
  onTogglePlay: () => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenAddModal: () => void;
  settings: AppSettings;
}

const RADIO_ART_SRC = '/src/assets/images/radio_studio_waves_1797080002862.jpg';

export const RadioSection: React.FC<RadioSectionProps> = ({
  stations,
  activeStation,
  isRadioPlaying,
  isRadioLoading,
  radioError,
  bibleRadioChapterInfo,
  onPlayStation,
  onTogglePlay,
  favorites,
  onToggleFavorite,
  onOpenAddModal,
  settings,
}) => {
  const t = UI_COPY[settings.language];
  const isAr = settings.language === 'ar';

  const [selectedCategory, setSelectedCategory] = useState<RadioCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const currentStation = activeStation || stations[0] || null;

  const categories: { key: RadioCategory; label: string }[] = [
    { key: 'all', label: t.actions.allItems },
    { key: 'orthodox', label: isAr ? 'قبطية وصلوات' : 'Orthodox' },
    { key: 'worship', label: isAr ? 'ترانيم وتسابيح' : 'Worship' },
    { key: 'general', label: isAr ? 'عظات وكتاب' : 'Bible & Teaching' },
    { key: 'custom', label: isAr ? 'مضافة' : 'Custom' },
  ];

  const filteredStations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stations.filter((st) => {
      if (selectedCategory !== 'all' && st.category !== selectedCategory) return false;
      if (favoritesOnly && !favorites.includes(st.id)) return false;
      if (!q) return true;
      return (
        st.nameAr.toLowerCase().includes(q) ||
        st.nameEn.toLowerCase().includes(q) ||
        st.descriptionAr.toLowerCase().includes(q) ||
        st.descriptionEn.toLowerCase().includes(q)
      );
    });
  }, [stations, selectedCategory, favoritesOnly, favorites, searchQuery]);

  const handleCopyUrl = (station: RadioStation) => {
    void navigator.clipboard.writeText(station.streamUrl);
    setCopiedId(station.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section className="space-y-6">
      {/* Main Broadcast Radio Stage */}
      <div className="rounded-2xl overflow-hidden border border-[#D8E2E4] dark:border-[#213038] bg-[#0B1114] text-white shadow-sm">
        <div className="relative w-full min-h-[300px] sm:min-h-[340px] bg-gradient-to-br from-[#0B1114] via-[#0D5C63]/55 to-[#6B4C7B]/55 overflow-hidden flex flex-col justify-between">
          {!imgFailed && (
            <img
              src={RADIO_ART_SRC}
              alt={t.radio.sectionTitle}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-25"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1114] via-[#0B1114]/60 to-[#0B1114]/45" />

          {currentStation && (
            <div className="relative z-10 px-5 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Radio className="w-4 h-4 text-[#E6B94D]" />
                <span>{t.radio.sectionTitle}</span>
                <span aria-hidden="true">·</span>
                <span>{t.radio.categories[currentStation.category]}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(currentStation.id)}
                  className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                    favorites.includes(currentStation.id)
                      ? 'bg-[#C69214] border-[#C69214] text-white'
                      : 'bg-black/45 border-white/20 text-white hover:bg-white/15'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      favorites.includes(currentStation.id) ? 'fill-current' : ''
                    }`}
                  />
                  <span className="hidden sm:inline">
                    {favorites.includes(currentStation.id)
                      ? t.actions.favorited
                      : t.actions.favorite}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyUrl(currentStation)}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg border border-white/20 bg-black/45 text-white hover:bg-white/15 transition-colors"
                >
                  {copiedId === currentStation.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-teal-300" />
                      <span className="hidden sm:inline">{t.actions.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t.actions.copyUrl}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {currentStation && (
            <div className="relative z-10 px-6 py-5 flex flex-col items-center text-center gap-4 max-w-2xl mx-auto">
              <div
                className="w-20 h-20 rounded-2xl border border-[#D4AF37]/50 flex items-center justify-center shadow-lg overflow-hidden"
                style={{
                  backgroundColor: currentStation.logoUrl
                    ? '#FFFFFF'
                    : currentStation.accentHex || '#6B4C7B',
                }}
              >
                {currentStation.logoUrl ? (
                  <img
                    src={currentStation.logoUrl}
                    alt={isAr ? currentStation.nameAr : currentStation.nameEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-serif-display text-xl font-bold text-white">
                    {currentStation.shortCode ||
                      (isAr ? currentStation.nameAr : currentStation.nameEn).slice(0, 8)}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#E6B94D]">
                  {activeStation?.id === currentStation.id && isRadioPlaying
                    ? t.radio.liveBadge
                    : t.radio.selectStation}{' '}
                  · {isAr ? currentStation.countryAr : currentStation.countryEn}
                  {currentStation.frequency ? ` · ${currentStation.frequency}` : ''}
                  {currentStation.bitrate ? ` · ${currentStation.bitrate}` : ''}
                </p>
                <h2 className="font-serif-display text-2xl sm:text-4xl font-bold text-white">
                  {isAr ? currentStation.nameAr : currentStation.nameEn}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
                  {currentStation.id === 'radio-bible' && bibleRadioChapterInfo
                    ? bibleRadioChapterInfo
                    : isAr
                    ? currentStation.descriptionAr
                    : currentStation.descriptionEn}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    activeStation?.id === currentStation.id
                      ? onTogglePlay()
                      : onPlayStation(currentStation)
                  }
                  className="inline-flex items-center gap-2.5 min-h-[44px] px-6 py-2.5 text-sm font-bold rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white border border-[#D4AF37]/40 transition-colors shadow-md"
                >
                  {isRadioLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-[#E6B94D]" />
                      <span>{isAr ? 'جاري الاتصال...' : 'Connecting...'}</span>
                    </>
                  ) : activeStation?.id === currentStation.id && isRadioPlaying ? (
                    <>
                      <Pause className="w-4 h-4 text-[#E6B94D]" />
                      <span>{t.actions.pause}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 text-[#E6B94D]" />
                      <span>{t.actions.play}</span>
                    </>
                  )}
                </button>

                {currentStation.externalPortalUrl && (
                  <a
                    href={currentStation.externalPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#6B4C7B] hover:bg-[#5B3A6E] text-white transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{isAr ? 'البث الرسمي للإذاعة' : 'Official Portal'}</span>
                  </a>
                )}
              </div>

              {radioError && (
                <p className="text-xs text-red-200 bg-red-950/70 border border-red-800 px-3 py-1.5 rounded-lg">
                  {radioError}
                </p>
              )}
            </div>
          )}

          <div className="relative z-10 px-5 py-2.5 border-t border-white/10 bg-black/45 flex items-center justify-between text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[#E6B94D]" />
              <span>
                {stations.length}{' '}
                {isAr ? 'إذاعة مسيحية وقبطية متاحة' : 'Christian & Coptic Stations'}
              </span>
            </div>
            <span className="font-mono-tabular text-[#E6B94D]">
              {currentStation?.bitrate || 'STREAM'}
            </span>
          </div>
        </div>
      </div>

      {/* Radio Card Grid Section */}
      <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#6B4C7B]/30">
          <div>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#6B4C7B] dark:text-purple-300">
              {t.radio.sectionTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t.radio.sectionSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.radio.searchPlaceholder}
                className="w-full min-h-[40px] ps-9 pe-3 py-2 text-xs rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6B4C7B]"
              />
            </div>

            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-[#E6B94D]" />
              <span>{t.actions.addChannel}</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setSelectedCategory(cat.key)}
              className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.key
                  ? 'bg-[#6B4C7B] text-white'
                  : 'bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300 hover:border-[#6B4C7B]'
              }`}
            >
              {cat.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setFavoritesOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
              favoritesOnly
                ? 'bg-[#C69214] text-white'
                : 'bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300 hover:border-[#C69214]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-current' : ''}`} />
            <span>{t.actions.favoritesOnly}</span>
          </button>
        </div>

        {/* Responsive Radio Stations Card Grid */}
        {filteredStations.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t.radio.emptyTitle}
            </p>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-xl bg-[#6B4C7B] text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.actions.addChannel}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStations.map((station) => {
              const isCurrent = activeStation?.id === station.id;
              const isPlayingCurrent = isCurrent && isRadioPlaying;
              const isFav = favorites.includes(station.id);

              return (
                <div
                  key={station.id}
                  className={`rounded-2xl border p-4 flex items-center justify-between gap-3 transition-colors ${
                    isCurrent
                      ? 'border-[#C69214] bg-[#6B4C7B] text-white'
                      : 'border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-slate-100 hover:border-[#6B4C7B]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      isCurrent ? onTogglePlay() : onPlayStation(station)
                    }
                    className="flex items-center gap-3.5 min-w-0 flex-1 text-start min-h-[44px]"
                  >
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 border border-white/15 overflow-hidden"
                      style={{
                        backgroundColor: station.logoUrl
                          ? '#FFFFFF'
                          : isCurrent
                          ? '#0D5C63'
                          : station.accentHex || '#6B4C7B',
                      }}
                    >
                      {station.logoUrl ? (
                        <img
                          src={station.logoUrl}
                          alt={isAr ? station.nameAr : station.nameEn}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-serif-display text-sm font-bold text-white text-center px-1">
                          {station.shortCode ||
                            (isAr ? station.nameAr : station.nameEn).slice(0, 6)}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 space-y-0.5">
                      <h3 className="text-sm font-bold truncate">
                        {isAr ? station.nameAr : station.nameEn}
                      </h3>
                      <p
                        className={`text-xs truncate ${
                          isCurrent ? 'text-[#E6B94D]' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {isPlayingCurrent
                          ? t.radio.liveBadge
                          : isAr
                          ? station.countryAr
                          : station.countryEn}
                        {station.frequency ? ` · ${station.frequency}` : ''}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(station.id)}
                      aria-label={t.actions.favorite}
                      className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl transition-colors ${
                        isFav
                          ? 'text-[#E6B94D]'
                          : isCurrent
                          ? 'text-white/70 hover:text-white'
                          : 'text-slate-400 hover:text-[#C69214]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        isCurrent ? onTogglePlay() : onPlayStation(station)
                      }
                      aria-label={isPlayingCurrent ? t.actions.pause : t.actions.play}
                      className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors ${
                        isCurrent
                          ? 'bg-[#C69214] hover:bg-[#B48312] text-white'
                          : 'bg-[#0D5C63] hover:bg-[#09474D] text-white'
                      }`}
                    >
                      {isPlayingCurrent ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
