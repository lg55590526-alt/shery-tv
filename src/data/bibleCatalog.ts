import { BibleBook, BibleTranslation, StudyNote } from '../types';

export const BIBLE_TRANSLATIONS: BibleTranslation[] = [
  {
    id: 'arb_vdv',
    nameAr: 'فان دايك (الترجمة العربية الكلاسيكية)',
    nameEn: 'Arabic Van Dyck (Classic 1865)',
    shortAr: 'فان دايك',
    shortEn: 'Van Dyck',
  },
  {
    id: 'ARBNAV',
    nameAr: 'كتاب الحياة (ترجمة تفسيرية)',
    nameEn: 'New Arabic Version (Book of Life)',
    shortAr: 'كتاب الحياة',
    shortEn: 'Book of Life',
  },
  {
    id: 'arb_gna',
    nameAr: 'الترجمة العربية المشتركة',
    nameEn: 'Good News Arabic',
    shortAr: 'المشتركة',
    shortEn: 'Good News',
  },
];

export const BIBLE_BOOKS: BibleBook[] = [
  // Old Testament (39)
  { id: 'GEN', name: 'التكوين', commonName: 'التكوين', englishName: 'Genesis', testament: 'OT', order: 1, numberOfChapters: 50 },
  { id: 'EXO', name: 'الخروج', commonName: 'الخروج', englishName: 'Exodus', testament: 'OT', order: 2, numberOfChapters: 40 },
  { id: 'LEV', name: 'اللاويين', commonName: 'اللاويين', englishName: 'Leviticus', testament: 'OT', order: 3, numberOfChapters: 27 },
  { id: 'NUM', name: 'العدد', commonName: 'العدد', englishName: 'Numbers', testament: 'OT', order: 4, numberOfChapters: 36 },
  { id: 'DEU', name: 'التثنية', commonName: 'التثنية', englishName: 'Deuteronomy', testament: 'OT', order: 5, numberOfChapters: 34 },
  { id: 'JOS', name: 'يشوع', commonName: 'يشوع', englishName: 'Joshua', testament: 'OT', order: 6, numberOfChapters: 24 },
  { id: 'JDG', name: 'القضاة', commonName: 'القضاة', englishName: 'Judges', testament: 'OT', order: 7, numberOfChapters: 21 },
  { id: 'RUT', name: 'راعوث', commonName: 'راعوث', englishName: 'Ruth', testament: 'OT', order: 8, numberOfChapters: 4 },
  { id: '1SA', name: 'صموئيل الأول', commonName: '١ صموئيل', englishName: '1 Samuel', testament: 'OT', order: 9, numberOfChapters: 31 },
  { id: '2SA', name: 'صموئيل الثاني', commonName: '٢ صموئيل', englishName: '2 Samuel', testament: 'OT', order: 10, numberOfChapters: 24 },
  { id: '1KI', name: 'الملوك الأول', commonName: '١ ملوك', englishName: '1 Kings', testament: 'OT', order: 11, numberOfChapters: 22 },
  { id: '2KI', name: 'الملوك الثاني', commonName: '٢ ملوك', englishName: '2 Kings', testament: 'OT', order: 12, numberOfChapters: 25 },
  { id: '1CH', name: 'أخبار الأيام الأول', commonName: '١ أخبار', englishName: '1 Chronicles', testament: 'OT', order: 13, numberOfChapters: 29 },
  { id: '2CH', name: 'أخبار الأيام الثاني', commonName: '٢ أخبار', englishName: '2 Chronicles', testament: 'OT', order: 14, numberOfChapters: 36 },
  { id: 'EZR', name: 'عزرا', commonName: 'عزرا', englishName: 'Ezra', testament: 'OT', order: 15, numberOfChapters: 10 },
  { id: 'NEH', name: 'نحميا', commonName: 'نحميا', englishName: 'Nehemiah', testament: 'OT', order: 16, numberOfChapters: 13 },
  { id: 'EST', name: 'أستير', commonName: 'أستير', englishName: 'Esther', testament: 'OT', order: 17, numberOfChapters: 10 },
  { id: 'JOB', name: 'أيوب', commonName: 'أيوب', englishName: 'Job', testament: 'OT', order: 18, numberOfChapters: 42 },
  { id: 'PSA', name: 'المزامير', commonName: 'المزامير', englishName: 'Psalms', testament: 'OT', order: 19, numberOfChapters: 150 },
  { id: 'PRO', name: 'الأمثال', commonName: 'الأمثال', englishName: 'Proverbs', testament: 'OT', order: 20, numberOfChapters: 31 },
  { id: 'ECC', name: 'الجامعة', commonName: 'الجامعة', englishName: 'Ecclesiastes', testament: 'OT', order: 21, numberOfChapters: 12 },
  { id: 'SNG', name: 'نشيد الأنشاد', commonName: 'نشيد الأنشاد', englishName: 'Song of Solomon', testament: 'OT', order: 22, numberOfChapters: 8 },
  { id: 'ISA', name: 'إشعياء', commonName: 'إشعياء', englishName: 'Isaiah', testament: 'OT', order: 23, numberOfChapters: 66 },
  { id: 'JER', name: 'إرميا', commonName: 'إرميا', englishName: 'Jeremiah', testament: 'OT', order: 24, numberOfChapters: 52 },
  { id: 'LAM', name: 'مراثي إرميا', commonName: 'مراثي إرميا', englishName: 'Lamentations', testament: 'OT', order: 25, numberOfChapters: 5 },
  { id: 'EZK', name: 'حزقيال', commonName: 'حزقيال', englishName: 'Ezekiel', testament: 'OT', order: 26, numberOfChapters: 48 },
  { id: 'DAN', name: 'دانيال', commonName: 'دانيال', englishName: 'Daniel', testament: 'OT', order: 27, numberOfChapters: 12 },
  { id: 'HOS', name: 'هوشع', commonName: 'هوشع', englishName: 'Hosea', testament: 'OT', order: 28, numberOfChapters: 14 },
  { id: 'JOL', name: 'يوئيل', commonName: 'يوئيل', englishName: 'Joel', testament: 'OT', order: 29, numberOfChapters: 3 },
  { id: 'AMO', name: 'عاموس', commonName: 'عاموس', englishName: 'Amos', testament: 'OT', order: 30, numberOfChapters: 9 },
  { id: 'OBA', name: 'عوبديا', commonName: 'عوبديا', englishName: 'Obadiah', testament: 'OT', order: 31, numberOfChapters: 1 },
  { id: 'JON', name: 'يونان', commonName: 'يونان', englishName: 'Jonah', testament: 'OT', order: 32, numberOfChapters: 4 },
  { id: 'MIC', name: 'ميخا', commonName: 'ميخا', englishName: 'Micah', testament: 'OT', order: 33, numberOfChapters: 7 },
  { id: 'NAM', name: 'ناحوم', commonName: 'ناحوم', englishName: 'Nahum', testament: 'OT', order: 34, numberOfChapters: 3 },
  { id: 'HAB', name: 'حبقوق', commonName: 'حبقوق', englishName: 'Habakkuk', testament: 'OT', order: 35, numberOfChapters: 3 },
  { id: 'ZEP', name: 'صفنيا', commonName: 'صفنيا', englishName: 'Zephaniah', testament: 'OT', order: 36, numberOfChapters: 3 },
  { id: 'HAG', name: 'حجي', commonName: 'حجي', englishName: 'Haggai', testament: 'OT', order: 37, numberOfChapters: 2 },
  { id: 'ZEC', name: 'زكريا', commonName: 'زكريا', englishName: 'Zechariah', testament: 'OT', order: 38, numberOfChapters: 14 },
  { id: 'MAL', name: 'ملاخي', commonName: 'ملاخي', englishName: 'Malachi', testament: 'OT', order: 39, numberOfChapters: 4 },
  // New Testament (27)
  { id: 'MAT', name: 'إنجيل متى', commonName: 'متى', englishName: 'Matthew', testament: 'NT', order: 40, numberOfChapters: 28 },
  { id: 'MRK', name: 'إنجيل مرقس', commonName: 'مرقس', englishName: 'Mark', testament: 'NT', order: 41, numberOfChapters: 16 },
  { id: 'LUK', name: 'إنجيل لوقا', commonName: 'لوقا', englishName: 'Luke', testament: 'NT', order: 42, numberOfChapters: 24 },
  { id: 'JHN', name: 'إنجيل يوحنا', commonName: 'يوحنا', englishName: 'John', testament: 'NT', order: 43, numberOfChapters: 21 },
  { id: 'ACT', name: 'أعمال الرسل', commonName: 'أعمال الرسل', englishName: 'Acts', testament: 'NT', order: 44, numberOfChapters: 28 },
  { id: 'ROM', name: 'رومية', commonName: 'رومية', englishName: 'Romans', testament: 'NT', order: 45, numberOfChapters: 16 },
  { id: '1CO', name: 'كورنثوس الأولى', commonName: '١ كورنثوس', englishName: '1 Corinthians', testament: 'NT', order: 46, numberOfChapters: 16 },
  { id: '2CO', name: 'كورنثوس الثانية', commonName: '٢ كورنثوس', englishName: '2 Corinthians', testament: 'NT', order: 47, numberOfChapters: 13 },
  { id: 'GAL', name: 'غلاطية', commonName: 'غلاطية', englishName: 'Galatians', testament: 'NT', order: 48, numberOfChapters: 6 },
  { id: 'EPH', name: 'أفسس', commonName: 'أفسس', englishName: 'Ephesians', testament: 'NT', order: 49, numberOfChapters: 6 },
  { id: 'PHP', name: 'فيلبي', commonName: 'فيلبي', englishName: 'Philippians', testament: 'NT', order: 50, numberOfChapters: 4 },
  { id: 'COL', name: 'كولوسي', commonName: 'كولوسي', englishName: 'Colossians', testament: 'NT', order: 51, numberOfChapters: 4 },
  { id: '1TH', name: 'تسالونيكي الأولى', commonName: '١ تسالونيكي', englishName: '1 Thessalonians', testament: 'NT', order: 52, numberOfChapters: 5 },
  { id: '2TH', name: 'تسالونيكي الثانية', commonName: '٢ تسالونيكي', englishName: '2 Thessalonians', testament: 'NT', order: 53, numberOfChapters: 3 },
  { id: '1TI', name: 'تيموثاوس الأولى', commonName: '١ تيموثاوس', englishName: '1 Timothy', testament: 'NT', order: 54, numberOfChapters: 6 },
  { id: '2TI', name: 'تيموثاوس الثانية', commonName: '٢ تيموثاوس', englishName: '2 Timothy', testament: 'NT', order: 55, numberOfChapters: 4 },
  { id: 'TIT', name: 'تيطس', commonName: 'تيطس', englishName: 'Titus', testament: 'NT', order: 56, numberOfChapters: 3 },
  { id: 'PHM', name: 'فليمون', commonName: 'فليمون', englishName: 'Philemon', testament: 'NT', order: 57, numberOfChapters: 1 },
  { id: 'HEB', name: 'العبرانيين', commonName: 'العبرانيين', englishName: 'Hebrews', testament: 'NT', order: 58, numberOfChapters: 13 },
  { id: 'JAS', name: 'رسالة يعقوب', commonName: 'يعقوب', englishName: 'James', testament: 'NT', order: 59, numberOfChapters: 5 },
  { id: '1PE', name: 'بطرس الأولى', commonName: '١ بطرس', englishName: '1 Peter', testament: 'NT', order: 60, numberOfChapters: 5 },
  { id: '2PE', name: 'بطرس الثانية', commonName: '٢ بطرس', englishName: '2 Peter', testament: 'NT', order: 61, numberOfChapters: 3 },
  { id: '1JN', name: 'يوحنا الأولى', commonName: '١ يوحنا', englishName: '1 John', testament: 'NT', order: 62, numberOfChapters: 5 },
  { id: '2JN', name: 'يوحنا الثانية', commonName: '٢ يوحنا', englishName: '2 John', testament: 'NT', order: 63, numberOfChapters: 1 },
  { id: '3JN', name: 'يوحنا الثالثة', commonName: '٣ يوحنا', englishName: '3 John', testament: 'NT', order: 64, numberOfChapters: 1 },
  { id: 'JUD', name: 'يهوذا', commonName: 'يهوذا', englishName: 'Jude', testament: 'NT', order: 65, numberOfChapters: 1 },
  { id: 'REV', name: 'رؤيا يوحنا', commonName: 'الرؤيا', englishName: 'Revelation', testament: 'NT', order: 66, numberOfChapters: 22 },
];

