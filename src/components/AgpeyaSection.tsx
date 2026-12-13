import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Copy,
  Heart,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import { AgpeyaHour, AppSettings } from '../types';
import {
  AGPEYA_COMMON_CLOSING,
  AGPEYA_COMMON_OPENING,
  AGPEYA_HOURS,
  getCurrentRecommendedAgpeyaHourId,
} from '../data/agpeya';
import { UI_COPY } from '../i18n/translations';

interface AgpeyaSectionProps {
  settings: AppSettings;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onChangeFontSize?: (size: AppSettings['bibleFontSize']) => void;
  sleepSignal?: number;
}

type PrayerFocus = 'all' | 'opening' | 'psalms' | 'gospel' | 'litanies';

export const AgpeyaSection: React.FC<AgpeyaSectionProps> = ({
  settings,
  favorites,
  onToggleFavorite,
  onChangeFontSize,
  sleepSignal = 0,
}) => {
  const isAr = settings.language === 'ar';
  const t = UI_COPY[settings.language];
  const recommendedId = useMemo(() => getCurrentRecommendedAgpeyaHourId(), []);

  const [selectedHourId, setSelectedHourId] = useState<AgpeyaHour['id']>(recommendedId);
  const [focusSection, setFocusSection] = useState<PrayerFocus>('all');
  const [kyrieCount, setKyrieCount] = useState<number>(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeHour = useMemo(
    () => AGPEYA_HOURS.find((h) => h.id === selectedHourId) || AGPEYA_HOURS[0],
    [selectedHourId]
  );

  useEffect(() => {
    setKyrieCount(0);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [selectedHourId]);

  useEffect(() => {
    if (sleepSignal > 0 && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [sleepSignal]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const fontSizeClass =
    settings.bibleFontSize === 'sm'
      ? 'text-base leading-relaxed'
      : settings.bibleFontSize === 'lg'
      ? 'text-xl leading-loose'
      : settings.bibleFontSize === 'xl'
      ? 'text-2xl leading-loose'
      : 'text-lg leading-loose';

  const buildFullTextForHour = () => {
    const opening = (isAr ? activeHour.openingAr : activeHour.openingEn).join('\n');
    const psalms = activeHour.psalms
      .map(
        (p) =>
          `${isAr ? p.titleAr : p.titleEn}\n${(isAr ? p.versesAr : p.versesEn).join('\n')}`
      )
      .join('\n\n');
    const gospel = `${isAr ? activeHour.gospelRefAr : activeHour.gospelRefEn}\n${(isAr
      ? activeHour.gospelAr
      : activeHour.gospelEn
    ).join('\n')}`;
    const litanies = (isAr ? activeHour.litaniesAr : activeHour.litaniesEn).join('\n');
    const absolution = (isAr ? activeHour.absolutionAr : activeHour.absolutionEn).join('\n');

    return `${isAr ? activeHour.titleAr : activeHour.titleEn}\n\n${opening}\n\n${psalms}\n\n${gospel}\n\n${litanies}\n\n${absolution}`;
  };

  const handleToggleSpeak = () => {
    if (!('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(buildFullTextForHour().slice(0, 4500));
    utterance.lang = isAr ? 'ar-EG' : 'en-US';
    utterance.rate = 0.92;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopyHour = async () => {
    try {
      await navigator.clipboard.writeText(buildFullTextForHour());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const favKey = `agpeya-${activeHour.id}`;
  const isFav = favorites.includes(favKey);

  const focusTabs: Array<{ id: PrayerFocus; labelAr: string; labelEn: string }> = [
    { id: 'all', labelAr: 'الصلوات كاملة', labelEn: 'Full Hour' },
    { id: 'opening', labelAr: 'المقدمة', labelEn: 'Opening' },
    { id: 'psalms', labelAr: 'المزامير', labelEn: 'Psalms' },
    { id: 'gospel', labelAr: 'الإنجيل', labelEn: 'Gospel' },
    { id: 'litanies', labelAr: 'القطع والتحليل', labelEn: 'Litanies & Absolution' },
  ];

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-[#6B4C7B] dark:text-[#E6B94D]">
            {t.agpeya.kicker}
          </p>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0D5C63] dark:text-[#E6B94D]">
            {t.agpeya.sectionTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {t.agpeya.sectionSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onChangeFontSize && (
            <div className="flex items-center gap-1 p-1 bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] rounded-xl">
              {(['sm', 'md', 'lg', 'xl'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onChangeFontSize(sz)}
                  className={`min-h-[34px] px-2.5 text-xs font-bold rounded-lg transition-colors ${
                    settings.bibleFontSize === sz
                      ? 'bg-[#0D5C63] text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : sz === 'lg' ? 'A+' : 'A++'}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleSpeak}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-bold rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white transition-colors"
          >
            {isSpeaking ? (
              <>
                <Square className="w-3.5 h-3.5 text-[#E6B94D]" />
                <span>{t.actions.stopAudio}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#E6B94D]" />
                <span>{t.agpeya.listenBtn}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleCopyHour()}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 text-xs font-bold rounded-xl border border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-200 hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C] transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#0D5C63]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? t.actions.copied : t.actions.copyUrl}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(favKey)}
            aria-label={t.actions.favorite}
            className={`min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border transition-colors ${
              isFav
                ? 'bg-[#C69214] border-[#C69214] text-white'
                : 'border-[#D8E2E4] dark:border-[#213038] text-slate-600 dark:text-slate-300'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Canonical Hours Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {AGPEYA_HOURS.map((hour) => {
          const isSelected = hour.id === activeHour.id;
          const isNow = hour.id === recommendedId;
          return (
            <button
              key={hour.id}
              type="button"
              onClick={() => setSelectedHourId(hour.id)}
              className={`rounded-2xl border p-3.5 text-start flex flex-col justify-between gap-1.5 min-h-[82px] transition-colors ${
                isSelected
                  ? 'bg-[#0D5C63] border-[#C69214] text-white shadow-sm'
                  : 'bg-white dark:bg-[#131B20] border-[#D8E2E4] dark:border-[#213038] text-[#1A2326] dark:text-slate-100 hover:border-[#0D5C63]'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-[11px]">
                <Clock
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isSelected ? 'text-[#E6B94D]' : 'text-[#6B4C7B] dark:text-[#E6B94D]'
                  }`}
                />
                {isNow && (
                  <span
                    className={`font-bold ${
                      isSelected ? 'text-[#E6B94D]' : 'text-[#0D5C63] dark:text-teal-300'
                    }`}
                  >
                    {t.agpeya.currentHourTag}
                  </span>
                )}
              </div>
              <div>
                <p className="text-sm font-bold leading-snug">
                  {isAr ? hour.titleAr : hour.titleEn}
                </p>
                <p
                  className={`text-[11px] truncate ${
                    isSelected ? 'text-teal-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {isAr ? hour.timeAr : hour.timeEn}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Hour Sub-Navigation */}
      <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-serif-display text-xl sm:text-2xl font-bold text-[#1A2326] dark:text-white">
            {isAr ? activeHour.titleAr : activeHour.titleEn}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {isAr ? activeHour.themeAr : activeHour.themeEn}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] rounded-xl overflow-x-auto max-w-full">
          {focusTabs.map((ft) => (
            <button
              key={ft.id}
              type="button"
              onClick={() => setFocusSection(ft.id)}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                focusSection === ft.id
                  ? 'bg-[#6B4C7B] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-[#1B262C]'
              }`}
            >
              {isAr ? ft.labelAr : ft.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Prayer Content Blocks */}
      <div className="space-y-5">
        {(focusSection === 'all' || focusSection === 'opening') && (
          <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-6 space-y-5">
            <h4 className="font-serif-display text-xl font-bold text-[#0D5C63] dark:text-[#E6B94D] pb-3 border-b border-[#D8E2E4] dark:border-[#213038]">
              {isAr ? 'مقدمة كل ساعة — أبانا الذي وصلاة الشكر' : 'Opening Prayers — Our Father & Thanksgiving'}
            </h4>

            <div className={`space-y-3 font-serif-display ${fontSizeClass}`}>
              {(isAr
                ? AGPEYA_COMMON_OPENING.lordsPrayerAr
                : AGPEYA_COMMON_OPENING.lordsPrayerEn
              ).map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>

            <div className="pt-4 border-t border-[#D8E2E4] dark:border-[#213038] space-y-3">
              <h5 className="text-sm font-bold text-[#6B4C7B] dark:text-purple-300">
                {isAr ? 'صلاة الساعة المختارة' : 'Hour Opening Prayer'}
              </h5>
              <div className={`space-y-3 font-serif-display ${fontSizeClass}`}>
                {(isAr ? activeHour.openingAr : activeHour.openingEn).map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            </div>
          </div>
        )}

        {(focusSection === 'all' || focusSection === 'psalms') && (
          <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-6 space-y-6">
            <h4 className="font-serif-display text-xl font-bold text-[#0D5C63] dark:text-[#E6B94D] pb-3 border-b border-[#D8E2E4] dark:border-[#213038]">
              {isAr ? 'مزامير الساعة' : 'Psalms of the Hour'}
            </h4>

            <div className="space-y-6 divide-y divide-[#D8E2E4] dark:divide-[#213038]">
              {activeHour.psalms.map((psalm, idx) => (
                <div key={psalm.number} className={idx > 0 ? 'pt-6 space-y-3' : 'space-y-3'}>
                  <h5 className="text-base font-bold text-[#9E720A] dark:text-[#E6B94D]">
                    {isAr ? psalm.titleAr : psalm.titleEn}
                  </h5>
                  <div className={`space-y-2.5 font-serif-display ${fontSizeClass}`}>
                    {(isAr ? psalm.versesAr : psalm.versesEn).map((v, i) => (
                      <p key={i}>{v}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(focusSection === 'all' || focusSection === 'gospel') && (
          <div className="bg-white dark:bg-[#131B20] border border-[#D4AF37]/50 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#D4AF37]/30">
              <BookOpen className="w-5 h-5 text-[#C69214] dark:text-[#E6B94D]" />
              <h4 className="font-serif-display text-xl font-bold text-[#0D5C63] dark:text-[#E6B94D]">
                {isAr ? 'الإنجيل المقدس' : 'Holy Gospel'} ·{' '}
                {isAr ? activeHour.gospelRefAr : activeHour.gospelRefEn}
              </h4>
            </div>
            <div className={`space-y-3 font-serif-display ${fontSizeClass}`}>
              {(isAr ? activeHour.gospelAr : activeHour.gospelEn).map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>
        )}

        {(focusSection === 'all' || focusSection === 'litanies') && (
          <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-6 space-y-6">
            <div className="space-y-3">
              <h4 className="font-serif-display text-xl font-bold text-[#6B4C7B] dark:text-purple-300 pb-3 border-b border-[#D8E2E4] dark:border-[#213038]">
                {isAr ? 'القطع الروحية' : 'Hour Litanies'}
              </h4>
              <div className={`space-y-3 font-serif-display ${fontSizeClass}`}>
                {(isAr ? activeHour.litaniesAr : activeHour.litaniesEn).map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            </div>

            {/* Interactive 41 Kyrie Eleison Counter */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D4AF37]/50 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h5 className="text-sm font-bold text-[#9E720A] dark:text-[#E6B94D]">
                    {isAr
                      ? AGPEYA_COMMON_CLOSING.kyrieTitleAr
                      : AGPEYA_COMMON_CLOSING.kyrieTitleEn}
                  </h5>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {isAr
                      ? 'اضغط للعد التلقائي لـ ٤١ كيرياليسون (يا رب ارحم)'
                      : 'Tap to count 41 Kyrie Eleison (Lord have mercy)'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setKyrieCount((c) => (c < 41 ? c + 1 : 41))}
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white text-sm font-bold tabular-nums transition-colors"
                  >
                    {isAr ? `يا رب ارحم (${kyrieCount} / ٤١)` : `Kyrie Eleison (${kyrieCount} / 41)`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setKyrieCount(0)}
                    aria-label={isAr ? 'إعادة العد' : 'Reset'}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#D8E2E4] dark:border-[#213038] text-slate-600 dark:text-slate-300"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm font-serif-display leading-relaxed text-slate-700 dark:text-slate-200">
                {isAr
                  ? AGPEYA_COMMON_CLOSING.trisagionAr
                  : AGPEYA_COMMON_CLOSING.trisagionEn}
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-[#D8E2E4] dark:border-[#213038]">
              <h4 className="font-serif-display text-xl font-bold text-[#0D5C63] dark:text-[#E6B94D]">
                {isAr ? 'التحليل وختام الصلاة' : 'Absolution & Closing Prayer'}
              </h4>
              <div className={`space-y-3 font-serif-display ${fontSizeClass}`}>
                {(isAr ? activeHour.absolutionAr : activeHour.absolutionEn).map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
                <p>
                  {isAr
                    ? AGPEYA_COMMON_CLOSING.conclusionAr
                    : AGPEYA_COMMON_CLOSING.conclusionEn}
                </p>
              </div>
              <p className={`font-serif-display font-bold text-[#9E720A] dark:text-[#E6B94D] ${fontSizeClass}`}>
                {isAr
                  ? AGPEYA_COMMON_OPENING.lordsPrayerAr[3]
                  : AGPEYA_COMMON_OPENING.lordsPrayerEn[3]}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
