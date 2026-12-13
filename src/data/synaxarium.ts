import { SynaxariumStory } from '../types';

export interface CopticDateInfo {
  year: number;
  month: number; // 1-13
  day: number; // 1-30
  monthAr: string;
  monthEn: string;
  formattedAr: string;
  formattedEn: string;
  key: string; // e.g. "4-4" (month-day)
}

export const COPTIC_MONTHS: Array<{ month: number; ar: string; en: string }> = [
  { month: 1, ar: 'توت', en: 'Tout' },
  { month: 2, ar: 'بابه', en: 'Baba' },
  { month: 3, ar: 'هاتور', en: 'Hathor' },
  { month: 4, ar: 'كيهك', en: 'Kiahk' },
  { month: 5, ar: 'طوبة', en: 'Toba' },
  { month: 6, ar: 'أمشير', en: 'Amshir' },
  { month: 7, ar: 'برمهات', en: 'Baramhat' },
  { month: 8, ar: 'برمودة', en: 'Baramouda' },
  { month: 9, ar: 'بشنس', en: 'Bashans' },
  { month: 10, ar: 'بؤونة', en: 'Paona' },
  { month: 11, ar: 'أبيب', en: 'Epep' },
  { month: 12, ar: 'مسرى', en: 'Mesra' },
  { month: 13, ar: 'النسئ', en: 'Nasie' },
];

function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

function toArabicDigits(val: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(val).replace(/\d/g, (d) => digits[Number(d)] ?? d);
}

export function getCopticDate(date: Date = new Date()): CopticDateInfo {
  const jdn = gregorianToJdn(date.getFullYear(), date.getMonth() + 1, date.getDate());
  // Coptic epoch in JDN: 29 August 284 AD (Julian) = JDN 1825030
  const COPTIC_EPOCH = 1825030;
  const daysSinceEpoch = jdn - COPTIC_EPOCH;
  const year = Math.floor((4 * daysSinceEpoch + 1463) / 1461);
  const yearStart =
    COPTIC_EPOCH + 365 * (year - 1) + Math.floor((year - 1) / 4);
  const dayOfYear = jdn - yearStart; // 0-indexed
  const month = Math.floor(dayOfYear / 30) + 1;
  const day = (dayOfYear % 30) + 1;
  const monthMeta = COPTIC_MONTHS[month - 1] || COPTIC_MONTHS[0];

  return {
    year,
    month,
    day,
    monthAr: monthMeta.ar,
    monthEn: monthMeta.en,
    formattedAr: `${toArabicDigits(day)} ${monthMeta.ar} ${toArabicDigits(year)} ش`,
    formattedEn: `${day} ${monthMeta.en} ${year} A.M.`,
    key: `${month}-${day}`,
  };
}

export function copticToGregorianDate(copticYear: number, month: number, day: number): Date {
  const COPTIC_EPOCH = 1825030;
  const jdn =
    COPTIC_EPOCH +
    365 * (copticYear - 1) +
    Math.floor((copticYear - 1) / 4) +
    (month - 1) * 30 +
    (day - 1);

  const f = jdn + 1401 + Math.floor((Math.floor((4 * jdn + 274277) / 146097) * 3) / 4) - 38;
  const e = 4 * f + 3;
  const g = Math.floor((e % 1461) / 4);
  const h = 5 * g + 2;
  const gregDay = Math.floor((h % 153) / 5) + 1;
  const gregMonth = ((Math.floor(h / 153) + 2) % 12) + 1;
  const gregYear = Math.floor(e / 1461) - 4716 + Math.floor((12 + 2 - gregMonth) / 12);
  return new Date(gregYear, gregMonth - 1, gregDay);
}

export function formatIsoDateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface OfflineSynaxariumRecord {
  storiesAr: SynaxariumStory[];
  storiesEn: SynaxariumStory[];
}

