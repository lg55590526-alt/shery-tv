import React, { useRef, useState } from 'react';
import { ImagePlus, Radio, Tv, X } from 'lucide-react';
import { AppSettings, RadioStation, TvChannel } from '../types';
import { UI_COPY } from '../i18n/translations';
import { readImageAsDataUrl } from '../utils/imageUpload';

interface AddChannelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTvChannel: (channel: TvChannel) => void;
  onAddRadioStation: (station: RadioStation) => void;
  onImportChannels: (
    target: 'tv' | 'radio',
    items: Array<{ name: string; url: string }>
  ) => void;
  settings: AppSettings;
}

export const AddChannelModal: React.FC<AddChannelModalProps> = ({
  isOpen,
  onClose,
  onAddTvChannel,
  onAddRadioStation,
  onImportChannels,
  settings,
}) => {
  const t = UI_COPY[settings.language];
  const isAr = settings.language === 'ar';
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<'single' | 'm3u'>('single');
  const [channelType, setChannelType] = useState<'tv' | 'radio'>('tv');
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [streamUrl, setStreamUrl] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [country, setCountry] = useState('');
  const [description, setDescription] = useState('');
  const [m3uText, setM3uText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const isValidUrl = (raw: string) => {
    try {
      const u = new URL(raw.trim());
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
      return false;
    }
  };

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file, 240);
      setLogoUrl(dataUrl);
    } catch {
      setErrorMsg(isAr ? 'تعذر قراءة الصورة المختارة.' : 'Could not read image file.');
    }
    e.target.value = '';
  };

  const handleSubmitSingle = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!nameAr.trim() && !nameEn.trim()) {
      setErrorMsg(t.addModal.validationName);
      return;
    }
    if (!isValidUrl(streamUrl)) {
      setErrorMsg(t.addModal.validationUrl);
      return;
    }

    const finalAr = nameAr.trim() || nameEn.trim();
    const finalEn = nameEn.trim() || nameAr.trim();
    const id = `custom-${Date.now()}`;
    const cleanedLogo = logoUrl.trim() || undefined;

    if (channelType === 'tv') {
      onAddTvChannel({
        id,
        nameAr: finalAr,
        nameEn: finalEn,
        shortCode: finalAr.slice(0, 6),
        logoUrl: cleanedLogo,
        category: 'custom',
        streamUrl: streamUrl.trim(),
        countryAr: country.trim() || 'مخصصة',
        countryEn: country.trim() || 'Custom',
        descriptionAr: description.trim() || 'قناة تلفزيونية مضافة بواسطة المستخدم.',
        descriptionEn: description.trim() || 'Custom TV stream added by user.',
        quality: 'HLS',
        isCustom: true,
        accentHex: '#0D5C63',
      });
    } else {
      onAddRadioStation({
        id,
        nameAr: finalAr,
        nameEn: finalEn,
        shortCode: finalAr.slice(0, 6),
        logoUrl: cleanedLogo,
        category: 'custom',
        streamUrl: streamUrl.trim(),
        countryAr: country.trim() || 'مخصصة',
        countryEn: country.trim() || 'Custom',
        bitrate: 'STREAM',
        descriptionAr: description.trim() || 'محطة راديو مضافة بواسطة المستخدم.',
        descriptionEn: description.trim() || 'Custom radio station added by user.',
        isCustom: true,
        accentHex: '#6B4C7B',
      });
    }

    setNameAr('');
    setNameEn('');
    setStreamUrl('');
    setLogoUrl('');
    setCountry('');
    setDescription('');
    onClose();
  };

  const handleImportM3u = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const lines = m3uText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const parsed: Array<{ name: string; url: string }> = [];
    let pendingName = '';

    for (const line of lines) {
      if (line.startsWith('#EXTINF:')) {
        const commaIdx = line.lastIndexOf(',');
        pendingName = commaIdx !== -1 ? line.slice(commaIdx + 1).trim() : '';
      } else if (!line.startsWith('#') && isValidUrl(line)) {
        parsed.push({
          name: pendingName || (isAr ? `قناة ${parsed.length + 1}` : `Channel ${parsed.length + 1}`),
          url: line,
        });
        pendingName = '';
      }
    }

    if (parsed.length === 0) {
      setErrorMsg(t.addModal.validationUrl);
      return;
    }

    onImportChannels(channelType, parsed);
    setM3uText('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-channel-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#131B20] border border-[#D4AF37]/40 shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 p-6 border-b border-[#D8E2E4] dark:border-[#213038]">
          <div>
            <h2
              id="add-channel-title"
              className="font-serif-display text-2xl font-bold text-[#0D5C63] dark:text-[#E6B94D]"
            >
              {t.addModal.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t.addModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="p-2 rounded-xl text-slate-500 hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#FAF8F5] dark:bg-[#0B1114] rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode('single');
                setErrorMsg(null);
              }}
              className={`min-h-[38px] text-xs font-semibold rounded-lg transition-colors ${
                mode === 'single'
                  ? 'bg-[#0D5C63] text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.addModal.modeSingle}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('m3u');
                setErrorMsg(null);
              }}
              className={`min-h-[38px] text-xs font-semibold rounded-lg transition-colors ${
                mode === 'm3u'
                  ? 'bg-[#0D5C63] text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.addModal.modeM3u}
            </button>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {mode === 'single' ? t.addModal.channelType : t.addModal.m3uImportTarget}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setChannelType('tv')}
                className={`flex items-center justify-center gap-2 min-h-[42px] px-3 rounded-xl border text-xs font-semibold transition-colors ${
                  channelType === 'tv'
                    ? 'bg-[#0D5C63] border-[#0D5C63] text-white'
                    : 'border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300'
                }`}
              >
                <Tv className="w-4 h-4 text-[#E6B94D]" />
                <span>{t.addModal.typeTv}</span>
              </button>
              <button
                type="button"
                onClick={() => setChannelType('radio')}
                className={`flex items-center justify-center gap-2 min-h-[42px] px-3 rounded-xl border text-xs font-semibold transition-colors ${
                  channelType === 'radio'
                    ? 'bg-[#6B4C7B] border-[#6B4C7B] text-white'
                    : 'border-[#D8E2E4] dark:border-[#213038] text-slate-700 dark:text-slate-300'
                }`}
              >
                <Radio className="w-4 h-4 text-[#E6B94D]" />
                <span>{t.addModal.typeRadio}</span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
              {errorMsg}
            </div>
          )}

          {mode === 'single' ? (
            <form onSubmit={handleSubmitSingle} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.addModal.nameAr}
                  </label>
                  <input
                    type="text"
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    placeholder={isAr ? 'مثال: قناة الكرمة' : 'e.g. Alkarma TV'}
                    className="w-full min-h-[40px] px-3 py-2 text-sm rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.addModal.nameEn}
                  </label>
                  <input
                    type="text"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    placeholder="e.g. Grace TV"
                    className="w-full min-h-[40px] px-3 py-2 text-sm rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.addModal.streamUrl}
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={streamUrl}
                  onChange={(e) => setStreamUrl(e.target.value)}
                  placeholder="https://example.com/live/playlist.m3u8"
                  className="w-full min-h-[40px] px-3 py-2 text-sm font-mono rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114]"
                />
              </div>

              {/* Channel / Station Logo Image URL or Upload */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.addModal.logoUrlLabel}
                </label>
                <div className="flex items-center gap-2">
                  {logoUrl && (
                    <img
                      src={logoUrl}
                      alt="Logo preview"
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-lg object-contain bg-white border border-[#D8E2E4] shrink-0"
                    />
                  )}
                  <input
                    type="text"
                    dir="ltr"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="https://example.com/logo.png"
                    className="flex-1 min-h-[40px] px-3 py-2 text-xs font-mono rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114]"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-semibold rounded-xl bg-[#C69214] hover:bg-[#B48312] text-white whitespace-nowrap shrink-0"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{t.addModal.uploadLogoBtn}</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleUploadLogo(e)}
                    className="hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.addModal.country}
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder={isAr ? 'مصر / لبنان' : 'Egypt / Lebanon'}
                    className="w-full min-h-[40px] px-3 py-2 text-sm rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.addModal.description}
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 text-sm rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#D8E2E4] dark:border-[#213038]">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[40px] px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C]"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 text-xs font-semibold rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white"
                >
                  {t.actions.save}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleImportM3u} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.addModal.m3uPasteLabel}
                </label>
                <textarea
                  rows={6}
                  dir="ltr"
                  value={m3uText}
                  onChange={(e) => setM3uText(e.target.value)}
                  placeholder={t.addModal.m3uPastePlaceholder}
                  className="w-full p-3 text-xs font-mono rounded-xl border border-[#D8E2E4] dark:border-[#213038] bg-[#FAF8F5] dark:bg-[#0B1114]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#D8E2E4] dark:border-[#213038]">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[40px] px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-[#FAF8F5] dark:hover:bg-[#1B262C]"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 text-xs font-semibold rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white"
                >
                  {t.addModal.importBtn}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
