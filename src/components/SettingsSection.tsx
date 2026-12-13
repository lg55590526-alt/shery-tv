import React, { useRef, useState } from 'react';
import {
  Clock,
  Download,
  Globe,
  ImagePlus,
  Moon,
  Plus,
  Radio,
  RotateCcw,
  Smartphone,
  Sun,
  Trash2,
  Tv,
  Upload,
} from 'lucide-react';
import { AppSettings, BibleTranslation, RadioStation, TvChannel } from '../types';
import { BIBLE_TRANSLATIONS } from '../data/bibleCatalog';
import { getBrandLogoSrc, SHERI_EMBLEM_SRC, SHERI_EN_LOGO_SRC } from '../constants/branding';
import { UI_COPY } from '../i18n/translations';
import { readImageAsDataUrl } from '../utils/imageUpload';

interface SettingsSectionProps {
  settings: AppSettings;
  onUpdateSettings: (next: Partial<AppSettings>) => void;
  sleepRemainingSec: number | null;
  onSetSleepTimer: (minutes: number | null) => void;
  customTvChannels: TvChannel[];
  customRadioStations: RadioStation[];
  onAddTvChannel: (channel: TvChannel) => void;
  onAddRadioStation: (station: RadioStation) => void;
  onDeleteCustomTv: (id: string) => void;
  onDeleteCustomRadio: (id: string) => void;
  onOpenAddModal: () => void;
  onOpenDownloadModal: () => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => boolean;
  onResetDefaults: () => void;
}