export const STUDY_QUICK_PASSAGES: Array<{
  bookId: string;
  chapter: number;
  labelAr: string;
  labelEn: string;
}> = [
  { bookId: 'JHN', chapter: 1, labelAr: 'يوحنا ١ (الكلمة)', labelEn: 'John 1' },
  { bookId: 'JHN', chapter: 3, labelAr: 'يوحنا ٣ (الولادة الجديدة)', labelEn: 'John 3' },
  { bookId: 'PSA', chapter: 23, labelAr: 'مزمور ٢٣ (الرب راعيّ)', labelEn: 'Psalm 23' },
  { bookId: 'PSA', chapter: 91, labelAr: 'مزمور ٩١ (ستر العلي)', labelEn: 'Psalm 91' },
  { bookId: 'MAT', chapter: 5, labelAr: 'متى ٥ (التطويبات)', labelEn: 'Matthew 5' },
  { bookId: 'ROM', chapter: 8, labelAr: 'رومية ٨ (النصرة)', labelEn: 'Romans 8' },
  { bookId: '1CO', chapter: 13, labelAr: '١ كورنثوس ١٣ (المحبة)', labelEn: '1 Cor 13' },
  { bookId: 'GEN', chapter: 1, labelAr: 'تكوين ١ (الخليقة)', labelEn: 'Genesis 1' },
];

