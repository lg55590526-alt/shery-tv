import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FileJson,
  Globe,
  ListMusic,
  Loader2,
  Package,
  Smartphone,
  X,
} from 'lucide-react';
import {
  AppSettings,
  RadioStation,
  TvChannel,
  UserBibleHighlight,
  UserBibleNote,
} from '../types';
import {
  CHRISTIAN_FILMS,
  CHRISTIAN_HYMNS,
  ChristianFilm,
  ChristianHymn,
} from '../data/library';
import { SERMONS_LIST } from '../data/sermons';
import {
  AGPEYA_COMMON_CLOSING,
  AGPEYA_COMMON_OPENING,
  AGPEYA_HOURS,
} from '../data/agpeya';
import {
  BIBLE_BOOKS,
  BIBLE_TRANSLATIONS,
  CHAPTER_SUMMARIES,
  STUDY_NOTES,
} from '../data/bibleCatalog';
import { COPTIC_MONTHS, OFFLINE_SYNAXARIUM_MAP } from '../data/synaxarium';
import { SHERI_EMBLEM_SRC, SHERI_EN_LOGO_SRC } from '../constants/branding';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  tvChannels: TvChannel[];
  radioStations: RadioStation[];
  films?: ChristianFilm[];
  hymns?: ChristianHymn[];
  favorites?: string[];
  userNotes?: UserBibleNote[];
  userHighlights?: UserBibleHighlight[];
  onExportBackup: () => void;
}