function formatTimer(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  settings,
  onUpdateSettings,
  sleepRemainingSec,
  onSetSleepTimer,
  customTvChannels,
  customRadioStations,
  onAddTvChannel,
  onAddRadioStation,
  onDeleteCustomTv,
  onDeleteCustomRadio,
  onOpenAddModal,
  onOpenDownloadModal,
  onExportBackup,
  onImportBackup,
  onResetDefaults,
}) => {
  const t = UI_COPY[settings.language];
  const isAr = settings.language === 'ar';
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const logoFileRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [emblemFailed, setEmblemFailed] = useState(false);

  // Inline quick Add Channel + Image inside Settings
  const [quickType, setQuickType] = useState<'tv' | 'radio'>('tv');
  const [quickName, setQuickName] = useState('');
  const [quickUrl, setQuickUrl] = useState('');
  const [quickLogoUrl, setQuickLogoUrl] = useState('');
  const [quickCategory, setQuickCategory] = useState<string>('coptic');

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file, 240);
      setQuickLogoUrl(dataUrl);
    } catch {
      setStatusMessage(isAr ? 'تعذر قراءة الصورة.' : 'Invalid image file.');
    }
    e.target.value = '';
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim() || !quickUrl.trim()) return;
    try {
      const parsed = new URL(quickUrl.trim());
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        setStatusMessage(t.addModal.validationUrl);
        return;
      }
    } catch {
      setStatusMessage(t.addModal.validationUrl);
      return;
    }

    const id = `custom-${Date.now()}`;
    const cleanedLogo = quickLogoUrl.trim() || undefined;
    if (quickType === 'tv') {
      const tvCat = (['coptic', 'evangelical', 'catholic', 'kids_praise', 'destinations', 'custom'].includes(
        quickCategory
      )
        ? quickCategory
        : 'custom') as TvChannel['category'];
      onAddTvChannel({
        id,
        nameAr: quickName.trim(),
        nameEn: quickName.trim(),
        shortCode: quickName.trim().slice(0, 6),
        logoUrl: cleanedLogo,
        category: tvCat,
        streamUrl: quickUrl.trim(),
        countryAr: isAr ? 'مضافة' : 'Custom',
        countryEn: 'Custom',
        descriptionAr: 'قناة مضافة من الإعدادات.',
        descriptionEn: 'Added from Sheri TV settings.',
        quality: 'LIVE',
        isCustom: true,
        accentHex: '#0D5C63',
      });
    } else {
      const radioCat = (['orthodox', 'worship', 'general', 'custom'].includes(quickCategory)
        ? quickCategory
        : 'custom') as RadioStation['category'];
      onAddRadioStation({
        id,
        nameAr: quickName.trim(),
        nameEn: quickName.trim(),
        shortCode: quickName.trim().slice(0, 6),
        logoUrl: cleanedLogo,
        category: radioCat,
        streamUrl: quickUrl.trim(),
        countryAr: isAr ? 'مضافة' : 'Custom',
        countryEn: 'Custom',
        bitrate: 'STREAM',
        descriptionAr: 'إذاعة مضافة من الإعدادات.',
        descriptionEn: 'Added from Sheri TV settings.',
        isCustom: true,
        accentHex: '#6B4C7B',
      });
    }

    setQuickName('');
    setQuickUrl('');
    setQuickLogoUrl('');
    setStatusMessage(t.addModal.addedSuccess);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const ok = onImportBackup(reader.result);
        setStatusMessage(
          ok
            ? isAr
              ? 'تم استيراد النسخة الاحتياطية بنجاح.'
              : 'Backup imported successfully.'
            : isAr
            ? 'ملف غير صالح.'
            : 'Invalid backup file.'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const sleepPresets = [15, 30, 45, 60, 90];

  return (
    <section className="space-y-6">
      <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-5">
        <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0D5C63] dark:text-[#E6B94D]">
          {t.settings.sectionTitle}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
          {t.settings.sectionSubtitle}
        </p>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-[#0D5C63]/10 dark:bg-[#0D5C63]/30 border border-[#0D5C63]/30 text-xs font-semibold text-[#0D5C63] dark:text-teal-200">
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Language, Theme & Sleep Timer */}
          <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-6 space-y-6">
            {/* Language Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#D8E2E4] dark:border-[#213038]">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#0D5C63] dark:text-[#E6B94D]" />
                  <h3 className="text-base font-bold text-[#1A2326] dark:text-slate-50">
                    {t.settings.languageLabel}
                  </h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.settings.languageDesc}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ language: 'ar' })}
                  className={`min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    settings.language === 'ar'
                      ? 'bg-[#0D5C63] text-white'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  العربية (RTL)
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ language: 'en' })}
                  className={`min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    settings.language === 'en'
                      ? 'bg-[#0D5C63] text-white'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  English (LTR)
                </button>
              </div>
            </div>

            {/* Theme Mode (Light & Dark) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#D8E2E4] dark:border-[#213038]">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#1A2326] dark:text-slate-50">
                  {t.settings.themeLabel}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.settings.themeDesc}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'light' })}
                  className={`inline-flex items-center justify-center gap-2 min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    settings.theme === 'light'
                      ? 'bg-[#C69214] text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>{t.settings.lightMode}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'dark' })}
                  className={`inline-flex items-center justify-center gap-2 min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    settings.theme === 'dark'
                      ? 'bg-[#6B4C7B] text-[#E6B94D]'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>{t.settings.darkMode}</span>
                </button>
              </div>
            </div>

            {/* Sleep Timer */}
            <div className="space-y-3 pb-6 border-b border-[#D8E2E4] dark:border-[#213038]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#6B4C7B] dark:text-purple-300" />
                    <h3 className="text-base font-bold text-[#1A2326] dark:text-slate-50">
                      {t.settings.sleepTimerLabel}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.settings.sleepTimerDesc}
                  </p>
                </div>

                {sleepRemainingSec !== null && (
                  <span className="font-mono-tabular text-sm font-bold text-[#9E720A] dark:text-[#E6B94D]">
                    {t.settings.sleepRemaining}: {formatTimer(sleepRemainingSec)}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSetSleepTimer(null)}
                  className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                    sleepRemainingSec === null
                      ? 'bg-[#6B4C7B] border-[#6B4C7B] text-white'
                      : 'border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {t.settings.sleepOff}
                </button>
                {sleepPresets.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => onSetSleepTimer(mins)}
                    className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold font-mono-tabular rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-slate-200 hover:border-[#0D5C63] transition-colors"
                  >
                    {mins} {t.settings.minutesUnit}
                  </button>
                ))}
              </div>
            </div>

            {/* Study Bible Defaults & Adel Nasohi Audio */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {t.settings.defaultBibleLabel}
                  </label>
                  <select
                    value={settings.bibleTranslation}
                    onChange={(e) =>
                      onUpdateSettings({
                        bibleTranslation: e.target.value as BibleTranslation['id'],
                      })
                    }
                    className="w-full min-h-[40px] px-3 py-2 text-sm rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-slate-100"
                  >
                    {BIBLE_TRANSLATIONS.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {isAr ? tr.nameAr : tr.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {t.settings.fontSizeLabel}
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['sm', 'md', 'lg', 'xl'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => onUpdateSettings({ bibleFontSize: sz })}
                        className={`min-h-[40px] text-xs font-semibold rounded-xl border transition-colors ${
                          settings.bibleFontSize === sz
                            ? 'bg-[#0D5C63] border-[#0D5C63] text-white'
                            : 'border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {sz.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Brand Logo Selector (English Sheri TV Logo vs Cross Emblem) */}
              <div className="pt-4 border-t border-[#D8E2E4] dark:border-[#213038] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-[#1A2326] dark:text-slate-100">
                    {isAr ? 'شعار التطبيق (Sheri TV Logo)' : 'App Brand Logo Style'}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isAr
                      ? 'اختر الشعار الإنجليزي الجديد (Sheri TV) أو الشعار الذهبي الرمزي.'
                      : 'Choose the English Sheri TV brand logo or the golden cross emblem.'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 p-1 bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] rounded-xl shrink-0">
                  {(
                    [
                      { id: 'en', ar: 'لوجو Sheri TV', en: 'Sheri TV' },
                      { id: 'emblem', ar: 'الشعار الرمزي', en: 'Emblem' },
                      { id: 'auto', ar: 'تلقائي', en: 'Auto' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ logoVariant: opt.id })}
                      className={`min-h-[36px] px-3 py-1 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                        (settings.logoVariant || 'en') === opt.id
                          ? 'bg-[#0D5C63] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isAr ? opt.ar : opt.en}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Custom Adel Nasohi Audio Source */}
              <div className="pt-4 border-t border-[#D8E2E4] dark:border-[#213038] space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isAr
                    ? 'رابط مصدر صوت الكتاب المقدس المخصص (اختياري — د. عادل نصحي)'
                    : 'Custom Study Bible Audio URL Template (optional)'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={settings.customAudioBaseUrl || ''}
                    onChange={(e) =>
                      onUpdateSettings({ customAudioBaseUrl: e.target.value })
                    }
                    placeholder="https://example.com/adel/{book}/{chapter}.mp3"
                    className="flex-1 min-h-[40px] px-3 py-2 text-xs font-mono rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114] text-[#1A2326] dark:text-slate-100"
                  />
                  {settings.customAudioBaseUrl && (
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ customAudioBaseUrl: '' })}
                      className="min-h-[40px] px-3 py-2 text-xs font-semibold rounded-xl border border-[#D8E2E4] dark:border-[#213038]"
                    >
                      {isAr ? 'افتراضي' : 'Default'}
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isAr
                    ? 'يعمل الصوت الافتراضي للكتاب المقدس الدراسي تلقائياً لجميع الأسفار. استخدم هذا الحقل فقط إذا أردت ربط خادم MP3 خارجي.'
                    : 'Built-in Study Bible audio works automatically across all 66 books. Leave empty unless pointing to a custom MP3 mirror.'}
                </p>
              </div>
            </div>
          </div>

          {/* Add Channel Directly Inside Settings + Custom List */}
          <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#1A2326] dark:text-slate-50">
                  {t.settings.addChannelLabel}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.settings.addChannelDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-2 min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-xl bg-[#6B4C7B] hover:bg-[#5B3A6E] text-white transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 text-[#E6B94D]" />
                <span>{t.addModal.modeM3u}</span>
              </button>
            </div>

            <form
              onSubmit={handleQuickAdd}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] items-end"
            >
              <div className="md:col-span-3 space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {t.addModal.channelType}
                </label>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setQuickType('tv');
                      setQuickCategory('coptic');
                    }}
                    className={`min-h-[38px] px-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 ${
                      quickType === 'tv'
                        ? 'bg-[#0D5C63] text-white'
                        : 'bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038]'
                    }`}
                  >
                    <Tv className="w-3.5 h-3.5" />
                    <span>{isAr ? 'تلفزيون' : 'TV'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickType('radio');
                      setQuickCategory('orthodox');
                    }}
                    className={`min-h-[38px] px-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 ${
                      quickType === 'radio'
                        ? 'bg-[#6B4C7B] text-white'
                        : 'bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038]'
                    }`}
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>{isAr ? 'راديو' : 'Radio'}</span>
                  </button>
                </div>
              </div>

              <div className="md:col-span-3 space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {t.addModal.nameAr}
                </label>
                <input
                  type="text"
                  required
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  placeholder={isAr ? 'اسم القناة' : 'Channel name'}
                  className="w-full min-h-[38px] px-3 py-1.5 text-xs rounded-lg border border-[#D8E2E4] dark:border-[#213038] bg-white dark:bg-[#131B20]"
                />
              </div>

              <div className="md:col-span-5 space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {t.addModal.streamUrl}
                </label>
                <input
                  type="url"
                  dir="ltr"
                  required
                  value={quickUrl}
                  onChange={(e) => setQuickUrl(e.target.value)}
                  placeholder="https://.../playlist.m3u8"
                  className="w-full min-h-[38px] px-3 py-1.5 text-xs font-mono rounded-lg border border-[#D8E2E4] dark:border-[#213038] bg-white dark:bg-[#131B20]"
                />
              </div>

              <div className="md:col-span-10 space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {t.addModal.logoUrlLabel}
                </label>
                <div className="flex items-center gap-2">
                  {quickLogoUrl && (
                    <img
                      src={quickLogoUrl}
                      alt="Logo"
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-lg object-contain bg-white border border-[#D8E2E4] shrink-0"
                    />
                  )}
                  <input
                    type="text"
                    dir="ltr"
                    value={quickLogoUrl}
                    onChange={(e) => setQuickLogoUrl(e.target.value)}
                    placeholder="https://.../logo.png"
                    className="flex-1 min-h-[38px] px-3 py-1.5 text-xs font-mono rounded-lg border border-[#D8E2E4] dark:border-[#213038] bg-white dark:bg-[#131B20]"
                  />
                  <button
                    type="button"
                    onClick={() => logoFileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0D5C63] hover:bg-[#09474D] text-white shrink-0"
                  >
                    <ImagePlus className="w-3.5 h-3.5 text-[#E6B94D]" />
                    <span>{t.addModal.uploadLogoBtn}</span>
                  </button>
                  <input
                    ref={logoFileRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleLogoFileChange(e)}
                    className="hidden"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full min-h-[38px] px-3 py-1.5 text-xs font-bold rounded-lg bg-[#C69214] hover:bg-[#B48312] text-white"
                >
                  {t.actions.save}
                </button>
              </div>
            </form>

            {customTvChannels.length === 0 && customRadioStations.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-2">
                {t.settings.noCustomChannels}
              </p>
            ) : (
              <div className="divide-y divide-[#D8E2E4] dark:divide-[#213038] border-t border-[#D8E2E4] dark:border-[#213038]">
                {customTvChannels.map((ch) => (
                  <div
                    key={ch.id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1A2326] dark:text-slate-100 truncate">
                        {isAr ? ch.nameAr : ch.nameEn}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono">
                        {t.addModal.typeTv} · {ch.streamUrl}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomTv(ch.id)}
                      aria-label={t.actions.delete}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {customRadioStations.map((st) => (
                  <div
                    key={st.id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1A2326] dark:text-slate-100 truncate">
                        {isAr ? st.nameAr : st.nameEn}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono">
                        {t.addModal.typeRadio} · {st.streamUrl}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomRadio(st.id)}
                      aria-label={t.actions.delete}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Backup & Reset */}
          <div className="bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#1A2326] dark:text-slate-50">
                {t.settings.backupLabel}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.settings.backupDesc}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenDownloadModal}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-bold rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white transition-colors"
              >
                <Smartphone className="w-3.5 h-3.5 text-[#E6B94D]" />
                <span>
                  {isAr ? 'تثبيت التطبيق / تحميل M3U' : 'Install App / Download M3U'}
                </span>
              </button>

              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-xl border border-[#D8E2E4] dark:border-[#213038] hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C] transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#0D5C63]" />
                <span>{t.settings.exportBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-xl border border-[#D8E2E4] dark:border-[#213038] hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C] transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-[#6B4C7B]" />
                <span>{t.settings.importBtn}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleFileImport}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setStatusMessage(t.settings.resetConfirm);
                }}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-xl text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.settings.resetBtn}</span>
              </button>
            </div>
          </div>
        </div>

        {/* About Sheri TV Emblem Card */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#131B20] border border-[#D4AF37]/40 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-24 h-24 rounded-2xl overflow-hidden border border-[#D4AF37]/50 bg-[#0B1114] shrink-0">
              {!emblemFailed ? (
                <img
                  src={getBrandLogoSrc(settings)}
                  alt={t.brandEn}
                  referrerPolicy="no-referrer"
                  onError={() => setEmblemFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#E6B94D] font-serif-display text-2xl font-bold">
                  ✝
                </div>
              )}
            </div>
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#D8E2E4] dark:border-[#213038] bg-[#0B1114] shrink-0">
              <img
                src={
                  getBrandLogoSrc(settings) === SHERI_EN_LOGO_SRC
                    ? SHERI_EMBLEM_SRC
                    : SHERI_EN_LOGO_SRC
                }
                alt="Sheri TV Alternative Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-serif-display text-2xl font-bold text-[#1A2326] dark:text-slate-50">
              {t.settings.aboutTitle}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.settings.aboutBody}
            </p>
          </div>

          <div className="pt-4 border-t border-[#D8E2E4] dark:border-[#213038] space-y-1">
            <p className="text-xs font-semibold text-[#9E720A] dark:text-[#E6B94D]">
              {t.hero.presenterLabel}
            </p>
            <p className="text-base font-bold text-[#0D5C63] dark:text-teal-300">
              {t.hero.presenterName}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
};