export function toArabicDigits(num: number | string): string {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/\d/g, (d) => map[Number(d)] ?? d);
}

export function normalizeArabicDigits(text: string): string {
  return text.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

export function parseCrossRefTarget(ref: string): { bookId: string; chapter: number } | null {
  const normalized = normalizeArabicDigits(ref).trim();
  const match = normalized.match(/^(.+?)\s+(\d+)\s*:/);
  if (!match) return null;
  const bookPart = match[1].trim();
  const chapter = Number(match[2]);
  if (!Number.isFinite(chapter) || chapter < 1) return null;

  const book = BIBLE_BOOKS.find((b) => {
    const c = normalizeArabicDigits(b.commonName);
    const n = normalizeArabicDigits(b.name);
    return (
      c === bookPart ||
      n === bookPart ||
      bookPart.includes(c) ||
      b.englishName.toLowerCase() === bookPart.toLowerCase()
    );
  });
  if (!book) return null;
  return { bookId: book.id, chapter: Math.min(chapter, book.numberOfChapters) };
}

export const STUDY_NOTES: StudyNote[] = [
  {
    id: 'sn-gen-1',
    bookId: 'GEN',
    chapter: 1,
    verseStart: 1,
    verseEnd: 3,
    titleAr: 'البدء والخليقة بكلمة الله',
    titleEn: 'Creation in the Beginning by God’s Word',
    commentaryAr:
      'يفتتح سفر التكوين بإعلان سيادة الله المطلقة وأزليته قبل المادة والزمن. التعبير «في البدء» يربط مباشرةً بمطلع إنجيل يوحنا (١: ١)، حيث يظهر الابن (الكلمة) والروح القدس يرفّ على وجه المياه في عمل الخلق المثلث الأقانيم.',
    commentaryEn:
      'Genesis opens by declaring God’s eternal sovereignty prior to space and time. "In the beginning" directly echoes John 1:1, revealing the Father creating through the Word while the Spirit hovers over the waters.',
    crossRefs: ['يوحنا ١ : ١ - ٣', 'مزمور ٣٣ : ٦', 'عبرانيين ١١ : ٣'],
  },
  {
    id: 'sn-gen-1-26',
    bookId: 'GEN',
    chapter: 1,
    verseStart: 26,
    verseEnd: 27,
    titleAr: 'خلق الإنسان على صورة الله ومثاله',
    titleEn: 'Created in the Image of God',
    commentaryAr:
      'يحمل الإنسان كرامة فريدة عن سائر المخلوقات؛ فصيغة الجمع «نعمل الإنسان على صورتنا» تشير في التفسير الآبائي إلى شركة الثالوث القدوس وإلى إرادة الإنسان الحرة وعقله وقدرته على المحبة والقداسة.',
    commentaryEn:
      'Humanity bears unique dignity among creation; the plural "Let Us make man in Our image" reflects the Triune counsel and humanity’s capacity for reason, love, and holiness.',
    crossRefs: ['كولوسي ١ : ١٥', 'أفسس ٤ : ٢٤', 'مزمور ٨ : ٥'],
  },
  {
    id: 'sn-exo-14',
    bookId: 'EXO',
    chapter: 14,
    verseStart: 13,
    verseEnd: 14,
    titleAr: 'الرب يقاتل عنكم وأنتم تصمتون',
    titleEn: 'The Lord Will Fight for You',
    commentaryAr:
      'أمام البحر الأحمر المحاصر، يقدم موسى درساً خالداً في الإيمان: الثبات دون ذعر، وتأمل خلاص الله الآتي من حيث لا يتوقع الإنسان. عبور البحر الأحمر هو رمز المعمودية والتحرر من عبودية الخطية.',
    commentaryEn:
      'Hemmed in by the Red Sea, Moses teaches timeless faith: stand firm, witness God’s deliverance, and trust His action. The crossing prefigures Christian baptism into freedom.',
    crossRefs: ['١ كورنثوس ١٠ : ١ - ٢', 'إشعياء ٣٠ : ١٥', 'مزمور ٤٦ : ١٠'],
  },
  {
    id: 'sn-psa-1',
    bookId: 'PSA',
    chapter: 1,
    verseStart: 1,
    verseEnd: 3,
    titleAr: 'الشجرة المغروسة على مجاري المياه',
    titleEn: 'Planted by Streams of Water',
    commentaryAr:
      'مزمور الافتتاح يقابل بين طريق الأبرار وطريق الأشرار. التأمل في شريعة الرب نهاراً وليلاً ليس حفظاً نظرياً، بل ارتواء دائم بماء الروح يجعل حياة المؤمن مثمرة وثابتة حتى في مواسم الجفاف.',
    commentaryEn:
      'The opening Psalm contrasts the righteous and the wicked. Meditating on God’s Word day and night draws steady spiritual nourishment like roots beside living streams.',
    crossRefs: ['إرميا ١٧ : ٧ - ٨', 'يوحنا ٧ : ٣٨', 'يشوع ١ : ٨'],
  },
  {
    id: 'sn-psa-23',
    bookId: 'PSA',
    chapter: 23,
    verseStart: 1,
    verseEnd: 6,
    titleAr: 'الرب راعيّ — مزمور الثقة والرعاية',
    titleEn: 'The Lord Is My Shepherd — Psalm of Care',
    commentaryAr:
      'كتب داود هذا المزمور من واقع خبرته كراعٍ؛ فالراعي الشرقي يتقدم قطيعه ليفتش عن المراعي الآمنة ويعالج الخراف الجريحة بالزيت. وادي ظل الموت لا يعني الموت وحده، بل كل ضيق مظلم يتحول فيه حضور الله إلى عصا حماية وعكاز إرشاد.',
    commentaryEn:
      'Written from David’s firsthand life as a shepherd: an Eastern shepherd walks ahead of the flock, inspects pastures, and anoints wounds with oil. In the darkest valley, God’s rod protects and His staff guides.',
    crossRefs: ['يوحنا ١٠ : ١١', 'إشعياء ٤٠ : ١١', '١ بطرس ٥ : ٤'],
  },
  {
    id: 'sn-psa-51',
    bookId: 'PSA',
    chapter: 51,
    verseStart: 1,
    verseEnd: 12,
    titleAr: 'مزمور التوبة والقلب النقي',
    titleEn: 'Psalm of Repentance & a Clean Heart',
    commentaryAr:
      'مزمور «ارحمني يا الله» هو صلاة التوبة اليومية في الكنيسة (صلاة باكر وكل ساعة). لا يطلب داود مجرد إعفاء من العقاب بل «قلباً نقياً اخلق فيّ» — أي تجديداً كاملاً للطبيعة الداخلية بالروح القدوس.',
    commentaryEn:
      'David’s penitential prayer ("Have mercy upon me, O God") stands at the heart of daily liturgy. He asks not merely for pardon, but for a newly created pure heart.',
    crossRefs: ['حزقيال ٣٦ : ٢٦', '١ يوحنا ١ : ٩', 'لوقا ١٨ : ١٣'],
  },
  {
    id: 'sn-psa-91',
    bookId: 'PSA',
    chapter: 91,
    verseStart: 1,
    verseEnd: 11,
    titleAr: 'الساكن في ستر العلي',
    titleEn: 'Dwelling in the Shelter of the Most High',
    commentaryAr:
      'يصف هذا المزمور الأمان العميق للملتجئ إلى الله وسط الأخطار الخفية والظاهرة. الآيات ١١–١٢ تذكر حراسة الملائكة للمؤمن، وقد اقتبسها العدو في التجربة على الجبل لكن الرب يسوع وضعها في سياق الاتضاع لا تجربة الله.',
    commentaryEn:
      'Psalm 91 celebrates deep security for those abiding in God’s shelter. Verses 11–12 highlight angelic protection within humble trust rather than presumption.',
    crossRefs: ['مزمور ١٢١ : ٥', 'متى ٤ : ٦', 'لوقا ١٠ : ١٩'],
  },
  {
    id: 'sn-psa-121',
    bookId: 'PSA',
    chapter: 121,
    verseStart: 1,
    verseEnd: 8,
    titleAr: 'الرب حافظك — لا ينعس ولا ينام',
    titleEn: 'The Keeper Who Never Slumbers',
    commentaryAr:
      'أحد مزامير المصاعد التي كان الحجاج يرنمونها في صعودهم إلى أورشليم. وسط وعورة الجبال، تتجه العين من التلال إلى «صانع السماوات والأرض» الذي يظلل على المؤمن في ذهابه وإيابه.',
    commentaryEn:
      'A Song of Ascents sung by pilgrims climbing toward Jerusalem. Looking past rocky hills to the Maker of heaven and earth, the believer rests under unblinking divine care.',
    crossRefs: ['مزمور ٤٦ : ١', 'إشعياء ٤٩ : ١٠', 'تثنية ٣١ : ٨'],
  },
  {
    id: 'sn-pro-3',
    bookId: 'PRO',
    chapter: 3,
    verseStart: 5,
    verseEnd: 6,
    titleAr: 'توكل على الرب بكل قلبك',
    titleEn: 'Trust in the Lord With All Your Heart',
    commentaryAr:
      'الحكمة الكتابية تبدأ بتسليم التخطيط البشري المحدود إلى معرفة الله الشاملة. «في كل طرقك اعرفه» تعني إشراك الله في القرارات اليومية الصغيرة قبل الكبيرة حتى يقوم سبلك.',
    commentaryEn:
      'Biblical wisdom begins by surrendering limited human calculation to God’s omniscience. Acknowledging Him in every step allows Him to straighten life’s paths.',
    crossRefs: ['مزمور ٣٧ : ٥', 'يعقوب ١ : ٥', 'إرميا ٢٩ : ١١'],
  },
  {
    id: 'sn-isa-41',
    bookId: 'ISA',
    chapter: 41,
    verseStart: 10,
    verseEnd: 10,
    titleAr: 'الوعود الأربعة لطمأنينة المؤمن',
    titleEn: 'Four Pillars Against Fear',
    commentaryAr:
      'أمام تحديات السبي والقلق التاريخي، يقدم إشعياء أربع حقائق متتالية: «إني معك»، «إني إلهك»، «أيدتك وأعنتك»، و«عضدتك بيمين بري». العبارة الأخيرة تشير إلى يد القدير التي ترفع الساقط وتسانده في السير.',
    commentaryEn:
      'Spoken to a weary people facing exile, Isaiah anchors courage in four promises: God’s presence, covenant relationship, strengthening help, and His upholding righteous right hand.',
    crossRefs: ['رومية ٨ : ٣١', 'تثنية ٣١ : ٦', 'مزمور ٤٦ : ١'],
  },
  {
    id: 'sn-isa-53',
    bookId: 'ISA',
    chapter: 53,
    verseStart: 4,
    verseEnd: 6,
    titleAr: 'نبوة العبد المتألم والصليب الفادي',
    titleEn: 'The Suffering Servant & Redemptive Cross',
    commentaryAr:
      'يُلقّب هذا الأصحاح بالإنجيل الخامس لوضوح نبوته قبل الميلاد بسبعة قرون عن آلام السيد المسيح النيابية: «وهو مجروح لأجل معاصينا، مسحوق لأجل آثامنا... وبحبره شفينا».',
    commentaryEn:
      'Often called the Fifth Gospel, Isaiah 53 foretells Christ’s substitutionary atonement seven centuries beforehand: pierced for our transgressions and bringing peace through His wounds.',
    crossRefs: ['١ بطرس ٢ : ٢٤', 'أعمال الرسل ٨ : ٣٢ - ٣٥', '٢ كورنثوس ٥ : ٢١'],
  },
  {
    id: 'sn-mat-5',
    bookId: 'MAT',
    chapter: 5,
    verseStart: 1,
    verseEnd: 12,
    titleAr: 'التطويبات — دستور ملكوت السماوات',
    titleEn: 'The Beatitudes — Charter of the Kingdom',
    commentaryAr:
      'يبدأ الرب يسوع العظة على الجبل بثماني تطويبات تقلب مقاييس العالم؛ فالمطوّبون هم المسكنون بالروح والحزانى التائبون والودعاء وصانعو السلام. كلمة «طوبى» تعني الغبطة العميقة النابعة من الشركة مع الله لا من الظروف الخارجية.',
    commentaryEn:
      'Jesus opens the Sermon on the Mount by redefining blessedness. Spiritual poverty, meekness, mercy, and peacemaking form the inner character of citizens of heaven.',
    crossRefs: ['لوقا ٦ : ٢٠ - ٢٣', 'مزمور ٥١ : ١٧', 'يعقوب ٣ : ١٨'],
  },
  {
    id: 'sn-mat-6',
    bookId: 'MAT',
    chapter: 6,
    verseStart: 9,
    verseEnd: 13,
    titleAr: 'الصلاة الربانية — أبانا الذي في السماوات',
    titleEn: 'The Lord’s Prayer',
    commentaryAr:
      'علّمنا الرب يسوع أن نبدأ صلاتنا بـ «أبانا» لا «أبي» تأكيداً على البنوة والأخوّة الكنسية، وأن نُقدّم مجد الله وملكوته ومشيئته قبل احتياجاتنا اليومية من الخبز والمغفرة والحماية.',
    commentaryEn:
      'Jesus teaches believers to pray "Our Father," rooting prayer in shared adoption, prioritizing God’s name and kingdom before daily bread, forgiveness, and deliverance.',
    crossRefs: ['لوقا ١١ : ٢ - ٤', 'رومية ٨ : ١٥', 'فيلبي ٤ : ٦'],
  },
  {
    id: 'sn-jhn-1',
    bookId: 'JHN',
    chapter: 1,
    verseStart: 1,
    verseEnd: 14,
    titleAr: 'الكلمة الأزلي والتجسد',
    titleEn: 'The Eternal Logos & the Incarnation',
    commentaryAr:
      'استخدم البشير يوحنا مصطلح «الكلمة» (اللوغوس) ليشير إلى حكمة الله المعلنة وإلى الكلمة الخالق في العهد القديم. وعبارة «حلّ بيننا» تعني حرفياً «نصب خيمته وسطنا» في إشارة مباشرة إلى خيمة الاجتماع حيث كان مجد الله يسكن وسط شعبه.',
    commentaryEn:
      'John uses "Logos" (the Word) to unite Hebrew Wisdom with divine self-revelation. "Dwelt among us" literally means "tabernacled among us," recalling God’s glory filling the desert sanctuary.',
    crossRefs: ['تكوين ١ : ١', 'خروج ٤٠ : ٣٤', 'كولوسي ١ : ١٥ - ١٧'],
  },
  {
    id: 'sn-jhn-3',
    bookId: 'JHN',
    chapter: 3,
    verseStart: 16,
    verseEnd: 17,
    titleAr: 'جوهر الإنجيل ومحبة الله للعالم',
    titleEn: 'The Heart of the Gospel',
    commentaryAr:
      'في حوار الرب مع نيقوديموس، يوضح أن الخلاص ليس مكافأة على بر ذاتي، بل عطية محبة إلهية مبذولة للعالم كله. «الحياة الأبدية» تبدأ الآن بالإيمان والولادة الجديدة من الماء والروح.',
    commentaryEn:
      'In Jesus’ conversation with Nicodemus, salvation is revealed not as earned merit, but as the Father’s self-giving love so that all who believe receive eternal life.',
    crossRefs: ['رومية ٥ : ٨', '١ يوحنا ٤ : ٩', 'أفسس ٢ : ٨'],
  },
  {
    id: 'sn-jhn-10',
    bookId: 'JHN',
    chapter: 10,
    verseStart: 11,
    verseEnd: 15,
    titleAr: 'أنا هو الراعي الصالح',
    titleEn: 'I Am the Good Shepherd',
    commentaryAr:
      'المعرفة بين الراعي وخرافه ليست معلوماتية بل علاقة محبة وبذل؛ فالأجير يهرب عند الخطر، أما الراعي الصالح فيبذل نفسه طوعاً عن الخراف ليمنحها حياةً أفضل وأبدية.',
    commentaryEn:
      'Unlike a hired hand who flees at danger, the Good Shepherd knows His sheep intimately and lays down His life voluntarily to give them abundant eternal life.',
    crossRefs: ['مزمور ٢٣ : ١', 'عبرانيين ١٣ : ٢٠', '١ بطرس ٢ : ٢٥'],
  },
  {
    id: 'sn-jhn-14',
    bookId: 'JHN',
    chapter: 14,
    verseStart: 1,
    verseEnd: 6,
    titleAr: 'أنا هو الطريق والحق والحياة',
    titleEn: 'The Way, the Truth, and the Life',
    commentaryAr:
      'في ليلة الآلام يعزّي الرب تلاميذه المضطربين. المسيح لا يدل على طريق خارج نفسه، بل هو بذاته الطريق إلى الآب، والحق المعلن، والحياة التي تهزم الموت.',
    commentaryEn:
      'On the night before the Cross, Jesus comforts His troubled disciples. He does not merely point to a path—He Himself is the Way to the Father, the Truth, and Life.',
    crossRefs: ['يوحنا ١١ : ٢٥', 'أعمال الرسل ٤ : ١٢', 'عبرانيين ١٠ : ٢٠'],
  },
  {
    id: 'sn-jhn-15',
    bookId: 'JHN',
    chapter: 15,
    verseStart: 1,
    verseEnd: 8,
    titleAr: 'الكرمة الحقيقية والأغصان',
    titleEn: 'The True Vine & the Branches',
    commentaryAr:
      'يستخدم الرب صورة الكرمة ليوضح سر الثمر الروحي: الثبات الدائم فيه بالكلمة والصلاة والشركة. فالغصن المقطوع يجف مهما بدا قوياً، بينما الثابت في الكرمة يأتي بثمر كثير يمجد الآب.',
    commentaryEn:
      'Jesus uses the vine metaphor to teach the secret of fruitfulness: continuous abiding in Him through His Word and love. Apart from Him we can do nothing.',
    crossRefs: ['غلاطية ٥ : ٢٢', 'مزمور ٨٠ : ٨', 'فيلبي ٤ : ١٣'],
  },
  {
    id: 'sn-act-2',
    bookId: 'ACT',
    chapter: 2,
    verseStart: 1,
    verseEnd: 4,
    titleAr: 'حلول الروح القدس في يوم الخمسين',
    titleEn: 'Pentecost & the Outpouring of the Spirit',
    commentaryAr:
      'يوم الخمسين هو ميلاد الكنيسة المجاهد؛ ألسنة النار تنقي الشفاه والقلوب، وتنوع اللغات يعكس شمولية البشارة لكل أمم الأرض بعد أن تفرقت الألسنة قديماً عند بابل.',
    commentaryEn:
      'Pentecost marks the birth of the Church’s worldwide mission: tongues of fire purify the apostles, reversing Babel’s division so all nations hear God’s wonders.',
    crossRefs: ['يوئيل ٢ : ٢٨', 'لوقا ٢٤ : ٤٩', 'يوحنا ١٤ : ٢٦'],
  },
  {
    id: 'sn-rom-8',
    bookId: 'ROM',
    chapter: 8,
    verseStart: 28,
    verseEnd: 39,
    titleAr: 'نشيد النصرة والثبات في محبة المسيح',
    titleEn: 'More Than Conquerors in Christ’s Love',
    commentaryAr:
      'يمثل الأصحاح الثامن ذروة رسالة رومية؛ يبدأ بـ «لا دينونة» وينتهي بـ «لا انفصال عن محبة الله». الآية ٢٨ لا تعني أن كل حدث هو صالح في ذاته، بل أن الله القادر يحول كل الظروف لخير أبنائه ونموهم الروحي.',
    commentaryEn:
      'Romans 8 moves from "no condemnation" to "no separation." Verse 28 teaches not that every event is good in itself, but that God actively weaves all circumstances toward our conformity to Christ.',
    crossRefs: ['تكوين ٥٠ : ٢٠', 'مزمور ١٣٨ : ٨', 'يوحنا ١٠ : ٢٨'],
  },
  {
    id: 'sn-1co-13',
    bookId: '1CO',
    chapter: 13,
    verseStart: 1,
    verseEnd: 13,
    titleAr: 'نشيد المحبة الأسمى (أغابي)',
    titleEn: 'The Hymn of Agape Love',
    commentaryAr:
      'وسط جدل الكنيسة حول المواهب الروحية، يضع بولس «المحبة» معياراً وحيداً لقيمة كل خدمة. المحبة (أغابي) ليست مجرد عاطفة بل إرادة باذلة تتأنى وترفق وتحتمل كل شيء ولا تسقط أبداً.',
    commentaryEn:
      'Placed amid debates over spiritual gifts, Paul shows that agape love is the indispensable measure of every ministry—patient, kind, selfless, and eternal.',
    crossRefs: ['١ يوحنا ٤ : ٧ - ٨', 'يوحنا ١٣ : ٣٤', 'كولوسي ٣ : ١٤'],
  },
  {
    id: 'sn-eph-6',
    bookId: 'EPH',
    chapter: 6,
    verseStart: 10,
    verseEnd: 18,
    titleAr: 'سلاح الله الكامل',
    titleEn: 'The Full Armor of God',
    commentaryAr:
      'معركة المؤمن روحية لا جسدية؛ لذا يتسلح بالحق، البر، إنجيل السلام، ترس الإيمان، خوذة الخلاص، وسيف الروح الذي هو كلمة الله، مع مواظبة مستمرة على الصلاة في الروح.',
    commentaryEn:
      'Because spiritual warfare is unseen, believers stand firm with truth, righteousness, peace, the shield of faith, helmet of salvation, and the sword of the Spirit.',
    crossRefs: ['٢ كورنثوس ١٠ : ٤', 'عبرانيين ٤ : ١٢', 'إشعياء ٥٩ : ١٧'],
  },
  {
    id: 'sn-php-4',
    bookId: 'PHP',
    chapter: 4,
    verseStart: 4,
    verseEnd: 13,
    titleAr: 'سر الفرح والاكتفاء في كل حال',
    titleEn: 'The Secret of Joy & Contentment',
    commentaryAr:
      'يكتب الرسول بولس هذه الكلمات وهو مقيد في السجن، ومع ذلك يكرر الدعوة إلى الفرح. السلام الإلهي «يحفظ» القلب والفكر كحارس عسكري عند بوابة النفس، والآية ١٣ تُفهم في سياق الاكتفاء في الضيق والرخاء على السواء.',
    commentaryEn:
      'Written from Roman imprisonment, Paul’s call to rejoice shows that divine peace guards heart and mind like a sentinel. Verse 13 stands specifically in the context of enduring both scarcity and plenty.',
    crossRefs: ['٢ كورنثوس ١٢ : ٩', 'إشعياء ٢٦ : ٣', 'مزمور ١٦ : ١١'],
  },
  {
    id: 'sn-heb-11',
    bookId: 'HEB',
    chapter: 11,
    verseStart: 1,
    verseEnd: 6,
    titleAr: 'تعريف الإيمان وسحابة الشهود',
    titleEn: 'The Definition of Faith & Hall of Witnesses',
    commentaryAr:
      'الإيمان في الرسالة إلى العبرانيين ليس توهماً بل «الثقة بما يُرجى والإيقان بأمور لا تُرى». يستعرض الأصحاح أبطال العهد القديم ليؤكد أنهم عبروا بالتجارب ناظرين إلى المدينة الباقية.',
    commentaryEn:
      'Faith is defined as confident assurance of things hoped for and conviction of the unseen. Tracing Old Testament heroes encourages endurance until the end.',
    crossRefs: ['رومية ١٠ : ١٧', '٢ كورنثوس ٥ : ٧', 'عبرانيين ١٢ : ١'],
  },
  {
    id: 'sn-rev-21',
    bookId: 'REV',
    chapter: 21,
    verseStart: 1,
    verseEnd: 5,
    titleAr: 'السماء الجديدة وأورشليم السمائية',
    titleEn: 'New Heaven, New Earth & the Holy City',
    commentaryAr:
      'ذروة الكتاب المقدس: سكنى الله الأبدية مع البشرية المفدية، حيث يمسح الله كل دمعة من عيونهم ولا يكون موت ولا حزن ولا صراخ فيما بعد لأن الأمور الأولى قد مضت.',
    commentaryEn:
      'Scripture culminates in God dwelling forever with redeemed humanity: every tear wiped away, death abolished, and all things made new.',
    crossRefs: ['إشعياء ٦٥ : ١٧', '١ كورنثوس ١٥ : ٥٤', 'يوحنا ١٤ : ٢'],
  },
];

export const CHAPTER_SUMMARIES: Record<string, { ar: string; en: string }> = {
  GEN: {
    ar: 'سفر البدايات: الخليقة، السقوط، الطوفان، وعهد الله مع الآباء إبراهيم وإسحق ويعقوب ويوسف.',
    en: 'The Book of Beginnings: Creation, the Fall, the Flood, and God’s covenant with Abraham, Isaac, Jacob, and Joseph.',
  },
  EXO: {
    ar: 'سفر الفداء والتحرير: عبور البحر الأحمر، المن السماوي، الوصايا العشر، وخيمة الاجتماع.',
    en: 'Redemption from bondage, the Red Sea crossing, the Ten Commandments, and the Tabernacle.',
  },
  PSA: {
    ar: 'كتاب صلوات الكنيسة وتسابيحها عبر الأجيال؛ يضم مئة وخمسين مزموراً بين التضرع والشكر والتسبيح والنبوات.',
    en: 'The prayer book and hymnal of God’s people: 150 psalms of lament, thanksgiving, praise, and messianic hope.',
  },
  PRO: {
    ar: 'دليل الحكمة العملية اليومية: مخافة الرب رأس المعرفة، الأمانة، ضبط اللسان، وبناء الأسرة.',
    en: 'Practical wisdom for daily life rooted in the fear of the Lord.',
  },
  ISA: {
    ar: 'النبي الإنجيلي للعهد القديم؛ يجمع بين إنذار التوبة، تعزية شعب الله، ونبوات التجسد والصليب.',
    en: 'The evangelical prophet of the Old Testament combining calls to holiness and vivid prophecies of Christ.',
  },
  MAT: {
    ar: 'البشارة التي تقدم يسوع المسيح ملكاً ومعلماً ومتمماً لنبوات العهد القديم.',
    en: 'Gospel presenting Jesus Christ as the promised King, Teacher, and fulfillment of Old Testament prophecy.',
  },
  MRK: {
    ar: 'أقصر الأناجيل وأكثرها حركة؛ يركز على خدمة المسيح العجيبة وبذل نفسه فدية عن كثيرين.',
    en: 'Fast-paced Gospel highlighting Jesus’ works of compassion and His self-giving ransom on the cross.',
  },
  LUK: {
    ar: 'بشارة الرحمة والشمولية؛ تبرز حنو المسيح نحو الفقراء، المرأة، الخطاة التائبين، وعمل الروح القدس.',
    en: 'Gospel of mercy and compassion, emphasizing prayer, the outcast, and the work of the Holy Spirit.',
  },
  JHN: {
    ar: 'الإنجيل اللاهوتي العميق؛ يقدم سبع آيات وسبعة تصريحات «أنا هو» لإعلان لاهوت المسيح والحياة الأبدية.',
    en: 'Theological Gospel structured around seven signs and seven "I Am" declarations revealing Christ as eternal Word.',
  },
  ACT: {
    ar: 'تاريخ الكنيسة الأولى وانتشار الإنجيل بقوة الروح القدس من أورشليم إلى أقصى الأرض.',
    en: 'History of the early Church as the Spirit empowers the apostles from Jerusalem to Rome.',
  },
  ROM: {
    ar: 'العرض اللاهوتي الأشمل للإنجيل: التبرير بالإيمان، الحياة بالروح، والرجاء الذي لا يخزي.',
    en: 'Paul’s grand exposition of the Gospel: justification by faith, life in the Spirit, and unconquerable grace.',
  },
  '1CO': {
    ar: 'رسالة معالجة انقسامات الكنيسة، قداسة الجسد، نشيد المحبة، وحتمية القيامة.',
    en: 'Addressing church unity, holiness, spiritual gifts, the hymn of love, and Christ’s resurrection.',
  },
  GAL: {
    ar: 'إنجيل الحرية المسيحية والتبرير بالإيمان العامل بالمحبة، وثمر الروح القدس.',
    en: 'The charter of Christian liberty, justification by faith, and the fruit of the Spirit.',
  },
  EPH: {
    ar: 'رسالة الكنيسة جسد المسيح، الوحدة الروحية، وسلاح الله الكامل في الجهاد الروحي.',
    en: 'The Church as Christ’s body, spiritual unity, and the full armor of God.',
  },
  PHP: {
    ar: 'رسالة الفرح المسيحي الحقيقي والاكتفاء في كل ظرف بشركة آلام المسيح وقيامته.',
    en: 'Letter of unshakeable joy, humility of Christ, and peace surpassing understanding.',
  },
  HEB: {
    ar: 'تفوق كهنوت المسيح الأبدي وذبيحته الواحدة، وسحابة الشهود المدعوين للثبات.',
    en: 'Supremacy of Christ’s eternal priesthood and the great cloud of witnesses.',
  },
  JAS: {
    ar: 'الحكمة العملية في التجارب: الإيمان الحي العامل بالرحمة ولجم اللسان.',
    en: 'Practical Christian maturity: living faith expressed through mercy and wisdom.',
  },
  '1PE': {
    ar: 'تعزية المتألمين من أجل المسيح، الكهنوت الملوكي للمؤمنين، والرجاء الحي.',
    en: 'Encouragement amid trials through the living hope of Christ’s resurrection.',
  },
  '1JN': {
    ar: 'رسالة الشركة والمحبة: الله نور والله محبة، واليقين في الحياة الأبدية.',
    en: 'Fellowship with the Father and Son: God is light, God is love, and assurance of life.',
  },
  REV: {
    ar: 'سفر الرجاء السماوي والنصرة النهائية للحمل المذبوح وأورشليم الجديدة.',
    en: 'Apocalyptic hope unveiling the Lamb’s victory and the eternal New Jerusalem.',
  },
};