export function downloadM3uPlaylist(
  tvChannels: TvChannel[],
  radioStations: RadioStation[],
  isAr: boolean
): number {
  const lines: string[] = ['#EXTM3U'];
  let count = 0;

  tvChannels.forEach((ch) => {
    const url = ch.streamUrl?.trim();
    if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
      const title = isAr ? ch.nameAr : ch.nameEn;
      lines.push(`#EXTINF:-1 group-title="Sheri TV - Channels",${title}`);
      lines.push(url);
      count += 1;
    }
  });

  radioStations.forEach((st) => {
    const url = st.streamUrl?.trim();
    if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
      const title = isAr ? st.nameAr : st.nameEn;
      lines.push(`#EXTINF:-1 group-title="Sheri TV - Radio",${title}`);
      lines.push(url);
      count += 1;
    }
  });

  const blob = new Blob([lines.join('\n')], { type: 'audio/x-mpegurl;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = `sheri-tv-channels-${new Date().toISOString().slice(0, 10)}.m3u`;
  link.click();
  URL.revokeObjectURL(objectUrl);

  return count;
}

async function fetchEmbeddedAssetsMap(): Promise<Record<string, string>> {
  try {
    const resp = await fetch('/api/embedded-assets');
    if (!resp.ok) return {};
    const data = (await resp.json()) as { assets?: Record<string, string> };
    return data.assets || {};
  } catch {
    return {};
  }
}

function resolveEmbeddedImage(
  rawPath: string | undefined,
  assetsMap: Record<string, string>
): string {
  if (!rawPath) return '';
  const trimmed = rawPath.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:')) return trimmed;
  if (assetsMap[trimmed]) return assetsMap[trimmed];
  const fileName = trimmed.split('/').pop();
  if (fileName) {
    const matchedKey = Object.keys(assetsMap).find((k) => k.endsWith('/' + fileName));
    if (matchedKey) return assetsMap[matchedKey];
  }
  return trimmed;
}

export async function downloadStandaloneAppFile(options: {
  settings: AppSettings;
  tvChannels: TvChannel[];
  radioStations: RadioStation[];
  films: ChristianFilm[];
  hymns: ChristianHymn[];
  favorites: string[];
  userNotes: UserBibleNote[];
  userHighlights: UserBibleHighlight[];
  filename?: string;
}): Promise<{ assetCount: number }> {
  const {
    settings,
    tvChannels,
    radioStations,
    films,
    hymns,
    favorites,
    userNotes,
    userHighlights,
    filename,
  } = options;

  const assetsMap = await fetchEmbeddedAssetsMap();
  const enLogoData = resolveEmbeddedImage(SHERI_EN_LOGO_SRC, assetsMap);
  const emblemLogoData = resolveEmbeddedImage(SHERI_EMBLEM_SRC, assetsMap);

  const embeddedTv = tvChannels.map((ch) => ({
    id: ch.id,
    nameAr: ch.nameAr,
    nameEn: ch.nameEn,
    shortCode: ch.shortCode || ch.nameAr.slice(0, 6),
    category: ch.category,
    streamUrl: ch.streamUrl || '',
    webPortalUrl: ch.externalPortalUrl || '',
    logoUrl: resolveEmbeddedImage(ch.logoUrl, assetsMap),
    countryAr: ch.countryAr,
    countryEn: ch.countryEn,
    descriptionAr: ch.descriptionAr,
    descriptionEn: ch.descriptionEn,
    quality: ch.quality || 'LIVE',
    accentHex: ch.accentHex || '#0D5C63',
    isCustom: Boolean(ch.isCustom),
  }));

  const embeddedRadio = radioStations.map((r) => ({
    id: r.id,
    nameAr: r.nameAr,
    nameEn: r.nameEn,
    shortCode: r.shortCode || r.nameAr.slice(0, 6),
    category: r.category,
    streamUrl: r.streamUrl || '',
    logoUrl: resolveEmbeddedImage(r.logoUrl, assetsMap),
    countryAr: r.countryAr,
    countryEn: r.countryEn,
    bitrate: r.bitrate || 'STREAM',
    descriptionAr: r.descriptionAr,
    descriptionEn: r.descriptionEn,
    accentHex: r.accentHex || '#6B4C7B',
    isCustom: Boolean(r.isCustom),
  }));

  const embeddedFilms = films.map((f) => ({
    ...f,
    posterUrl: resolveEmbeddedImage(f.posterUrl, assetsMap),
  }));

  const bundlePayload = {
    settings,
    logos: {
      en: enLogoData,
      emblem: emblemLogoData,
    },
    tvChannels: embeddedTv,
    radioStations: embeddedRadio,
    agpeyaHours: AGPEYA_HOURS,
    agpeyaOpening: AGPEYA_COMMON_OPENING,
    agpeyaClosing: AGPEYA_COMMON_CLOSING,
    copticMonths: COPTIC_MONTHS,
    offlineSynaxarium: OFFLINE_SYNAXARIUM_MAP,
    bibleBooks: BIBLE_BOOKS,
    bibleTranslations: BIBLE_TRANSLATIONS,
    studyNotes: STUDY_NOTES,
    chapterSummaries: CHAPTER_SUMMARIES,
    films: embeddedFilms,
    hymns,
    sermons: SERMONS_LIST,
    favorites,
    userNotes,
    userHighlights,
  };

  const safeJson = (obj: unknown) =>
    JSON.stringify(obj).replace(/<\/script/gi, '<\\/script');

  const faviconHref = enLogoData || emblemLogoData || '';

  const html = `<!doctype html>
<html lang="${settings.language === 'en' ? 'en' : 'ar'}" dir="${settings.language === 'en' ? 'ltr' : 'rtl'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>شيري تي في | Sheri TV — النسخة الكاملة المحمولة</title>
  ${faviconHref ? `<link rel="icon" href="${faviconHref}" />` : ''}
  <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
  <style>
    :root {
      --bg:#FAF8F5; --card:#FFFFFF; --soft:#F2F6F6; --text:#1A2326; --muted:#5B6B70;
      --teal:#0D5C63; --teal-dark:#09474D; --gold:#C69214; --gold-soft:#E6B94D;
      --mauve:#6B4C7B; --border:#D8E2E4;
    }
    body.dark {
      --bg:#0B1114; --card:#131B20; --soft:#182329; --text:#F4F6F8; --muted:#9AAAB0;
      --border:#213038;
    }
    *{box-sizing:border-box;font-family:"Cairo","Segoe UI",Tahoma,system-ui,sans-serif}
    body{margin:0;background:var(--bg);color:var(--text);padding-bottom:76px;transition:background .2s,color .2s}
    header{position:sticky;top:0;z-index:30;background:var(--card);border-bottom:1px solid var(--border);padding:10px 16px}
    .header-inner{max-width:1200px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
    .brand{display:flex;align-items:center;gap:10px;cursor:pointer;background:none;border:none;padding:0;color:inherit;text-align:start}
    .brand img{width:40px;height:40px;border-radius:10px;object-fit:cover;border:1px solid rgba(212,175,55,.55)}
    .brand-title{font-size:19px;font-weight:800;color:var(--teal);line-height:1.1}
    body.dark .brand-title{color:var(--gold-soft)}
    .brand-sub{font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--mauve)}
    body.dark .brand-sub{color:#D8B4FE}
    .nav{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
    button,select,input{font-family:inherit}
    button{cursor:pointer;border:none;border-radius:10px;padding:8px 13px;font-weight:700;font-size:13px;transition:opacity .15s,background .15s}
    button:hover{opacity:.92}
    .btn-teal{background:var(--teal);color:#fff}
    .btn-gold{background:var(--gold);color:#fff}
    .btn-mauve{background:var(--mauve);color:#fff}
    .btn-outline{background:transparent;border:1px solid var(--border);color:var(--text)}
    .tab-btn{background:transparent;color:var(--muted);padding:8px 12px;border-bottom:2px solid transparent;border-radius:0}
    .tab-btn.active{color:var(--teal);border-bottom-color:var(--gold)}
    body.dark .tab-btn.active{color:var(--gold-soft)}
    main{max-width:1200px;margin:18px auto;padding:0 14px;display:grid;gap:16px}
    .panel{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:16px;display:grid;gap:14px}
    .player-wrap{background:#000;border-radius:16px;overflow:hidden;border:1px solid var(--border)}
    video{width:100%;aspect-ratio:16/9;max-height:480px;background:#000;display:block;object-fit:contain}
    video.cover{object-fit:cover}
    .controls-bar{background:#131B20;color:#fff;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
    .banner-row{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
    .show-more-bar{width:100%;padding:12px 16px;border-radius:12px;background:linear-gradient(90deg,var(--teal),var(--mauve));color:#fff;display:flex;align-items:center;justify-content:space-between;font-weight:800}
    .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
    .grid-wide{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}
    .card{background:var(--card);border:1px solid var(--border);border-radius:14px;overflow:hidden;text-align:start;padding:0;color:var(--text);display:flex;flex-direction:column;position:relative}
    .card.active{border-color:var(--gold);box-shadow:0 0 0 2px rgba(198,146,20,.35);background:var(--teal);color:#fff}
    .logo-box{height:76px;width:100%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:15px;padding:8px}
    .logo-box.has-img{background:#fff}
    .logo-box img{max-height:60px;max-width:88%;object-fit:contain}
    .card-body{padding:10px;display:grid;gap:4px}
    .card-title{font-size:13px;font-weight:800;line-height:1.35}
    .card-meta{font-size:11px;opacity:.78}
    .fav-btn{position:absolute;top:6px;inset-inline-end:6px;width:28px;height:28px;border-radius:999px;padding:0;background:rgba(0,0,0,.45);color:#fff;font-size:14px;display:flex;align-items:center;justify-content:center}
    .fav-btn.on{color:#FACC15;background:rgba(13,92,99,.9)}
    .filters{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
    .input{padding:8px 12px;border-radius:10px;border:1px solid var(--border);background:var(--soft);color:var(--text);font-size:13px}
    .story-card{background:var(--soft);border:1px solid var(--border);border-radius:14px;padding:14px;display:grid;gap:8px}
    .story-card h3{margin:0;color:var(--teal);font-size:17px}
    body.dark .story-card h3{color:var(--gold-soft)}
    .story-card p{margin:0;line-height:1.95;font-size:15px}
    .verse-row{padding:6px 8px;border-radius:8px;line-height:2;font-size:18px}
    .verse-row.hl{background:rgba(230,185,77,.2)}
    .verse-num{font-weight:800;color:var(--teal);margin-inline-end:6px;font-size:14px}
    body.dark .verse-num{color:var(--gold-soft)}
    .poster{width:100%;aspect-ratio:16/9;object-fit:cover;background:#111}
    .hidden{display:none!important}
    body{padding-bottom:92px}
    .bottom-switcher{position:fixed;bottom:0;inset-x:0;z-index:40;height:78px;background:var(--card);border-top:2px solid rgba(212,175,55,.45);box-shadow:0 -6px 24px rgba(0,0,0,.08)}
    .bottom-switcher-inner{max-width:960px;height:100%;margin:0 auto;padding:4px 6px;display:grid;grid-template-columns:repeat(6,1fr);gap:4px;align-items:center}
    .bottom-switcher button{height:66px;border-radius:14px;background:transparent;color:var(--text);padding:4px 2px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
    .bottom-switcher button .ico{font-size:24px;line-height:1}
    .bottom-switcher button .lbl{font-size:11px;font-weight:800;white-space:nowrap}
    .bottom-switcher button.active{background:var(--teal);color:#fff}
    body.dark .bottom-switcher button.active{background:var(--gold-soft);color:#0B1114}
    @media(max-width:900px){
      .desktop-nav{display:none}
    }
    footer{text-align:center;font-size:12px;color:var(--muted);margin-top:20px;padding:14px}
  </style>
</head>
<body class="${settings.theme === 'dark' ? 'dark' : ''}">
  <header>
    <div class="header-inner">
      <button class="brand" onclick="showTab('tv')">
        <img id="headerLogo" alt="Sheri TV" />
        <div>
          <div class="brand-title" id="brandTitle">شيري تي في</div>
          <div class="brand-sub">SHERI TV · PORTABLE EDITION</div>
        </div>
      </button>

      <nav class="nav desktop-nav">
        <button class="tab-btn active" data-tab="tv" onclick="showTab('tv')" id="nav-tv">القنوات</button>
        <button class="tab-btn" data-tab="radio" onclick="showTab('radio')" id="nav-radio">الراديو</button>
        <button class="tab-btn" data-tab="bible" onclick="showTab('bible')" id="nav-bible">الكتاب</button>
        <button class="tab-btn" data-tab="agpeya" onclick="showTab('agpeya')" id="nav-agpeya">الأجبية</button>
        <button class="tab-btn" data-tab="library" onclick="showTab('library')" id="nav-library">المكتبة</button>
        <button class="tab-btn" data-tab="settings" onclick="showTab('settings')" id="nav-settings">الإعدادات</button>
      </nav>

      <div class="nav">
        <button class="btn-outline" onclick="toggleLanguage()" id="langBtn">EN / عربي</button>
        <button class="btn-outline" onclick="toggleTheme()" id="themeBtn">الوضع الداكن</button>
      </div>
    </div>
  </header>

  <main>
    <!-- TV TAB -->
    <section id="tab-tv" class="grid" style="grid-template-columns:1fr;gap:14px">
      <div class="player-wrap">
        <video id="tvVideo" playsinline></video>
        <div class="controls-bar">
          <div>
            <strong id="tvNowTitle">—</strong>
            <span id="tvNowStatus" style="font-size:12px;color:#E6B94D;margin-inline-start:8px"></span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn-teal" onclick="toggleTvPlay()" id="tvPlayBtn">تشغيل / إيقاف</button>
            <button class="btn-gold" onclick="toggleTvMute()" id="tvMuteBtn">كتم</button>
            <button class="btn-outline" style="color:#fff;border-color:#334155" onclick="toggleTvFit()">تغيير المقاس</button>
            <button class="btn-mauve" onclick="fullscreenTv()">ملء الشاشة</button>
          </div>
        </div>
      </div>

      <div id="tvPortalBox" class="panel hidden" style="padding:12px 16px">
        <div class="banner-row">
          <span id="tvPortalText" style="font-size:13px;font-weight:700"></span>
          <a id="tvPortalLink" target="_blank" rel="noopener noreferrer" class="btn-gold" style="text-decoration:none;padding:8px 14px;border-radius:10px;font-weight:700;font-size:13px">فتح البث الرسمي ↗</a>
        </div>
      </div>

      <div class="panel">
        <div class="filters">
          <input id="tvSearch" class="input" style="flex:1;min-width:190px" placeholder="ابحث عن قناة..." oninput="renderTvGrid()" />
          <select id="tvCategory" class="input" onchange="renderTvGrid()">
            <option value="all">كل القنوات</option>
            <option value="favorites">المفضلة ★</option>
            <option value="coptic">قنوات قبطية أرثوذكسية</option>
            <option value="evangelical">قنوات إنجيلية</option>
            <option value="catholic">قنوات كاثوليكية</option>
            <option value="kids_praise">أطفال وتسبيح</option>
            <option value="destinations">بوابات إضافية</option>
            <option value="custom">قنوات مضافة</option>
          </select>
        </div>
        <button class="show-more-bar" onclick="toggleTvMore()">
          <span id="tvMoreLabel">عرض المزيد من القنوات</span>
          <span id="tvMoreCount"></span>
        </button>
        <div id="tvGrid" class="grid"></div>
      </div>

      <!-- Holy Agpeya + Synaxarium Banner -->
      <div class="panel">
        <div class="banner-row">
          <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1">
            <img id="bannerLogo" style="width:48px;height:48px;border-radius:12px;object-fit:cover;border:1px solid rgba(212,175,55,.45)" alt="Sheri TV" />
            <div>
              <div style="font-size:12px;font-weight:800;color:var(--gold)" id="agpeyaBannerMeta"></div>
              <div style="font-size:18px;font-weight:800" id="agpeyaBannerTitle"></div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn-teal" onclick="showTab('agpeya')" id="openAgpeyaBtn">فتح الأجبية المقدسة</button>
            <button class="btn-outline" onclick="showTab('settings')" id="openSettingsBtn">الإعدادات</button>
          </div>
        </div>
        <hr style="border:none;border-top:1px solid var(--border);margin:2px 0" />
        <div class="banner-row">
          <div>
            <div style="font-size:12px;font-weight:800;color:var(--mauve)" id="bannerSynDate"></div>
            <div style="font-size:14px;font-weight:800" id="bannerSynTitle"></div>
          </div>
          <button class="btn-mauve" onclick="showTab('library');showLibSub('synaxarium')" id="openSynBtn">قراءة السنكسار اليومي</button>
        </div>
      </div>
    </section>

    <!-- RADIO TAB -->
    <section id="tab-radio" class="panel hidden">
      <div class="banner-row">
        <div>
          <div style="font-size:12px;color:var(--mauve);font-weight:800">الإذاعات القبطية والمسيحية · شيري تي في</div>
          <strong id="radioNowTitle" style="font-size:17px">اختر محطة راديو للاستماع</strong>
          <div id="radioNowSub" style="font-size:12px;color:var(--muted)"></div>
        </div>
        <button class="btn-gold" onclick="stopRadio()">إيقاف الراديو</button>
      </div>
      <audio id="radioAudio" controls style="width:100%"></audio>
      <div id="radioGrid" class="grid"></div>
    </section>

    <!-- BIBLE TAB -->
    <section id="tab-bible" class="panel hidden">
      <div class="banner-row">
        <div>
          <strong style="font-size:18px">الكتاب المقدس الدراسي — بصوت د. عادل نصحي</strong>
          <div style="font-size:12px;color:var(--muted)" id="bibleBookSummary"></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <select id="bibleTranslation" class="input" onchange="loadBibleChapter()"></select>
          <select id="bibleBook" class="input" onchange="onBookChange()"></select>
          <input id="bibleChapter" class="input" type="number" min="1" value="1" style="width:74px" onchange="loadBibleChapter()" />
          <button class="btn-outline" onclick="stepBibleChapter(-1)">السابق</button>
          <button class="btn-outline" onclick="stepBibleChapter(1)">التالي</button>
        </div>
      </div>

      <div class="story-card" style="gap:10px">
        <div class="banner-row">
          <strong style="font-size:14px">صوت الكتاب المقدس (د. عادل نصحي) — MP3</strong>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <button class="btn-outline" onclick="seekBible(-15)">-15ث</button>
            <button class="btn-outline" onclick="seekBible(15)">+15ث</button>
            <select id="bibleSpeed" class="input" onchange="setBibleSpeed()">
              <option value="0.85">0.85x</option>
              <option value="1" selected>1.0x</option>
              <option value="1.15">1.15x</option>
              <option value="1.25">1.25x</option>
            </select>
            <label style="font-size:12px;display:flex;align-items:center;gap:4px">
              <input type="checkbox" id="bibleAutoNext" checked /> انتقال تلقائي
            </label>
            <button class="btn-mauve" onclick="speakBibleChapterFallback()">قراءة صوتية بديلة</button>
          </div>
        </div>
        <audio id="bibleAudio" controls style="width:100%" onended="onBibleAudioEnded()"></audio>
        <div id="bibleAudioStatus" style="font-size:12px;color:var(--muted)"></div>
      </div>

      <div id="bibleText" style="display:grid;gap:4px"></div>
      <div id="bibleStudyBox" class="grid" style="grid-template-columns:1fr;gap:10px"></div>
    </section>

    <!-- AGPEYA TAB -->
    <section id="tab-agpeya" class="panel hidden">
      <div class="banner-row">
        <div>
          <strong style="font-size:19px" id="agpeyaPageTitle">الأجبية المقدسة — كتاب السواعي</strong>
          <div id="agpeyaHourSub" style="font-size:13px;color:var(--muted);margin-top:4px"></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn-teal" onclick="speakAgpeya()" id="agpeyaSpeakBtn">استماع للصلاة</button>
          <button class="btn-gold" onclick="tapKyrie()" id="agpeyaKyrieBtn">كيرياليسون (0 / 41)</button>
        </div>
      </div>
      <div id="agpeyaHoursGrid" class="filters"></div>
      <div id="agpeyaContent" style="display:grid;gap:12px"></div>
    </section>

    <!-- LIBRARY TAB (Synaxarium + Films + Hymns + Sermons) -->
    <section id="tab-library" class="panel hidden">
      <div class="filters">
        <button class="btn-teal" id="libBtn-synaxarium" onclick="showLibSub('synaxarium')">السنكسار اليومي</button>
        <button class="btn-outline" id="libBtn-films" onclick="showLibSub('films')">الأفلام المسيحية</button>
        <button class="btn-outline" id="libBtn-hymns" onclick="showLibSub('hymns')">الترانيم والألحان</button>
        <button class="btn-outline" id="libBtn-sermons" onclick="showLibSub('sermons')">العظات والقداسات</button>
      </div>

      <div id="lib-synaxarium" class="grid" style="grid-template-columns:1fr;gap:12px">
        <div class="banner-row">
          <div>
            <strong style="font-size:18px">السنكسار اليومي — سير القديسين والشهداء</strong>
            <div id="synCopticTitle" style="font-size:14px;font-weight:800;color:var(--teal);margin-top:4px"></div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="btn-outline" onclick="shiftSynDate(-1)">اليوم السابق</button>
            <button class="btn-teal" onclick="setSynToday()">اليوم</button>
            <button class="btn-outline" onclick="shiftSynDate(1)">اليوم التالي</button>
            <button class="btn-mauve" onclick="speakSynaxarium()" id="synSpeakBtn">استمع للسنكسار</button>
          </div>
        </div>
        <div class="filters">
          <input type="date" id="synDateInput" class="input" onchange="onSynGregorianPick()" />
          <select id="synCopticMonth" class="input" onchange="onSynCopticPick()"></select>
          <select id="synCopticDay" class="input" onchange="onSynCopticPick()"></select>
        </div>
        <div id="synStories" style="display:grid;gap:12px"></div>
      </div>

      <div id="lib-films" class="grid hidden" style="grid-template-columns:1fr;gap:14px">
        <div id="filmPlayerBox" class="player-wrap hidden">
          <video id="filmVideo" controls playsinline></video>
          <div class="controls-bar">
            <strong id="filmNowTitle"></strong>
            <button class="btn-outline" style="color:#fff;border-color:#334155" onclick="closeFilmPlayer()">إغلاق</button>
          </div>
        </div>
        <div id="filmsGrid" class="grid-wide"></div>
      </div>

      <div id="lib-hymns" class="grid hidden" style="grid-template-columns:1fr;gap:12px">
        <div id="hymnsGrid" class="grid-wide"></div>
      </div>

      <div id="lib-sermons" class="grid hidden" style="grid-template-columns:1fr;gap:12px">
        <div id="sermonsGrid" class="grid-wide"></div>
      </div>
    </section>

    <!-- SETTINGS TAB -->
    <section id="tab-settings" class="panel hidden">
      <strong style="font-size:19px" id="settingsTitle">إعدادات شيري تي في</strong>
      <div class="story-card">
        <div class="banner-row">
          <div>
            <strong id="setLangLbl">لغة التطبيق (عربي / إنجليزي)</strong>
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn-teal" onclick="setLanguage('ar')">العربية</button>
            <button class="btn-outline" onclick="setLanguage('en')">English</button>
          </div>
        </div>
      </div>
      <div class="story-card">
        <div class="banner-row">
          <div>
            <strong id="setThemeLbl">المظهر (فاتح / داكن)</strong>
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn-outline" onclick="document.body.classList.remove('dark')">الوضع الفاتح</button>
            <button class="btn-teal" onclick="document.body.classList.add('dark')">الوضع الداكن</button>
          </div>
        </div>
      </div>
      <div class="story-card">
        <div class="banner-row">
          <div>
            <strong id="setLogoLbl">شعار شيري تي في</strong>
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn-teal" onclick="setLogoVariant('en')">Sheri TV (إنجليزي)</button>
            <button class="btn-outline" onclick="setLogoVariant('emblem')">شعار الصليب</button>
          </div>
        </div>
      </div>
    </section>
  </main>

  <nav class="bottom-switcher" aria-label="Bottom Navigation">
    <div class="bottom-switcher-inner">
      <button class="active" data-tab="tv" onclick="showTab('tv')"><span class="ico">📺</span><span class="lbl" id="bnav-tv">القنوات</span></button>
      <button data-tab="radio" onclick="showTab('radio')"><span class="ico">📻</span><span class="lbl" id="bnav-radio">الراديو</span></button>
      <button data-tab="bible" onclick="showTab('bible')"><span class="ico">📖</span><span class="lbl" id="bnav-bible">الكتاب</span></button>
      <button data-tab="agpeya" onclick="showTab('agpeya')"><span class="ico">🕯️</span><span class="lbl" id="bnav-agpeya">الأجبية</span></button>
      <button data-tab="library" onclick="showTab('library')"><span class="ico">📜</span><span class="lbl" id="bnav-library">المكتبة</span></button>
      <button data-tab="settings" onclick="showTab('settings')"><span class="ico">⚙️</span><span class="lbl" id="bnav-settings">الإعدادات</span></button>
    </div>
  </nav>

  <footer>شيري تي في (Sheri TV) · النسخة الكاملة المحفوظة بالصور وجميع المحتويات · إعداد وتقديم: الشماس عماد ميخائيل</footer>

  <script>
    const DATA = ${safeJson(bundlePayload)};
    let lang = DATA.settings?.language || 'ar';
    let logoVariant = DATA.settings?.logoVariant || 'en';
    let showAllTv = false;
    let activeTvId = DATA.tvChannels[0]?.id || '';
    let activeRadioId = '';
    let favs = new Set(DATA.favorites || []);
    let activeAgpeyaHourId = 'prime';
    let agpeyaKyrie = 0;
    let isSpeakingAgpeya = false;
    let tvHls = null, radioHls = null;
    let synDate = new Date();
    let currentSynStories = [];
    let isSpeakingSyn = false;

    function resolveLogoSrc() {
      if (logoVariant === 'emblem') return DATA.logos.emblem || DATA.logos.en;
      if (logoVariant === 'auto') return lang === 'en' ? (DATA.logos.en || DATA.logos.emblem) : (DATA.logos.emblem || DATA.logos.en);
      return DATA.logos.en || DATA.logos.emblem;
    }

    function applyBranding() {
      const src = resolveLogoSrc();
      const hl = document.getElementById('headerLogo');
      const bl = document.getElementById('bannerLogo');
      if (hl && src) hl.src = src;
      if (bl && src) bl.src = src;
    }

    function setLogoVariant(v) {
      logoVariant = v;
      applyBranding();
    }

    function toggleTheme() {
      document.body.classList.toggle('dark');
    }

    function setLanguage(nextLang) {
      lang = nextLang;
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.getElementById('brandTitle').textContent = lang === 'ar' ? 'شيري تي في' : 'Sheri TV';
      const labels = lang === 'ar'
        ? { tv: 'القنوات', radio: 'الراديو', bible: 'الكتاب', agpeya: 'الأجبية', library: 'المكتبة', settings: 'الإعدادات' }
        : { tv: 'Channels', radio: 'Radio', bible: 'Bible', agpeya: 'Agpeya', library: 'Library', settings: 'Settings' };
      Object.keys(labels).forEach(k => {
        const n = document.getElementById('nav-' + k);
        const bn = document.getElementById('bnav-' + k);
        if (n) n.textContent = labels[k];
        if (bn) bn.textContent = labels[k];
      });
      const libLabels = lang === 'ar'
        ? { synaxarium: 'السنكسار اليومي', films: 'الأفلام المسيحية', hymns: 'الترانيم والألحان', sermons: 'العظات والقداسات' }
        : { synaxarium: 'Daily Synaxarium', films: 'Christian Films', hymns: 'Hymns & Chants', sermons: 'Sermons & Liturgies' };
      Object.keys(libLabels).forEach(k => {
        const lb = document.getElementById('libBtn-' + k);
        if (lb) lb.textContent = libLabels[k];
      });
      document.getElementById('openAgpeyaBtn').textContent = lang === 'ar' ? 'فتح الأجبية المقدسة' : 'Open Holy Agpeya';
      document.getElementById('openSettingsBtn').textContent = lang === 'ar' ? 'الإعدادات' : 'Settings';
      document.getElementById('openSynBtn').textContent = lang === 'ar' ? 'قراءة السنكسار اليومي' : 'Open Synaxarium';
      document.getElementById('themeBtn').textContent = document.body.classList.contains('dark')
        ? (lang === 'ar' ? 'الوضع الفاتح' : 'Light Mode')
        : (lang === 'ar' ? 'الوضع الداكن' : 'Dark Mode');
      document.getElementById('settingsTitle').textContent = lang === 'ar' ? 'إعدادات شيري تي في' : 'Sheri TV Settings';
      document.getElementById('setLangLbl').textContent = lang === 'ar' ? 'لغة التطبيق (عربي / إنجليزي)' : 'App Language (Arabic / English)';
      document.getElementById('setThemeLbl').textContent = lang === 'ar' ? 'المظهر (فاتح / داكن)' : 'Theme (Light / Dark)';
      document.getElementById('setLogoLbl').textContent = lang === 'ar' ? 'شعار شيري تي في' : 'Sheri TV Logo';
      document.getElementById('agpeyaSpeakBtn').textContent = lang === 'ar' ? 'استماع للصلاة' : 'Listen Prayer';
      document.getElementById('synSpeakBtn').textContent = lang === 'ar' ? 'استمع للسنكسار' : 'Listen Synaxarium';
      applyBranding();
      renderTvGrid();
      renderRadioGrid();
      renderAgpeya();
      renderSynaxarium();
      renderFilms();
      renderHymns();
      renderSermons();
      loadBibleChapter();
    }

    function toggleLanguage() {
      setLanguage(lang === 'ar' ? 'en' : 'ar');
    }

    function showTab(name) {
      ['tv','radio','bible','agpeya','library','settings'].forEach(t => {
        document.getElementById('tab-' + t).classList.toggle('hidden', t !== name);
      });
      document.querySelectorAll('[data-tab]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === name);
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function toggleFav(id, e) {
      if (e) e.stopPropagation();
      if (favs.has(id)) favs.delete(id);
      else favs.add(id);
      renderTvGrid();
      renderRadioGrid();
    }

    function renderTvGrid() {
      const search = (document.getElementById('tvSearch').value || '').trim().toLowerCase();
      const cat = document.getElementById('tvCategory').value;
      const filtered = DATA.tvChannels.filter(ch => {
        if (cat === 'favorites' && !favs.has(ch.id)) return false;
        else if (cat !== 'all' && cat !== 'favorites' && ch.category !== cat) return false;
        if (!search) return true;
        return (ch.nameAr + ' ' + ch.nameEn + ' ' + ch.countryAr).toLowerCase().includes(search);
      });
      const visible = (showAllTv || search || cat !== 'all') ? filtered : filtered.slice(0, 18);
      document.getElementById('tvMoreLabel').textContent = showAllTv
        ? (lang === 'ar' ? 'إخفاء القنوات الإضافية' : 'Show Fewer Channels')
        : (lang === 'ar' ? 'عرض المزيد من القنوات' : 'Show More Channels');
      document.getElementById('tvMoreCount').textContent = visible.length + ' / ' + filtered.length;

      const grid = document.getElementById('tvGrid');
      grid.innerHTML = '';
      visible.forEach(ch => {
        const b = document.createElement('button');
        b.className = 'card' + (ch.id === activeTvId ? ' active' : '');
        b.onclick = () => playTv(ch);

        const fav = document.createElement('button');
        fav.className = 'fav-btn' + (favs.has(ch.id) ? ' on' : '');
        fav.textContent = favs.has(ch.id) ? '★' : '☆';
        fav.onclick = (ev) => toggleFav(ch.id, ev);

        const box = document.createElement('div');
        box.className = 'logo-box' + (ch.logoUrl ? ' has-img' : '');
        if (!ch.logoUrl) box.style.background = ch.accentHex || '#0D5C63';
        if (ch.logoUrl) {
          const img = document.createElement('img');
          img.src = ch.logoUrl;
          img.alt = ch.nameEn;
          box.appendChild(img);
        } else {
          box.textContent = ch.shortCode;
        }

        const body = document.createElement('div');
        body.className = 'card-body';
        const t = document.createElement('div');
        t.className = 'card-title';
        t.textContent = lang === 'ar' ? ch.nameAr : ch.nameEn;
        const m = document.createElement('div');
        m.className = 'card-meta';
        m.textContent = (lang === 'ar' ? ch.countryAr : ch.countryEn) + ' · ' + (ch.streamUrl ? ch.quality : (lang === 'ar' ? 'بوابة' : 'Portal'));
        body.append(t, m);
        b.append(fav, box, body);
        grid.appendChild(b);
      });
    }

    function toggleTvMore() { showAllTv = !showAllTv; renderTvGrid(); }

    function playTv(ch) {
      activeTvId = ch.id;
      document.getElementById('tvNowTitle').textContent = lang === 'ar' ? ch.nameAr : ch.nameEn;
      document.getElementById('tvNowStatus').textContent = ch.streamUrl ? 'LIVE' : '';
      renderTvGrid();

      const portalBox = document.getElementById('tvPortalBox');
      if (!ch.streamUrl && ch.webPortalUrl) {
        portalBox.classList.remove('hidden');
        document.getElementById('tvPortalText').textContent = lang === 'ar'
          ? 'هذه القناة تبث عبر موقعها الرسمي:'
          : 'This channel streams via its official portal:';
        document.getElementById('tvPortalLink').href = ch.webPortalUrl;
      } else {
        portalBox.classList.add('hidden');
      }

      const v = document.getElementById('tvVideo');
      if (tvHls) { tvHls.destroy(); tvHls = null; }
      if (!ch.streamUrl) {
        v.removeAttribute('src'); v.load(); return;
      }
      if (ch.streamUrl.includes('.m3u8') && window.Hls && Hls.isSupported()) {
        tvHls = new Hls();
        tvHls.loadSource(ch.streamUrl);
        tvHls.attachMedia(v);
        tvHls.on(Hls.Events.MANIFEST_PARSED, () => v.play().catch(() => {}));
      } else {
        v.src = ch.streamUrl;
        v.play().catch(() => {});
      }
    }

    function toggleTvPlay() { const v = document.getElementById('tvVideo'); if (v.paused) v.play().catch(() => {}); else v.pause(); }
    function toggleTvMute() { const v = document.getElementById('tvVideo'); v.muted = !v.muted; }
    function toggleTvFit() { document.getElementById('tvVideo').classList.toggle('cover'); }
    function fullscreenTv() { document.getElementById('tvVideo').requestFullscreen?.(); }

    function renderRadioGrid() {
      const grid = document.getElementById('radioGrid');
      grid.innerHTML = '';
      DATA.radioStations.forEach(st => {
        const b = document.createElement('button');
        b.className = 'card' + (st.id === activeRadioId ? ' active' : '');
        b.onclick = () => playRadio(st);

        const box = document.createElement('div');
        box.className = 'logo-box' + (st.logoUrl ? ' has-img' : '');
        if (!st.logoUrl) box.style.background = st.accentHex || '#6B4C7B';
        if (st.logoUrl) {
          const img = document.createElement('img');
          img.src = st.logoUrl;
          img.alt = st.nameEn;
          box.appendChild(img);
        } else {
          box.textContent = st.shortCode;
        }

        const body = document.createElement('div');
        body.className = 'card-body';
        const t = document.createElement('div');
        t.className = 'card-title';
        t.textContent = lang === 'ar' ? st.nameAr : st.nameEn;
        const m = document.createElement('div');
        m.className = 'card-meta';
        m.textContent = (lang === 'ar' ? st.countryAr : st.countryEn) + ' · ' + st.bitrate;
        body.append(t, m);
        b.append(box, body);
        grid.appendChild(b);
      });
    }

    function playRadio(st) {
      activeRadioId = st.id;
      document.getElementById('radioNowTitle').textContent = lang === 'ar' ? st.nameAr : st.nameEn;
      document.getElementById('radioNowSub').textContent = lang === 'ar' ? st.descriptionAr : st.descriptionEn;
      renderRadioGrid();

      const a = document.getElementById('radioAudio');
      if (radioHls) { radioHls.destroy(); radioHls = null; }
      let url = st.streamUrl;
      if (url.startsWith('bible-radio://')) {
        url = url.includes('psalms')
          ? 'https://audio.bible.helloao.org/api/arb_vdv/PSA/23/audio/wordproject.mp3'
          : 'https://audio.bible.helloao.org/api/arb_vdv/JHN/1/audio/wordproject.mp3';
      }
      if (url.includes('.m3u8') && window.Hls && Hls.isSupported()) {
        radioHls = new Hls();
        radioHls.loadSource(url);
        radioHls.attachMedia(a);
        radioHls.on(Hls.Events.MANIFEST_PARSED, () => a.play().catch(() => {}));
      } else {
        a.src = url;
        a.play().catch(() => {});
      }
    }

    function stopRadio() {
      const a = document.getElementById('radioAudio');
      a.pause();
    }

    function renderAgpeya() {
      const hours = DATA.agpeyaHours || [];
      const activeHour = hours.find(h => h.id === activeAgpeyaHourId) || hours[0];
      if (!activeHour) return;
      document.getElementById('agpeyaBannerMeta').textContent =
        (lang === 'ar' ? 'الأجبية المقدسة · ' + activeHour.timeAr : 'Holy Agpeya · ' + activeHour.timeEn);
      document.getElementById('agpeyaBannerTitle').textContent =
        (lang === 'ar' ? activeHour.titleAr : activeHour.titleEn);
      document.getElementById('agpeyaPageTitle').textContent =
        lang === 'ar' ? 'الأجبية المقدسة — صلوات السواعي' : 'The Holy Agpeya — Book of Hours';
      document.getElementById('agpeyaHourSub').textContent =
        lang === 'ar' ? activeHour.themeAr : activeHour.themeEn;
      document.getElementById('agpeyaKyrieBtn').textContent =
        (lang === 'ar' ? 'كيرياليسون (' + agpeyaKyrie + ' / 41)' : 'Kyrie Eleison (' + agpeyaKyrie + ' / 41)');

      const grid = document.getElementById('agpeyaHoursGrid');
      grid.innerHTML = '';
      hours.forEach(h => {
        const b = document.createElement('button');
        b.className = h.id === activeHour.id ? 'btn-teal' : 'btn-outline';
        b.textContent = lang === 'ar' ? h.titleAr : h.titleEn;
        b.onclick = () => { activeAgpeyaHourId = h.id; agpeyaKyrie = 0; renderAgpeya(); };
        grid.appendChild(b);
      });

      const box = document.getElementById('agpeyaContent');
      box.innerHTML = '';

      const addBlock = (heading, paragraphs) => {
        const card = document.createElement('div');
        card.className = 'story-card';
        const h = document.createElement('h3');
        h.textContent = heading;
        card.appendChild(h);
        (paragraphs || []).forEach(txt => {
          const p = document.createElement('p');
          p.textContent = txt;
          card.appendChild(p);
        });
        box.appendChild(card);
      };

      addBlock(
        lang === 'ar' ? 'أبانا الذي والمقدمة' : 'Our Father & Opening',
        [...(lang === 'ar' ? DATA.agpeyaOpening.lordsPrayerAr : DATA.agpeyaOpening.lordsPrayerEn), ...(lang === 'ar' ? activeHour.openingAr : activeHour.openingEn)]
      );
      activeHour.psalms.forEach(ps => {
        addBlock(lang === 'ar' ? ps.titleAr : ps.titleEn, lang === 'ar' ? ps.versesAr : ps.versesEn);
      });
      addBlock(
        (lang === 'ar' ? 'الإنجيل المقدس · ' + activeHour.gospelRefAr : 'Holy Gospel · ' + activeHour.gospelRefEn),
        lang === 'ar' ? activeHour.gospelAr : activeHour.gospelEn
      );
      addBlock(
        lang === 'ar' ? 'القطع والتحليل' : 'Litanies & Absolution',
        [...(lang === 'ar' ? activeHour.litaniesAr : activeHour.litaniesEn), ...(lang === 'ar' ? activeHour.absolutionAr : activeHour.absolutionEn)]
      );
    }
    function tapKyrie() {
      agpeyaKyrie = agpeyaKyrie < 41 ? agpeyaKyrie + 1 : 0;
      document.getElementById('agpeyaKyrieBtn').textContent =
        (lang === 'ar' ? 'كيرياليسون (' + agpeyaKyrie + ' / 41)' : 'Kyrie Eleison (' + agpeyaKyrie + ' / 41)');
    }
    function speakAgpeya() {
      if (!('speechSynthesis' in window)) return;
      if (isSpeakingAgpeya) { window.speechSynthesis.cancel(); isSpeakingAgpeya = false; return; }
      window.speechSynthesis.cancel();
      const txt = document.getElementById('agpeyaContent').textContent || '';
      const u = new SpeechSynthesisUtterance(txt.slice(0, 4000));
      u.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
      u.onend = () => { isSpeakingAgpeya = false; };
      isSpeakingAgpeya = true;
      window.speechSynthesis.speak(u);
    }

    // Coptic Calendar & Synaxarium
    function gregorianToJdn(y, m, d) {
      const a = Math.floor((14 - m) / 12);
      const yy = y + 4800 - a;
      const mm = m + 12 * a - 3;
      return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
    }
    function getCopticInfo(date) {
      const jdn = gregorianToJdn(date.getFullYear(), date.getMonth() + 1, date.getDate());
      const EPOCH = 1825030;
      const diff = jdn - EPOCH;
      const year = Math.floor((4 * diff + 1463) / 1461);
      const yStart = EPOCH + 365 * (year - 1) + Math.floor((year - 1) / 4);
      const doy = jdn - yStart;
      const month = Math.floor(doy / 30) + 1;
      const day = (doy % 30) + 1;
      const meta = DATA.copticMonths[month - 1] || DATA.copticMonths[0];
      return {
        year, month, day,
        monthAr: meta.ar, monthEn: meta.en,
        formattedAr: day + ' ' + meta.ar + ' ' + year + ' ش',
        formattedEn: day + ' ' + meta.en + ' ' + year + ' A.M.',
        key: month + '-' + day
      };
    }
    function copticToGregorian(cYear, month, day) {
      const EPOCH = 1825030;
      const jdn = EPOCH + 365 * (cYear - 1) + Math.floor((cYear - 1) / 4) + (month - 1) * 30 + (day - 1);
      const f = jdn + 1401 + Math.floor((Math.floor((4 * jdn + 274277) / 146097) * 3) / 4) - 38;
      const e = 4 * f + 3;
      const g = Math.floor((e % 1461) / 4);
      const h = 5 * g + 2;
      const gd = Math.floor((h % 153) / 5) + 1;
      const gm = ((Math.floor(h / 153) + 2) % 12) + 1;
      const gy = Math.floor(e / 1461) - 4716 + Math.floor((12 + 2 - gm) / 12);
      return new Date(gy, gm - 1, gd);
    }
    function isoLocal(d) {
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    function stripSafeText(rawHtml) {
      if (!rawHtml) return [];
      const doc = new DOMParser().parseFromString(rawHtml.replace(/<br\\s*\\/?>/gi, '\\n').replace(/<\\/p>/gi, '\\n'), 'text/html');
      return (doc.body.textContent || '').split(/\\n+/).map(s => s.trim()).filter(Boolean);
    }
    function shiftSynDate(delta) { synDate = new Date(synDate.getFullYear(), synDate.getMonth(), synDate.getDate() + delta); renderSynaxarium(); }
    function setSynToday() { synDate = new Date(); renderSynaxarium(); }
    function onSynGregorianPick() {
      const val = document.getElementById('synDateInput').value;
      if (/^\\d{4}-\\d{2}-\\d{2}$/.test(val)) {
        const [y,m,d] = val.split('-').map(Number);
        synDate = new Date(y, m - 1, d);
        renderSynaxarium();
      }
    }
    function onSynCopticPick() {
      const info = getCopticInfo(synDate);
      const m = Number(document.getElementById('synCopticMonth').value);
      let d = Number(document.getElementById('synCopticDay').value);
      if (m === 13 && d > 6) d = 5;
      synDate = copticToGregorian(info.year, m, d);
      renderSynaxarium();
    }
    async function renderSynaxarium() {
      const info = getCopticInfo(synDate);
      document.getElementById('synDateInput').value = isoLocal(synDate);
      document.getElementById('synCopticMonth').value = String(info.month);
      document.getElementById('synCopticDay').value = String(info.day);
      document.getElementById('synCopticTitle').textContent = (lang === 'ar' ? info.formattedAr : info.formattedEn);

      const fallbackEntry = DATA.offlineSynaxarium[info.key];
      const fallbackStories = fallbackEntry
        ? (lang === 'ar' ? fallbackEntry.storiesAr : fallbackEntry.storiesEn)
        : [{
            id: 'syn-' + info.key,
            title: lang === 'ar' ? 'تذكار قديسي يوم ' + info.formattedAr : 'Saints of ' + info.formattedEn,
            paragraphs: [lang === 'ar'
              ? 'تذكار الآباء القديسين والشهداء في ' + info.formattedAr + '. عند الاتصال بالإنترنت يتم تحميل النص الكامل تلقائياً.'
              : 'Commemoration of the Saints on ' + info.formattedEn + '. Connect online for the full Katameros narrative.']
          }];
      drawSynStories(fallbackStories);

      const todayBanner = getCopticInfo(new Date());
      document.getElementById('bannerSynDate').textContent = (lang === 'ar' ? 'السنكسار اليومي · ' + todayBanner.formattedAr : 'Daily Synaxarium · ' + todayBanner.formattedEn);
      const todayFallback = DATA.offlineSynaxarium[todayBanner.key];
      document.getElementById('bannerSynTitle').textContent = todayFallback
        ? (lang === 'ar' ? todayFallback.storiesAr[0].title : todayFallback.storiesEn[0].title)
        : (lang === 'ar' ? 'تذكار قديسي يوم ' + todayBanner.formattedAr : 'Saints of ' + todayBanner.formattedEn);

      try {
        const dd = String(synDate.getDate()).padStart(2, '0');
        const mm = String(synDate.getMonth() + 1).padStart(2, '0');
        const yyyy = String(synDate.getFullYear());
        const lid = lang === 'ar' ? 3 : 2;
        const r = await fetch('https://api.katameros.app/readings/gregorian/' + dd + '-' + mm + '-' + yyyy + '?languageId=' + lid);
        if (!r.ok) return;
        const json = await r.json();
        const lit = (json.sections || []).find(s => s.id === 3) || (json.sections || [])[2];
        const synSub = (lit?.subSections || []).find(sub => sub.id === 10);
        const liveStories = (synSub?.readings || [])
          .filter(x => x.title || x.html)
          .map((x, idx) => ({
            id: String(x.storyId || idx),
            title: (x.title || '').trim(),
            paragraphs: stripSafeText(x.html || '')
          }));
        if (liveStories.length) {
          drawSynStories(liveStories);
          if (isoLocal(synDate) === isoLocal(new Date())) {
            document.getElementById('bannerSynTitle').textContent = liveStories[0].title;
          }
        }
      } catch {
        // offline fallback stays visible
      }
    }
    function drawSynStories(stories) {
      currentSynStories = stories;
      const box = document.getElementById('synStories');
      box.innerHTML = '';
      stories.forEach((st, idx) => {
        const card = document.createElement('div');
        card.className = 'story-card';
        const h = document.createElement('h3');
        h.textContent = (idx + 1) + '. ' + st.title;
        card.appendChild(h);
        (st.paragraphs || []).forEach(pText => {
          const p = document.createElement('p');
          p.textContent = pText;
          card.appendChild(p);
        });
        box.appendChild(card);
      });
    }
    function speakSynaxarium() {
      if (!('speechSynthesis' in window)) return;
      if (isSpeakingSyn) { window.speechSynthesis.cancel(); isSpeakingSyn = false; return; }
      window.speechSynthesis.cancel();
      const text = currentSynStories.map(s => s.title + '. ' + (s.paragraphs || []).join(' ')).join(' ');
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
      u.onend = () => { isSpeakingSyn = false; };
      isSpeakingSyn = true;
      window.speechSynthesis.speak(u);
    }

    // Study Bible + Adel Nasohi Audio
    function resolveBibleAudioUrl(bookId, ch) {
      const tpl = (DATA.settings?.customAudioBaseUrl || '').trim();
      const book = DATA.bibleBooks.find(b => b.id === bookId);
      if (tpl) {
        return tpl
          .replace(/\\{book\\}/gi, bookId)
          .replace(/\\{bookOrder\\}/gi, String(book?.order || 1))
          .replace(/\\{chapter\\}/gi, String(ch))
          .replace(/\\{chapter3\\}/gi, String(ch).padStart(3, '0'));
      }
      return 'https://audio.bible.helloao.org/api/arb_vdv/' + bookId + '/' + ch + '/audio/wordproject.mp3';
    }
    function onBookChange() {
      document.getElementById('bibleChapter').value = '1';
      loadBibleChapter();
    }
    function stepBibleChapter(d) {
      const bookId = document.getElementById('bibleBook').value;
      const book = DATA.bibleBooks.find(b => b.id === bookId);
      const max = book?.numberOfChapters || 1;
      const cur = Number(document.getElementById('bibleChapter').value) || 1;
      const next = Math.max(1, Math.min(max, cur + d));
      document.getElementById('bibleChapter').value = String(next);
      loadBibleChapter();
    }
    function seekBible(sec) {
      const a = document.getElementById('bibleAudio');
      if (a.duration) a.currentTime = Math.max(0, Math.min(a.duration, a.currentTime + sec));
    }
    function setBibleSpeed() {
      document.getElementById('bibleAudio').playbackRate = Number(document.getElementById('bibleSpeed').value) || 1;
    }
    function onBibleAudioEnded() {
      if (document.getElementById('bibleAutoNext').checked) {
        stepBibleChapter(1);
        setTimeout(() => { document.getElementById('bibleAudio').play().catch(() => {}); }, 400);
      }
    }
    function loadBibleChapter() {
      const tr = document.getElementById('bibleTranslation').value;
      const bookId = document.getElementById('bibleBook').value;
      const book = DATA.bibleBooks.find(b => b.id === bookId);
      const ch = Math.max(1, Math.min(book?.numberOfChapters || 1, Number(document.getElementById('bibleChapter').value) || 1));
      document.getElementById('bibleChapter').value = String(ch);

      const sum = DATA.chapterSummaries[bookId];
      document.getElementById('bibleBookSummary').textContent = sum ? (lang === 'ar' ? sum.ar : sum.en) : '';

      const audioEl = document.getElementById('bibleAudio');
      audioEl.src = resolveBibleAudioUrl(bookId, ch);
      audioEl.playbackRate = Number(document.getElementById('bibleSpeed').value) || 1;
      document.getElementById('bibleAudioStatus').textContent =
        (lang === 'ar' ? 'الصوت الدراسي للدكتور عادل نصحي — ' + (book?.name || bookId) + ' ' + ch : 'Adel Nasohi Audio — ' + (book?.englishName || bookId) + ' ' + ch);

      const textBox = document.getElementById('bibleText');
      textBox.textContent = lang === 'ar' ? 'جاري تحميل الأصحاح...' : 'Loading chapter...';

      fetch('https://bible.helloao.org/api/' + tr + '/' + bookId + '/' + ch + '.json')
        .then(r => r.json())
        .then(d => {
          textBox.innerHTML = '';
          const hlSet = new Set((DATA.userHighlights || []).map(h => h.key));
          const verses = (d.chapter?.content || []).filter(x => x.type === 'verse');
          verses.forEach(v => {
            const p = document.createElement('div');
            const key = bookId + ':' + ch + ':' + v.number;
            p.className = 'verse-row' + (hlSet.has(key) ? ' hl' : '');
            const num = document.createElement('span');
            num.className = 'verse-num';
            num.textContent = String(v.number);
            const txt = document.createTextNode(
              Array.isArray(v.content) ? v.content.map(c => typeof c === 'string' ? c : (c.text || '')).join('') : ''
            );
            p.append(num, txt);
            textBox.appendChild(p);
          });
        })
        .catch(() => {
          textBox.textContent = lang === 'ar' ? 'تحقق من اتصال الإنترنت لقراءة النص.' : 'Internet connection required to fetch full Bible chapter text.';
        });

      const studyBox = document.getElementById('bibleStudyBox');
      studyBox.innerHTML = '';
      const notes = DATA.studyNotes.filter(n => n.bookId === bookId && n.chapter === ch);
      notes.forEach(n => {
        const card = document.createElement('div');
        card.className = 'story-card';
        const h = document.createElement('h3');
        h.textContent = lang === 'ar' ? n.titleAr : n.titleEn;
        const p = document.createElement('p');
        p.textContent = lang === 'ar' ? n.commentaryAr : n.commentaryEn;
        card.append(h, p);
        studyBox.appendChild(card);
      });
    }
    function speakBibleChapterFallback() {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const txt = document.getElementById('bibleText').textContent || '';
      const u = new SpeechSynthesisUtterance(txt.slice(0, 3500));
      u.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
      window.speechSynthesis.speak(u);
    }

    // Specialized Library
    function showLibSub(sub) {
      ['synaxarium','films','hymns','sermons'].forEach(s => {
        document.getElementById('lib-' + s).classList.toggle('hidden', s !== sub);
        document.getElementById('libBtn-' + s).className = s === sub ? 'btn-teal' : 'btn-outline';
      });
    }
    function renderFilms() {
      const grid = document.getElementById('filmsGrid');
      grid.innerHTML = '';
      DATA.films.forEach(f => {
        const card = document.createElement('div');
        card.className = 'card';
        if (f.posterUrl) {
          const img = document.createElement('img');
          img.className = 'poster';
          img.src = f.posterUrl;
          img.alt = f.titleEn;
          card.appendChild(img);
        }
        const body = document.createElement('div');
        body.className = 'card-body';
        const title = document.createElement('div');
        title.className = 'card-title';
        title.textContent = lang === 'ar' ? f.titleAr : f.titleEn;
        const meta = document.createElement('div');
        meta.className = 'card-meta';
        meta.textContent = (lang === 'ar' ? f.categoryAr : f.categoryEn) + ' · ' + f.duration;
        const syn = document.createElement('div');
        syn.style.fontSize = '12px';
        syn.style.margin = '6px 0';
        syn.textContent = lang === 'ar' ? f.synopsisAr : f.synopsisEn;
        body.append(title, meta, syn);
        if (f.videoUrl) {
          const btn = document.createElement('button');
          btn.className = 'btn-teal';
          btn.textContent = lang === 'ar' ? 'مشاهدة الفيلم' : 'Watch Film';
          btn.onclick = () => {
            document.getElementById('filmPlayerBox').classList.remove('hidden');
            document.getElementById('filmNowTitle').textContent = lang === 'ar' ? f.titleAr : f.titleEn;
            const fv = document.getElementById('filmVideo');
            fv.src = f.videoUrl;
            fv.play().catch(() => {});
          };
          body.appendChild(btn);
        }
        card.appendChild(body);
        grid.appendChild(card);
      });
    }
    function closeFilmPlayer() {
      const fv = document.getElementById('filmVideo');
      fv.pause();
      document.getElementById('filmPlayerBox').classList.add('hidden');
    }
    function renderHymns() {
      const grid = document.getElementById('hymnsGrid');
      grid.innerHTML = '';
      DATA.hymns.forEach(h => {
        const card = document.createElement('div');
        card.className = 'story-card';
        const title = document.createElement('h3');
        title.textContent = lang === 'ar' ? h.titleAr : h.titleEn;
        const meta = document.createElement('div');
        meta.style.fontSize = '12px';
        meta.style.color = 'var(--muted)';
        meta.textContent = (lang === 'ar' ? h.singerAr : h.singerEn) + ' · ' + h.duration;
        card.append(title, meta);
        (lang === 'ar' ? h.lyricsAr : h.lyricsEn).forEach(line => {
          const p = document.createElement('p');
          p.textContent = line;
          card.appendChild(p);
        });
        const btn = document.createElement('button');
        btn.className = 'btn-mauve';
        btn.style.justifySelf = 'start';
        btn.textContent = lang === 'ar' ? 'استماع للترنيمة' : 'Listen Hymn';
        btn.onclick = () => {
          if (!('speechSynthesis' in window)) return;
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance((lang === 'ar' ? h.lyricsAr : h.lyricsEn).join('. '));
          u.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
          window.speechSynthesis.speak(u);
        };
        card.appendChild(btn);
        grid.appendChild(card);
      });
    }
    function renderSermons() {
      const grid = document.getElementById('sermonsGrid');
      grid.innerHTML = '';
      DATA.sermons.forEach(s => {
        const card = document.createElement('div');
        card.className = 'story-card';
        const title = document.createElement('h3');
        title.textContent = lang === 'ar' ? s.titleAr : s.titleEn;
        const meta = document.createElement('div');
        meta.style.fontSize = '12px';
        meta.style.color = 'var(--muted)';
        meta.textContent = (lang === 'ar' ? s.speakerAr : s.speakerEn) + ' · ' + (lang === 'ar' ? s.scriptureRefAr : s.scriptureRefEn);
        const sum = document.createElement('p');
        sum.textContent = lang === 'ar' ? s.summaryAr : s.summaryEn;
        const quote = document.createElement('p');
        quote.style.fontWeight = '800';
        quote.style.color = 'var(--gold)';
        quote.textContent = '«' + (lang === 'ar' ? s.keyQuoteAr : s.keyQuoteEn) + '»';
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.gap = '8px';
        row.style.flexWrap = 'wrap';
        const listen = document.createElement('button');
        listen.className = 'btn-mauve';
        listen.textContent = lang === 'ar' ? 'استماع للعظة' : 'Listen';
        listen.onclick = () => {
          if (!('speechSynthesis' in window)) return;
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(lang === 'ar' ? s.audioTextAr : s.audioTextEn);
          u.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
          window.speechSynthesis.speak(u);
        };
        const bibleBtn = document.createElement('button');
        bibleBtn.className = 'btn-teal';
        bibleBtn.textContent = lang === 'ar' ? 'اقرأ الشاهد الكتابي' : 'Open Scripture';
        bibleBtn.onclick = () => {
          document.getElementById('bibleBook').value = s.scriptureBookId;
          document.getElementById('bibleChapter').value = String(s.scriptureChapter);
          showTab('bible');
          loadBibleChapter();
        };
        row.append(listen, bibleBtn);
        card.append(title, meta, sum, quote, row);
        grid.appendChild(card);
      });
    }

    // Bootstrap Selectors & Initial State
    (function init() {
      const trSel = document.getElementById('bibleTranslation');
      DATA.bibleTranslations.forEach(tr => {
        const o = document.createElement('option');
        o.value = tr.id;
        o.textContent = lang === 'ar' ? tr.nameAr : tr.nameEn;
        trSel.appendChild(o);
      });
      trSel.value = DATA.settings?.bibleTranslation || 'arb_vdv';

      const bookSel = document.getElementById('bibleBook');
      DATA.bibleBooks.forEach(b => {
        const o = document.createElement('option');
        o.value = b.id;
        o.textContent = b.name + ' (' + b.englishName + ')';
        bookSel.appendChild(o);
      });
      bookSel.value = 'JHN';

      const cMonthSel = document.getElementById('synCopticMonth');
      DATA.copticMonths.forEach(cm => {
        const o = document.createElement('option');
        o.value = String(cm.month);
        o.textContent = cm.ar + ' — ' + cm.en;
        cMonthSel.appendChild(o);
      });
      const cDaySel = document.getElementById('synCopticDay');
      for (let d = 1; d <= 30; d++) {
        const o = document.createElement('option');
        o.value = String(d);
        o.textContent = String(d);
        cDaySel.appendChild(o);
      }

      const hNow = new Date().getHours();
      if (hNow >= 4 && hNow < 8) activeAgpeyaHourId = 'prime';
      else if (hNow >= 8 && hNow < 11) activeAgpeyaHourId = 'terce';
      else if (hNow >= 11 && hNow < 14) activeAgpeyaHourId = 'sext';
      else if (hNow >= 14 && hNow < 17) activeAgpeyaHourId = 'none';
      else if (hNow >= 17 && hNow < 19) activeAgpeyaHourId = 'vespers';
      else if (hNow >= 19 && hNow < 22) activeAgpeyaHourId = 'compline';
      else activeAgpeyaHourId = 'midnight';

      setLanguage(lang);
      showLibSub('synaxarium');
      if (DATA.tvChannels[0]) playTv(DATA.tvChannels[0]);
    })();
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename || `Sheri-TV-Complete-App-${new Date().toISOString().slice(0, 10)}.html`;
  link.click();
  URL.revokeObjectURL(objectUrl);

  return { assetCount: Object.keys(assetsMap).length };
}

export const DownloadModal: React.FC<DownloadModalProps> = ({
  isOpen,
  onClose,
  settings,
  tvChannels,
  radioStations,
  films = CHRISTIAN_FILMS,
  hymns = CHRISTIAN_HYMNS,
  favorites = [],
  userNotes = [],
  userHighlights = [],
  onExportBackup,
}) => {
  const isAr = settings.language === 'ar';
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [downloadedMsg, setDownloadedMsg] = useState<string | null>(null);
  const [isBundlingApp, setIsBundlingApp] = useState(false);

  if (!isOpen) return null;

  const playableCount =
    tvChannels.filter((c) => c.streamUrl?.startsWith('http')).length +
    radioStations.filter((r) => r.streamUrl?.startsWith('http')).length;

  const handleInstallClick = async () => {
    const ok = await install();
    if (ok) {
      setDownloadedMsg(
        isAr ? 'تم تثبيت تطبيق شيري تي في على جهازك بنجاح.' : 'Sheri TV installed successfully.'
      );
    }
  };

  const handleDownloadStandaloneFile = async (customFilename?: string) => {
    setIsBundlingApp(true);
    setDownloadedMsg(null);
    try {
      const { assetCount } = await downloadStandaloneAppFile({
        settings,
        tvChannels,
        radioStations,
        films,
        hymns,
        favorites,
        userNotes,
        userHighlights,
        filename: customFilename,
      });
      setDownloadedMsg(
        customFilename === 'index.html'
          ? isAr
            ? `تم تجهيز ملف index.html الكامل (${assetCount} صورة مضمنة). اسحب الملف مباشرة إلى موقع Netlify Drop أو GitHub Pages لرفعه فوراً.`
            : `Ready! Upload index.html (${assetCount} embedded images) via drag & drop to Netlify Drop or GitHub Pages.`
          : isAr
          ? `تم حفظ التطبيق الكامل كملف واحد شاملاً جميع صور القنوات والشعارات (${assetCount} صورة مضمنة) والراديو والسنكسار والأجبية والكتاب المقدس والمكتبة.`
          : `Saved complete standalone Sheri TV HTML app with ${assetCount} embedded logos, Agpeya, Synaxarium, Bible, Radio, and Library.`
      );
    } finally {
      setIsBundlingApp(false);
    }
  };

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(publicShareUrl);
      setDownloadedMsg(
        isAr
          ? 'تم نسخ الرابط العام للتطبيق بنجاح! تأكد من تفعيل المشاركة (Share / Deploy) أعلى الصفحة.'
          : 'Copied public Share URL! Make sure sharing is enabled via Share / Deploy in the top bar.'
      );
    } catch {
      setDownloadedMsg(publicShareUrl);
    }
  };

  const handleDownloadM3u = () => {
    const count = downloadM3uPlaylist(tvChannels, radioStations, isAr);
    setDownloadedMsg(
      isAr
        ? `تم تحميل ملف القنوات والإذاعات (${count} قناة ومحطة) بصيغة M3U.`
        : `Downloaded M3U playlist (${count} channels & stations).`
    );
  };

  const handleDownloadAndroidScript = () => {
    const script = [
      '#!/usr/bin/env bash',
      'set -e',
      '# Sheri TV — Android APK Build Script (Capacitor + Gradle)',
      'npm install',
      'npm run build',
      'npm install --no-save @capacitor/core @capacitor/cli @capacitor/android',
      'npx cap add android || true',
      'npx cap sync android',
      'cd android',
      'chmod +x gradlew',
      './gradlew assembleDebug',
      'echo "APK Ready: android/app/build/outputs/apk/debug/app-debug.apk"',
    ].join('\n');
    const blob = new Blob([script], { type: 'text/x-shellscript;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = 'build-sheri-tv-apk.sh';
    link.click();
    URL.revokeObjectURL(objectUrl);
    setDownloadedMsg(
      isAr
        ? 'تم تنزيل سكريبت بناء ملف APK لأندرويد (build-sheri-tv-apk.sh).'
        : 'Downloaded Android APK build script (build-sheri-tv-apk.sh).'
    );
  };

  const handleDownloadBackup = () => {
    onExportBackup();
    setDownloadedMsg(
      isAr ? 'تم تحميل ملف النسخة الاحتياطية بنجاح.' : 'Backup JSON file downloaded.'
    );
  };

  const standaloneUrl = typeof window !== 'undefined' ? window.location.origin : '/';
  const publicShareUrl = standaloneUrl.replace('ais-dev-', 'ais-pre-');
  const pwaBuilderUrl = `https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(publicShareUrl)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#131B20] border border-[#D4AF37]/40 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#D8E2E4] dark:border-[#213038]">
          <div className="flex items-center gap-2.5">
            <Download className="w-5 h-5 text-[#C69214] dark:text-[#E6B94D]" />
            <div>
              <h3 className="font-serif-display text-xl font-bold text-[#0D5C63] dark:text-[#E6B94D]">
                {isAr ? 'تنزيل وحفظ شيري تي في كاملاً' : 'Download & Save Full Sheri TV App'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'حفظ التطبيق بجميع صور القنوات والسنكسار والكتاب المقدس كملف واحد'
                  : 'Save the complete app with all channel logos, Synaxarium, and Bible'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1B262C]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {downloadedMsg && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-[#0D5C63]/30 text-xs font-semibold text-[#0D5C63] dark:text-teal-200">
              <Check className="w-4 h-4 shrink-0" />
              <span>{downloadedMsg}</span>
            </div>
          )}

          {/* 0. Publish & Share Online */}
          <div className="p-4 rounded-xl bg-[#0D5C63]/5 dark:bg-[#0D5C63]/15 border border-[#0D5C63]/40 space-y-3">
            <div className="flex items-start gap-3">
              <Globe className="w-5 h-5 text-[#0D5C63] dark:text-[#E6B94D] shrink-0 mt-0.5" />
              <div className="space-y-1 flex-1 min-w-0">
                <h4 className="text-sm font-bold text-[#1A2326] dark:text-slate-100">
                  {isAr ? 'رفع ونشر التطبيق على الإنترنت (رابط مباشر)' : 'Publish App Online (Live Web URL)'}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isAr
                    ? 'يمكنك نشر التطبيق برابط مباشر عبر زر المشاركة (Share / Deploy) أعلى المنصة، أو بتصدير ملف index.html ورفعه مجاناً في ثوانٍ على Netlify Drop.'
                    : 'Share the hosted link via the top Share / Deploy button, or export index.html and drag it onto Netlify Drop for free instant hosting.'}
                </p>
                <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] text-[11px] font-mono text-slate-600 dark:text-slate-300 truncate" dir="ltr">
                  {publicShareUrl}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="/api/export-zip?mode=source"
                download
                className="flex-1 min-w-[180px] min-h-[42px] px-3 py-2 rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Package className="w-4 h-4 text-[#E6B94D]" />
                <span>{isAr ? 'تحميل كود المشروع للرفع (ZIP)' : 'Download Source Code (ZIP)'}</span>
              </a>
              <a
                href="/api/export-zip?mode=dist"
                download
                className="flex-1 min-w-[180px] min-h-[42px] px-3 py-2 rounded-xl bg-[#6B4C7B] hover:bg-[#5B3A6E] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Download className="w-4 h-4 text-[#E6B94D]" />
                <span>{isAr ? 'تحميل نسخة الويب المبنية (ZIP)' : 'Download Built Web App (ZIP)'}</span>
              </a>
              <button
                type="button"
                onClick={() => void handleCopyShareUrl()}
                className="flex-1 min-w-[140px] min-h-[40px] px-3 py-2 rounded-xl border border-[#0D5C63]/50 bg-white dark:bg-[#131B20] text-[#0D5C63] dark:text-[#E6B94D] hover:bg-[#F1F5F5] dark:hover:bg-[#1B262C] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{isAr ? 'نسخ الرابط العام' : 'Copy Public Link'}</span>
              </button>
              <button
                type="button"
                disabled={isBundlingApp}
                onClick={() => void handleDownloadStandaloneFile('index.html')}
                className="flex-1 min-w-[155px] min-h-[40px] px-3 py-2 rounded-xl border border-[#0D5C63]/50 bg-white dark:bg-[#131B20] text-[#0D5C63] dark:text-[#E6B94D] hover:bg-[#F1F5F5] dark:hover:bg-[#1B262C] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isAr ? 'تصدير index.html للرفع' : 'Export index.html'}</span>
              </button>
              <a
                href="https://app.netlify.com/drop"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3 py-2 rounded-xl border border-[#D4AF37]/60 bg-[#FAF8F5] dark:bg-[#0B1114] text-[#9E7108] dark:text-[#E6B94D] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{isAr ? 'Netlify Drop' : 'Netlify Drop'}</span>
              </a>
            </div>
          </div>

          {/* 1. Download Complete Single-File App with Embedded Images */}
          <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D4AF37]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <FileCode2 className="w-5 h-5 text-[#0D5C63] dark:text-[#E6B94D] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-[#1A2326] dark:text-slate-100">
                  {isAr
                    ? 'حفظ التطبيق كاملاً بالصور كملف واحد (HTML)'
                    : 'Save Full App + Channel Images (.html)'}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isAr
                    ? 'يتضمن جميع صور وشعارات القنوات والراديو، الشعار الإنجليزي، السنكسار، الكتاب المقدس بصوت عادل نصحي، الأفلام، الترانيم، والعظات.'
                    : 'Bundles every embedded channel logo, Sheri TV English & emblem logos, Synaxarium, Adel Nasohi Bible audio, films, hymns, and sermons.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isBundlingApp}
              onClick={() => void handleDownloadStandaloneFile()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0D5C63] hover:bg-[#09474D] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
            >
              {isBundlingApp ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E6B94D]" />
                  <span>{isAr ? 'جاري التجهيز...' : 'Bundling...'}</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-[#E6B94D]" />
                  <span>{isAr ? 'حفظ التطبيق كملف' : 'Save Full File'}</span>
                </>
              )}
            </button>
          </div>

          {/* 1B. Convert / Export Android APK */}
          <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#0D5C63]/40 space-y-3">
            <div className="flex items-start gap-3">
              <Package className="w-5 h-5 text-[#0D5C63] dark:text-[#E6B94D] shrink-0 mt-0.5" />
              <div className="space-y-1 flex-1">
                <h4 className="text-sm font-bold text-[#1A2326] dark:text-slate-100">
                  {isAr ? 'تحويل التطبيق إلى Android APK' : 'Package as Android APK'}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isAr
                    ? 'تم تجهيز إعدادات Capacitor وملف البناء السحابي وPWABuilder لاستخراج ملف APK موقع لأندرويد مباشرة.'
                    : 'Pre-configured with Capacitor, GitHub Actions APK workflow, and PWABuilder packaging.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={pwaBuilderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[180px] min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#E6B94D]" />
                <span>{isAr ? 'توليد APK عبر PWABuilder' : 'Generate APK (PWABuilder)'}</span>
              </a>
              <button
                type="button"
                onClick={handleDownloadAndroidScript}
                className="flex-1 min-w-[180px] min-h-[40px] px-3.5 py-2 rounded-xl border border-[#0D5C63]/50 bg-white dark:bg-[#131B20] text-[#0D5C63] dark:text-[#E6B94D] hover:bg-[#F1F5F5] dark:hover:bg-[#1B262C] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isAr ? 'تحميل سكريبت بناء APK' : 'Download APK Build Script'}</span>
              </button>
            </div>
          </div>

          {/* 2. Install as PWA App */}
          <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] space-y-3">
            <div className="flex items-start gap-3">
              <Smartphone className="w-5 h-5 text-[#0D5C63] dark:text-[#E6B94D] shrink-0 mt-0.5" />
              <div className="space-y-1 flex-1">
                <h4 className="text-sm font-bold text-[#1A2326] dark:text-slate-100">
                  {isAr ? 'تثبيت أيقونة التطبيق على شاشة الهاتف (PWA)' : 'Install App Icon (PWA)'}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isAr
                    ? 'يثبّت تطبيق شيري تي في بأيقونة رسمية على شاشة الهاتف أو الكمبيوتر ويعمل بدون شريط المتصفح.'
                    : 'Installs Sheri TV with an app icon on your mobile or desktop home screen.'}
                </p>
              </div>
            </div>

            {isInstalled ? (
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0D5C63]/10 text-[#0D5C63] dark:text-teal-300 text-xs font-semibold">
                <Check className="w-4 h-4" />
                <span>
                  {isAr ? 'التطبيق مثبّت بالفعل على جهازك' : 'Already installed on this device'}
                </span>
              </div>
            ) : isInstallable ? (
              <button
                type="button"
                onClick={() => void handleInstallClick()}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4 text-[#E6B94D]" />
                <span>{isAr ? 'تثبيت التطبيق الآن' : 'Install App Now'}</span>
              </button>
            ) : isIOS ? (
              <div className="p-3 rounded-lg bg-white dark:bg-[#131B20] border border-[#D8E2E4] dark:border-[#213038] text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <p className="font-bold text-[#6B4C7B] dark:text-purple-300">
                  {isAr ? 'خطوات التثبيت على iPhone / iPad:' : 'How to install on iPhone / iPad:'}
                </p>
                <p>
                  {isAr
                    ? '1. افتح رابط التطبيق في متصفح Safari ثم اضغط زر المشاركة (Share).'
                    : '1. Open in Safari and tap the Share button.'}
                </p>
                <p>
                  {isAr
                    ? '2. اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).'
                    : '2. Scroll down and tap "Add to Home Screen".'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {isInIframe
                    ? isAr
                      ? 'لتفعيل التثبيت كأيقونة على الهاتف، افتح التطبيق في نافذة مستقلة ثم اختر «تثبيت التطبيق» من قائمة المتصفح.'
                      : 'Open the standalone app URL in a new browser tab and choose "Install App" from the browser menu.'
                    : isAr
                    ? 'اضغط على قائمة المتصفح (⋮) واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'
                    : 'Open your browser menu (⋮) and choose "Install App" or "Add to Home Screen".'}
                </p>
                {isInIframe && (
                  <a
                    href={standaloneUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#0D5C63] hover:bg-[#09474D] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 text-[#E6B94D]" />
                    <span>
                      {isAr ? 'فتح رابط التطبيق للتثبيت المباشر' : 'Open App Tab to Install'}
                    </span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* 3. Download M3U Playlist */}
          <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ListMusic className="w-5 h-5 text-[#6B4C7B] dark:text-purple-300 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-[#1A2326] dark:text-slate-100">
                  {isAr ? 'تحميل ملف القنوات والراديو (M3U)' : 'Download M3U Channels Playlist'}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {isAr
                    ? `يحتوي على ${playableCount} قناة وإذاعة للتشغيل على VLC أو Smart TV أو الهاتف.`
                    : `Includes ${playableCount} playable TV & Radio streams for VLC or Smart TV.`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDownloadM3u}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#6B4C7B] hover:bg-[#5B3A6E] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#E6B94D]" />
              <span>{isAr ? 'تحميل M3U' : 'Download M3U'}</span>
            </button>
          </div>

          {/* 4. Download JSON Backup */}
          <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0B1114] border border-[#D8E2E4] dark:border-[#213038] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <FileJson className="w-5 h-5 text-[#C69214] dark:text-[#E6B94D] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-[#1A2326] dark:text-slate-100">
                  {isAr ? 'تحميل النسخة الاحتياطية (JSON)' : 'Download Personal Backup (JSON)'}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {isAr
                    ? 'حفظ قنواتك المضافة وصورها ومفضلاتك وملاحظات الكتاب المقدس.'
                    : 'Save custom channels, logos, favorites, and Scripture study notes.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#C69214] hover:bg-[#B48312] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isAr ? 'تحميل JSON' : 'Download JSON'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
