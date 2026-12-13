import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  RefreshCw,
  ScrollText,
  Square,
  Volume2,
} from 'lucide-react';
import { AppSettings, SynaxariumDayResponse, SynaxariumStory } from '../types';
import {
  COPTIC_MONTHS,
  copticToGregorianDate,
  formatIsoDateLocal,
  getCopticDate,
  getOfflineSynaxariumStories,
} from '../data/synaxarium';
import { UI_COPY } from '../i18n/translations';

interface SynaxariumSectionProps {
  settings: AppSettings;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  sleepSignal?: number;
}

export const SynaxariumSection: React.FC<SynaxariumSectionProps> = ({
  settings,
  favorites,
  onToggleFavorite,
  sleepSignal = 0,
}) => {
  const t = UI_COPY[settings.language];
  const isAr = settings.language === 'ar';

  const [selectedIsoDate, setSelectedIsoDate] = useState<string>(() =>
    formatIsoDateLocal(new Date())
  );
  const [data, setData] = useState<SynaxariumDayResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [speakingStoryId, setSpeakingStoryId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedDateObj = useMemo(() => {
    const [y, m, d] = selectedIsoDate.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }, [selectedIsoDate]);

  const copticInfo = useMemo(() => getCopticDate(selectedDateObj), [selectedDateObj]);

  useEffect(() => {
    if (sleepSignal > 0 && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingStoryId(null);
    }
  }, [sleepSignal]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingStoryId(null);
    }

    const cacheKey = `sheri_tv_synaxarium_${selectedIsoDate}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as SynaxariumDayResponse;
        setData(parsed);
        setLoading(false);
        return;
      }
    } catch {
      // ignore cache errors
    }

    fetch(`/api/synaxarium?date=${encodeURIComponent(selectedIsoDate)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Synaxarium unavailable');
        return res.json() as Promise<SynaxariumDayResponse>;
      })
      .then((live) => {
        if (cancelled) return;
        if (live.storiesAr?.length || live.storiesEn?.length) {
          setData(live);
          try {
            localStorage.setItem(cacheKey, JSON.stringify(live));
          } catch {
            // ignore storage quota
          }
        } else {
          throw new Error('Empty Synaxarium');
        }
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        const fallback: SynaxariumDayResponse = {
          gregorianDate: selectedIsoDate,
          copticDate: copticInfo.formattedAr,
          introductionAr: `اليوم ${copticInfo.formattedAr} — تذكار قديسي الكنيسة والشهداء الأطهار.`,
          introductionEn: `Day ${copticInfo.formattedEn} — Commemoration of the Saints and Martyrs.`,
          storiesAr: getOfflineSynaxariumStories(copticInfo, 'ar'),
          storiesEn: getOfflineSynaxariumStories(copticInfo, 'en'),
          readingsAr: [],
          readingsEn: [],
          source: 'fallback',
        };
        setData(fallback);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedIsoDate, copticInfo]);

  const shiftDays = (delta: number) => {
    const next = new Date(selectedDateObj);
    next.setDate(next.getDate() + delta);
    setSelectedIsoDate(formatIsoDateLocal(next));
  };

  const handleCopticJump = (month: number, day: number) => {
    const maxDay = month === 13 ? 5 : 30;
    const safeDay = Math.min(Math.max(1, day), maxDay);
    const greg = copticToGregorianDate(copticInfo.year, month, safeDay);
    setSelectedIsoDate(formatIsoDateLocal(greg));
  };

  const handleSpeakStory = (story: SynaxariumStory) => {
    if (!('speechSynthesis' in window)) return;
    if (speakingStoryId === story.id) {
      window.speechSynthesis.cancel();
      setSpeakingStoryId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const fullText = `${story.title}. ${story.paragraphs.join(' ')}`;
    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.lang = isAr ? 'ar-EG' : 'en-US';
    utterance.rate = 0.92;
    utterance.onend = () => setSpeakingStoryId(null);
    utterance.onerror = () => setSpeakingStoryId(null);
    setSpeakingStoryId(story.id);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopyStory = (story: SynaxariumStory) => {
    const text = `${story.title}\n(${isAr ? copticInfo.formattedAr : copticInfo.formattedEn})\n\n${story.paragraphs.join('\n\n')}`;
    void navigator.clipboard.writeText(text);
    setCopiedId(story.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const stories = isAr ? data?.storiesAr || [] : data?.storiesEn || [];
  const readings = isAr ? data?.readingsAr || [] : data?.readingsEn || [];
  const intro = isAr ? data?.introductionAr : data?.introductionEn;

  return (
    <section className="space-y-6">
      {/* Top Coptic Calendar & Date Controls */}
      <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#0D5C63] text-[#E6B94D] flex items-center justify-center shrink-0">
              <ScrollText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0D5C63] dark:text-[#E6B94D]">
                {t.synaxarium.sectionTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {t.synaxarium.sectionSubtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => shiftDays(-1)}
              aria-label={t.synaxarium.prevDay}
              className="min-h-[40px] min-w-[40px] px-2.5 flex items-center justify-center rounded-xl border border-[#D8E2E4] dark:border-[#213038] hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C]"
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
            </button>

            <button
              type="button"
              onClick={() => setSelectedIsoDate(formatIsoDateLocal(new Date()))}
              className="min-h-[40px] px-3.5 py-2 text-xs font-bold rounded-xl bg-[#C69214] hover:bg-[#B48312] text-white whitespace-nowrap"
            >
              {t.synaxarium.todayBtn}
            </button>

            <button
              type="button"
              onClick={() => shiftDays(1)}
              aria-label={t.synaxarium.nextDay}
              className="min-h-[40px] min-w-[40px] px-2.5 flex items-center justify-center rounded-xl border border-[#D8E2E4] dark:border-[#213038] hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C]"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
            </button>

            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="date"
                aria-label={t.synaxarium.pickDate}
                value={selectedIsoDate}
                onChange={(e) => {
                  if (e.target.value) setSelectedIsoDate(e.target.value);
                }}
                className="min-h-[40px] ps-8 pe-3 py-1.5 text-xs font-mono-tabular rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-slate-100"
              />
            </div>
          </div>
        </div>

        {/* Coptic Month & Day Selector Strip */}
        <div className="pt-3 border-t border-[#D8E2E4] dark:border-[#213038] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-[#9E720A] dark:text-[#E6B94D]">
              {t.synaxarium.copticDateLabel}:
            </span>
            <span className="font-serif-display text-base sm:text-lg font-bold text-[#0D5C63] dark:text-teal-200">
              {isAr ? copticInfo.formattedAr : copticInfo.formattedEn}
            </span>
            <span aria-hidden="true" className="text-slate-400">·</span>
            <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
              {selectedIsoDate}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label={isAr ? 'الشهر القبطي' : 'Coptic Month'}
              value={copticInfo.month}
              onChange={(e) => handleCopticJump(Number(e.target.value), copticInfo.day)}
              className="min-h-[38px] px-3 py-1.5 text-xs font-bold rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-slate-100"
            >
              {COPTIC_MONTHS.map((m) => (
                <option key={m.month} value={m.month}>
                  {isAr ? m.ar : m.en}
                </option>
              ))}
            </select>

            <select
              aria-label={isAr ? 'اليوم القبطي' : 'Coptic Day'}
              value={copticInfo.day}
              onChange={(e) => handleCopticJump(copticInfo.month, Number(e.target.value))}
              className="min-h-[38px] px-3 py-1.5 text-xs font-bold font-mono-tabular rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-slate-100"
            >
              {Array.from({ length: copticInfo.month === 13 ? 5 : 30 }, (_, i) => i + 1).map(
                (d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                )
              )}
            </select>
          </div>
        </div>
      </div>

      {/* Main Content: Synaxarium Stories + Daily Katameros Lectionary Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          {intro && (
            <div className="rounded-2xl bg-[#0D5C63] text-white p-5 border border-[#D4AF37]/45">
              <p className="font-serif-display text-base sm:text-lg leading-relaxed text-teal-50">
                {intro}
              </p>
            </div>
          )}

          {loading ? (
            <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-12 text-center space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin text-[#0D5C63] dark:text-[#E6B94D] mx-auto" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {isAr ? 'جاري تحميل السنكسار اليومي...' : 'Loading Daily Synaxarium...'}
              </p>
            </div>
          ) : (
            stories.map((story, idx) => {
              const favId = `syn-${selectedIsoDate}-${story.id}`;
              const isFav = favorites.includes(favId);
              const isSpeaking = speakingStoryId === story.id;
              return (
                <article
                  key={`${story.id}-${idx}`}
                  className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-5 sm:p-7 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#D4AF37]/30">
                    <div className="space-y-1 flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#9E720A] dark:text-[#E6B94D]">
                        {isAr ? copticInfo.formattedAr : copticInfo.formattedEn} ·{' '}
                        {t.synaxarium.commemoration} {idx + 1}
                      </p>
                      <h3 className="font-serif-display text-xl sm:text-2xl font-bold text-[#1A2326] dark:text-slate-50 leading-snug">
                        {story.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSpeakStory(story)}
                        className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-bold rounded-xl transition-colors ${
                          isSpeaking
                            ? 'bg-[#6B4C7B] text-white'
                            : 'bg-[#0D5C63] hover:bg-[#09474D] text-white'
                        }`}
                      >
                        {isSpeaking ? (
                          <>
                            <Square className="w-3.5 h-3.5" />
                            <span>{t.actions.stopAudio}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5 text-[#E6B94D]" />
                            <span>{t.synaxarium.listenBtn}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyStory(story)}
                        aria-label={t.actions.copyUrl}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-[#D8E2E4] dark:border-[#213038] text-slate-600 dark:text-slate-300 hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C]"
                      >
                        {copiedId === story.id ? (
                          <Check className="w-4 h-4 text-[#0D5C63]" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleFavorite(favId)}
                        aria-label={t.actions.favorite}
                        className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border transition-colors ${
                          isFav
                            ? 'bg-[#C69214] border-[#C69214] text-white'
                            : 'border-[#D8E2E4] dark:border-[#213038] text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3 font-serif-display text-lg sm:text-xl leading-loose text-[#1A2326] dark:text-slate-100">
                    {story.paragraphs.map((p, pIdx) => (
                      <p key={pIdx}>{p}</p>
                    ))}
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Daily Katameros Readings & Coptic Month Quick Guide */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0D5C63] dark:text-[#E6B94D]">
              <BookOpen className="w-4 h-4" />
              <span>{t.synaxarium.readingsTitle}</span>
            </div>

            {readings.length > 0 ? (
              <div className="divide-y divide-[#D8E2E4] dark:divide-[#213038]">
                {readings.map((rd, idx) => (
                  <div key={`${rd.reference}-${idx}`} className="py-2.5 space-y-0.5">
                    <p className="text-[11px] font-bold text-[#6B4C7B] dark:text-purple-300">
                      {rd.sectionTitle}
                    </p>
                    <p className="text-sm font-semibold text-[#1A2326] dark:text-slate-100">
                      {rd.reference}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {isAr
                  ? 'تتضمن قراءات القداس اليومي: رسالة البولس، الكاثوليكون، الإبركسيس، المزمور والإنجيل بحسب التقويم القبطي.'
                  : 'Daily Liturgy readings include the Pauline Epistle, Catholic Epistle, Praxis, Psalm, and Gospel according to the Coptic lectionary.'}
              </p>
            )}
          </div>

          <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-5 space-y-3">
            <p className="text-xs font-bold text-[#9E720A] dark:text-[#E6B94D]">
              {isAr ? 'أعياد وتذكارات بارزة' : 'Key Feast Days'}
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              {[
                { m: 1, d: 1, ar: '١ توت — عيد النيروز', en: '1 Tout — Nayrouz' },
                { m: 4, d: 4, ar: '٤ كيهك — استشهاد أندراوس الرسول', en: '4 Kiahk — St. Andrew' },
                { m: 4, d: 29, ar: '٢٩ كيهك — عيد الميلاد المجيد', en: '29 Kiahk — Nativity' },
                { m: 5, d: 11, ar: '١١ طوبة — عيد الغطاس المجيد', en: '11 Toba — Epiphany' },
                { m: 8, d: 30, ar: '٣٠ برمودة — استشهاد مار مرقس', en: '30 Baramouda — St. Mark' },
                { m: 9, d: 24, ar: '٢٤ بشنس — دخول العائلة المقدسة مصر', en: '24 Bashans — Holy Family' },
              ].map((feast) => (
                <button
                  key={`${feast.m}-${feast.d}`}
                  type="button"
                  onClick={() => handleCopticJump(feast.m, feast.d)}
                  className="text-start px-3 py-2 text-xs font-semibold rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] hover:border-[#0D5C63] transition-colors"
                >
                  {isAr ? feast.ar : feast.en}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