export const OFFLINE_SYNAXARIUM_MAP: Record<string, OfflineSynaxariumRecord> = {
  '1-1': {
    storiesAr: [
      {
        id: '1-1-nayrouz',
        title: 'عيد النيروز المبارك — رأس السنة القبطية وتذكار الشهداء',
        paragraphs: [
          'في مثل هذا اليوم تحتفل الكنيسة القبطية الأرثوذكسية برأس السنة القبطية المباركة (عيد النيروز) وتذكار الآباء الشهداء الأطهار الذين سفكوا دماءهم على اسم السيد المسيح.',
          'يرجع تقويم الشهداء إلى سنة ٢٨٤ ميلادية تكريماً لصمود الشهداء وإيمانهم الحي حتى النفس الأخير.',
        ],
      },
    ],
    storiesEn: [
      {
        id: '1-1-nayrouz',
        title: 'Feast of Nayrouz — Coptic New Year & Commemoration of the Martyrs',
        paragraphs: [
          'On this blessed day the Coptic Orthodox Church celebrates Nayrouz, the Coptic New Year and Feast of the Martyrs.',
          'The Era of the Martyrs dates to 284 A.D., honoring the steadfast witness of those who confessed Christ unto death.',
        ],
      },
    ],
  },
  '4-4': {
    storiesAr: [
      {
        id: '4-4-andrew',
        title: 'استشهاد القديس أندراوس الرسول أخو القديس بطرس',
        paragraphs: [
          'في مثل هذا اليوم من سنة ٦٢ ميلادية استشهد القديس أندراوس الرسول أخو القديس بطرس. وُلد في بيت صيدا بالجليل وكان صياداً وتلميذاً ليوحنا المعمدان الذي أرشده إلى حمل الله السيد المسيح، فصار أحد التلاميذ الاثني عشر.',
          'بعد حلول الروح القدس في يوم الخمسين بشر بالإنجيل في بلاد الشام وآسيا الصغرى وأخائية، وأخيراً نال إكليل الشهادة في مدينة باتراس ببلاد اليونان مصلوباً على صليب بشكل حرف X وبقي يعظ ويثبت المؤمنين يومين حتى أسلم روحه الطاهرة بيد الرب.',
        ],
      },
      {
        id: '4-4-yohanna',
        title: 'تذكار تكريس كنيسة الشهيد مار يوحنا الهرقلي بأم القصور',
        paragraphs: [
          'تعيّد الكنيسة أيضاً بتذكار تكريس بيعة الشهيد يوحنا الهرقلي الذي استشهد في ٤ بؤونة وجسده محفوظ في قرية أم القصور بمحافظة أسيوط.',
        ],
      },
    ],
    storiesEn: [
      {
        id: '4-4-andrew',
        title: 'Martyrdom of St. Andrew the Apostle, Brother of St. Peter',
        paragraphs: [
          'On this day in 62 A.D., St. Andrew the Apostle, brother of St. Peter, attained martyrdom. Born in Bethsaida of Galilee, he first followed John the Baptist, who pointed him to Christ.',
          'After Pentecost he preached the Gospel across Syria, Asia Minor, and Greece, finishing his race in Patras upon an X-shaped cross while encouraging believers for two days until his departure.',
        ],
      },
    ],
  },
  '4-29': {
    storiesAr: [
      {
        id: '4-29-nativity',
        title: 'عيد الميلاد المجيد — ميلاد السيد المسيح بالجسد',
        paragraphs: [
          'تحتفل الكنيسة القبطية الأرثوذكسية بعيد ميلاد ربنا وإلهنا ومخلصنا يسوع المسيح بالجسد من القديسة العذراء مريم في بيت لحم اليهودية، المجد لله في الأعالي وعلى الأرض السلام وبالناس المسرة.',
        ],
      },
    ],
    storiesEn: [
      {
        id: '4-29-nativity',
        title: 'Feast of the Glorious Nativity of Our Lord Jesus Christ',
        paragraphs: [
          'Today the Coptic Orthodox Church celebrates the Nativity of our Lord and Savior Jesus Christ in Bethlehem of Judea, fulfilling the prophecies of peace and salvation.',
        ],
      },
    ],
  },
  '5-11': {
    storiesAr: [
      {
        id: '5-11-epiphany',
        title: 'عيد الغطاس المجيد — معمودية السيد المسيح في نهر الأردن',
        paragraphs: [
          'في مثل هذا اليوم اعتمد السيد المسيح من يد القديس يوحنا المعمدان في نهر الأردن، وانفتحت السماوات وحل الروح القدس بهيئة حمامة وسُمع صوت الآب: هذا هو ابني الحبيب الذي به سررت.',
        ],
      },
    ],
    storiesEn: [
      {
        id: '5-11-epiphany',
        title: 'Feast of Theophany (Epiphany) — Baptism of Christ',
        paragraphs: [
          'On this day our Lord Jesus Christ was baptized by John the Baptist in the Jordan River, manifesting the Holy Trinity to the world.',
        ],
      },
    ],
  },
  '8-30': {
    storiesAr: [
      {
        id: '8-30-mark',
        title: 'استشهاد القديس مرقس الرسول الإنجيلي كاروز الديار المصرية',
        paragraphs: [
          'في مثل هذا اليوم استشهد القديس مرقس الرسول مؤسس كنيسة الإسكندرية وكاروز الديار المصرية وأحد السبعين رسولاً وكاتب الإنجيل الثاني، بعد أن أنار أرض مصر بالإيمان بالمسيح.',
        ],
      },
    ],
    storiesEn: [
      {
        id: '8-30-mark',
        title: 'Martyrdom of St. Mark the Evangelist, Apostle to Egypt',
        paragraphs: [
          'Today we commemorate the martyrdom of St. Mark the Evangelist, founder of the See of Alexandria who brought the Gospel light to Egypt.',
        ],
      },
    ],
  },
  '9-24': {
    storiesAr: [
      {
        id: '9-24-holy-family',
        title: 'عيد دخول السيد المسيح والعائلة المقدسة أرض مصر',
        paragraphs: [
          'في مثل هذا اليوم دخل السيد المسيح له المجد مع والدته القديسة العذراء مريم والقديس يوسف النجار إلى أرض مصر، لتتحقق نبوة إشعياء: مبارك شعبي مصر.',
        ],
      },
    ],
    storiesEn: [
      {
        id: '9-24-holy-family',
        title: 'Feast of the Entry of the Holy Family into Egypt',
        paragraphs: [
          'Today the Church commemorates the arrival of the Lord Christ, St. Mary, and St. Joseph in Egypt, fulfilling Isaiah’s prophecy: "Blessed be Egypt My people."',
        ],
      },
    ],
  },
};

