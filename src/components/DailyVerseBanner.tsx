import React, { useEffect, useMemo, useState } from 'react';
import { BookMarked, ScrollText, Settings } from 'lucide-react';
import { AppSettings, SynaxariumDayResponse } from '../types';
import {
  formatIsoDateLocal,
  getCopticDate,
  getOfflineSynaxariumStories,
} from '../data/synaxarium';
import { AGPEYA_HOURS, getCurrentRecommendedAgpeyaHourId } from '../data/agpeya';
import { getBrandLogoSrc } from '../constants/branding';
import { UI_COPY } from '../i18n/translations';

interface DailyVerseBannerProps {
  settings: AppSettings;
  onOpenAgpeya: () => void;
  onOpenSynaxarium: () => void;
  onOpenSettings: () => void;
}

export const DailyVerseBanner: React.FC<DailyVerseBannerProps> = ({
  settings,
  onOpenAgpeya,
  onOpenSynaxarium,
  onOpenSettings,
}) => {
  const t = UI_COPY[settings.language];
  const isAr = settings.language === 'ar';

  const [emblemError, setEmblemError] = useState(false);
  const [synaxariumSummary, setSynaxariumSummary] = useState<{
    titleAr: string;
    titleEn: string;
  } | null>(null);

  const todayCoptic = useMemo(() => getCopticDate(new Date()), []);
  const currentHour = useMemo(() => {
    const id = getCurrentRecommendedAgpeyaHourId();
    return AGPEYA_HOURS.find((h) => h.id === id) || AGPEYA_HOURS[0];
  }, []);

  const logoSrc = getBrandLogoSrc(settings);

  useEffect(() => {
    let cancelled = false;
    const todayIso = formatIsoDateLocal(new Date());
    const cacheKey = `sheri_tv_synaxarium_${todayIso}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as SynaxariumDayResponse;
        const firstAr = parsed.storiesAr?.[0]?.title;
        const firstEn = parsed.storiesEn?.[0]?.title;
        if (firstAr || firstEn) {
          setSynaxariumSummary({
            titleAr: firstAr || todayCoptic.formattedAr,
            titleEn: firstEn || todayCoptic.formattedEn,
          });
          return;
        }
      }
    } catch {
      // ignore
    }

    fetch(`/api/synaxarium?date=${encodeURIComponent(todayIso)}`)
      .then((res) => (res.ok ? (res.json() as Promise<SynaxariumDayResponse>) : null))
      .then((live) => {
        if (cancelled || !live) return;
        const firstAr = live.storiesAr?.[0]?.title;
        const firstEn = live.storiesEn?.[0]?.title;
        if (firstAr || firstEn) {
          setSynaxariumSummary({
            titleAr: firstAr || todayCoptic.formattedAr,
            titleEn: firstEn || todayCoptic.formattedEn,
          });
          try {
            localStorage.setItem(cacheKey, JSON.stringify(live));
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {
        // Fallback handled below
      });

    return () => {
      cancelled = true;
    };
  }, [todayCoptic]);

  const fallbackStoryAr = getOfflineSynaxariumStories(todayCoptic, 'ar')[0]?.title;
  const fallbackStoryEn = getOfflineSynaxariumStories(todayCoptic, 'en')[0]?.title;
  const synTitle = isAr
    ? synaxariumSummary?.titleAr || fallbackStoryAr
    : synaxariumSummary?.titleEn || fallbackStoryEn;

  return (
    <section className="rounded-2xl bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] divide-y divide-[#D8E2E4] dark:divide-[#213038]">
      {/* Row 1: Holy Agpeya (الأجبية المقدسة) */}
      <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          {!emblemError && (
            <img
              src={logoSrc}
              alt={t.brandEn}
              referrerPolicy="no-referrer"
              onError={() => setEmblemError(true)}
              className="w-12 h-12 rounded-xl object-cover border border-[#D4AF37]/40 shrink-0"
            />
          )}
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-[#9E720A] dark:text-[#E6B94D]">
                {t.agpeya.dailyLabel}
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="font-semibold text-[#0D5C63] dark:text-teal-300">
                {isAr ? currentHour.timeAr : currentHour.timeEn}
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="text-[#6B4C7B] dark:text-purple-300 font-medium">
                {t.hero.presenterLabel}: {t.hero.presenterName}
              </span>
            </div>
            <p className="font-serif-display text-lg sm:text-xl font-bold text-[#1A2326] dark:text-slate-50 leading-snug">
              {isAr ? currentHour.titleAr : currentHour.titleEn} —{' '}
              <span className="text-sm font-normal text-slate-600 dark:text-slate-300">
                {isAr ? currentHour.themeAr : currentHour.themeEn}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAgpeya}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-bold rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white transition-colors whitespace-nowrap"
          >
            <BookMarked className="w-4 h-4 text-[#E6B94D]" />
            <span>{t.agpeya.openAgpeya}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-bold rounded-xl border border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-200 hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C] transition-colors whitespace-nowrap"
          >
            <Settings className="w-4 h-4 text-[#0D5C63] dark:text-[#E6B94D]" />
            <span>{t.nav.settings}</span>
          </button>
        </div>
      </div>

      {/* Row 2: Daily Synaxarium Summary Strip */}
      <div className="px-4 sm:px-5 py-3.5 bg-[#FAF8F5]/70 dark:bg-[#0B1114]/60 rounded-b-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#6B4C7B]/15 text-[#6B4C7B] dark:text-[#E6B94D] flex items-center justify-center shrink-0">
            <ScrollText className="w-4 h-4" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-[#6B4C7B] dark:text-[#E6B94D]">
                {t.synaxarium.dailyLabel}
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="font-semibold text-[#0D5C63] dark:text-teal-300">
                {isAr ? todayCoptic.formattedAr : todayCoptic.formattedEn}
              </span>
            </div>
            <p className="text-sm font-bold text-[#1A2326] dark:text-slate-100 truncate">
              {synTitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSynaxarium}
          className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-4 py-1.5 text-xs font-bold rounded-lg bg-[#6B4C7B] hover:bg-[#5B3A6E] text-white transition-colors whitespace-nowrap shrink-0"
        >
          <ScrollText className="w-3.5 h-3.5 text-[#E6B94D]" />
          <span>{t.synaxarium.openSynaxarium}</span>
        </button>
      </div>
    </section>
  );
};
