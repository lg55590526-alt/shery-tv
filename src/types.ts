export type Language = 'ar' | 'en';
export type ThemeMode = 'light' | 'dark';
export type AppSection = 'tv' | 'radio' | 'bible' | 'agpeya' | 'library' | 'settings';
export type LibraryTab = 'bible' | 'synaxarium' | 'agpeya' | 'hymns' | 'films' | 'sermons';

export type TvCategory =
  | 'all'
  | 'coptic'
  | 'evangelical'
  | 'catholic'
  | 'kids_praise'
  | 'destinations'
  | 'custom';

export type RadioCategory =
  | 'all'
  | 'orthodox'
  | 'worship'
  | 'general'
  | 'custom';

export type SermonMediaType = 'sermon' | 'liturgy' | 'praise' | 'reflection';

export interface TvChannel {
  id: string;
  nameAr: string;
  nameEn: string;
  shortCode?: string;
  logoUrl?: string;
  category: Exclude<TvCategory, 'all'>;
  streamUrl: string;
  externalPortalUrl?: string;
  countryAr: string;
  countryEn: string;
  descriptionAr: string;
  descriptionEn: string;
  quality?: string;
  isCustom?: boolean;
  accentHex?: string;
}

export interface RadioStation {
  id: string;
  nameAr: string;
  nameEn: string;
  shortCode?: string;
  logoUrl?: string;
  category: Exclude<RadioCategory, 'all'>;
  streamUrl: string;
  externalPortalUrl?: string;
  countryAr: string;
  countryEn: string;
  frequency?: string;
  bitrate?: string;
  descriptionAr: string;
  descriptionEn: string;
  isCustom?: boolean;
  accentHex?: string;
}

export interface DailyVerse {
  id: string;
  bookId: string;
  chapter: number;
  verse: number;
  referenceAr: string;
  referenceEn: string;
  textAr: string;
  textEn: string;
  reflectionAr: string;
  reflectionEn: string;
}

export interface SermonItem {
  id: string;
  titleAr: string;
  titleEn: string;
  speakerAr: string;
  speakerEn: string;
  mediaType: SermonMediaType;
  occasionAr: string;
  occasionEn: string;
  topicAr: string;
  topicEn: string;
  duration: string;
  scriptureBookId: string;
  scriptureChapter: number;
  scriptureRefAr: string;
  scriptureRefEn: string;
  summaryAr: string;
  summaryEn: string;
  outlineAr: string[];
  outlineEn: string[];
  keyQuoteAr: string;
  keyQuoteEn: string;
  audioTextAr: string;
  audioTextEn: string;
}

export interface BibleTranslation {
  id: 'arb_vdv' | 'ARBNAV' | 'arb_gna';
  nameAr: string;
  nameEn: string;
  shortAr: string;
  shortEn: string;
}

export interface BibleBook {
  id: string;
  name: string;
  commonName: string;
  englishName: string;
  testament: 'OT' | 'NT';
  order: number;
  numberOfChapters: number;
}

export interface StudyNote {
  id: string;
  bookId: string;
  chapter: number;
  verseStart: number;
  verseEnd?: number;
  titleAr: string;
  titleEn: string;
  commentaryAr: string;
  commentaryEn: string;
  crossRefs: string[];
}

export interface UserBibleNote {
  key: string;
  bookId: string;
  chapter: number;
  verse: number;
  textSnippet: string;
  note: string;
  updatedAt: string;
}

export type BibleHighlightColor = 'gold' | 'teal' | 'purple' | 'rose';

export interface UserBibleHighlight {
  key: string;
  bookId: string;
  chapter: number;
  verse: number;
  textSnippet: string;
  color: BibleHighlightColor;
}

export interface SynaxariumStory {
  id: string;
  title: string;
  paragraphs: string[];
}

export interface SynaxariumReadingRef {
  sectionTitle: string;
  reference: string;
}

export interface SynaxariumDayResponse {
  gregorianDate: string;
  copticDate: string;
  introductionAr: string;
  introductionEn: string;
  storiesAr: SynaxariumStory[];
  storiesEn: SynaxariumStory[];
  readingsAr: SynaxariumReadingRef[];
  readingsEn: SynaxariumReadingRef[];
  source: 'live' | 'fallback';
}

export interface AgpeyaPsalm {
  number: number;
  titleAr: string;
  titleEn: string;
  versesAr: string[];
  versesEn: string[];
}

export interface AgpeyaHour {
  id: 'prime' | 'terce' | 'sext' | 'none' | 'vespers' | 'compline' | 'midnight' | 'veil';
  titleAr: string;
  titleEn: string;
  timeAr: string;
  timeEn: string;
  themeAr: string;
  themeEn: string;
  openingAr: string[];
  openingEn: string[];
  psalms: AgpeyaPsalm[];
  gospelRefAr: string;
  gospelRefEn: string;
  gospelAr: string[];
  gospelEn: string[];
  litaniesAr: string[];
  litaniesEn: string[];
  absolutionAr: string[];
  absolutionEn: string[];
}

export interface AppSettings {
  language: Language;
  theme: ThemeMode;
  bibleTranslation: BibleTranslation['id'];
  bibleFontSize: 'sm' | 'md' | 'lg' | 'xl';
  bibleNarrator: 'adel_nasohi' | 'tts';
  customAudioBaseUrl?: string;
  logoVariant?: 'en' | 'emblem' | 'auto';
}