export function getOfflineSynaxariumStories(
  copticDate: CopticDateInfo,
  lang: 'ar' | 'en'
): SynaxariumStory[] {
  const entry = OFFLINE_SYNAXARIUM_MAP[copticDate.key];
  if (entry) {
    return lang === 'ar' ? entry.storiesAr : entry.storiesEn;
  }
  if (lang === 'ar') {
    return [
      {
        id: `offline-${copticDate.key}`,
        title: `تذكار قديسي يوم ${copticDate.formattedAr}`,
        paragraphs: [
          `اليوم المبارك ${copticDate.formattedAr} من الشهر القبطي المبارك ${copticDate.monthAr}. نصلي مع الكنيسة الجامعة طالبين بركة شفاعة السيدة العذراء مريم والملائكة والرسل والشهداء والقديسين الذين أرضوا الرب بأعمالهم الصالحة.`,
          'عند توفر الاتصال بالإنترنت يتم جلب نص السنكسار الكامل وقراءات القطمارس اليومية تلقائياً.',
        ],
      },
    ];
  }
  return [
    {
      id: `offline-${copticDate.key}`,
      title: `Saints Commemorated on ${copticDate.formattedEn}`,
      paragraphs: [
        `Today is ${copticDate.formattedEn} of the blessed Coptic month of ${copticDate.monthEn}. We ask the prayers and intercession of the Virgin Mary, the apostles, martyrs, and all saints remembered on this day.`,
        'Full daily Synaxarium narratives and Katameros Scripture readings load automatically when online.',
      ],
    },
  ];
}
