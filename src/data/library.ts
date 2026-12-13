export interface ChristianFilm {
  id: string;
  titleAr: string;
  titleEn: string;
  categoryAr: string;
  categoryEn: string;
  duration: string;
  year: string;
  posterUrl?: string;
  synopsisAr: string;
  synopsisEn: string;
  videoUrl?: string;
  relatedChannelId?: string;
  scriptureRefAr: string;
  scriptureRefEn: string;
  isCustom?: boolean;
}

export interface ChristianHymn {
  id: string;
  titleAr: string;
  titleEn: string;
  albumAr: string;
  albumEn: string;
  singerAr: string;
  singerEn: string;
  categoryAr: string;
  categoryEn: string;
  duration: string;
  accentHex?: string;
  audioUrl?: string;
  relatedRadioId?: string;
  lyricsAr: string[];
  lyricsEn: string[];
  isCustom?: boolean;
}

export const CHRISTIAN_FILMS: ChristianFilm[] = [
  {
    id: 'film-jesus-arabic',
    titleAr: 'فيلم حياة السيد المسيح (النسخة العربية الكاملة)',
    titleEn: 'The JESUS Film — Full Arabic Edition',
    categoryAr: 'السيرة الإنجيلية',
    categoryEn: 'Gospel Biography',
    duration: '02:07:00',
    year: '1979',
    posterUrl: '/src/assets/images/film_jesus_cover_1797087254086.jpg',
    synopsisAr:
      'العمل السينمائي الكلاسيكي المأخوذ حرفياً عن إنجيل معلمنا لوقا باللغة العربية الفصحى، يروي ميلاد السيد المسيح ومعجزاته وصلبه وقيامته المجيدة.',
    synopsisEn:
      'The classic Arabic adaptation faithfully drawn from the Gospel of Luke, depicting Christ’s birth, ministry, crucifixion, and resurrection.',
    videoUrl:
      'https://archive.org/download/jesus-film-arabic-modern-standard/JESUS%20Film%20Arabic%20Modern%20Standard.mp4',
    scriptureRefAr: 'إنجيل لوقا ١ - ٢٤',
    scriptureRefEn: 'Luke 1–24',
  },
  {
    id: 'film-st-mark',
    titleAr: 'سيرة القديس مرقس الرسول — كاروز الديار المصرية',
    titleEn: 'Life of St. Mark — Apostle to Egypt',
    categoryAr: 'سير القديسين',
    categoryEn: 'Saints & Martyrs',
    duration: '01:28:00',
    year: 'وثائقي كنسي',
    posterUrl: '/src/assets/images/film_st_mark_cover_1797087254686.jpg',
    synopsisAr:
      'يتناول رحلة القديس مرقس منذ العلية في أورشليم وخدمته مع بولس وبرنابا، وصولاً إلى دخوله الإسكندرية وتأسيس الكنيسة القبطية.',
    synopsisEn:
      'Chronicles St. Mark’s journey from the Upper Room in Jerusalem to founding the Church of Alexandria.',
    relatedChannelId: 'aghapy',
    scriptureRefAr: 'أعمال الرسل ١٢ : ١٢',
    scriptureRefEn: 'Acts 12:12',
  },
  {
    id: 'film-holy-family',
    titleAr: 'رحلة العائلة المقدسة في أرض مصر',
    titleEn: 'The Holy Family’s Journey in Egypt',
    categoryAr: 'تاريخ ووثائقي',
    categoryEn: 'Historical Documentary',
    duration: '00:54:00',
    year: 'وثائقي',
    posterUrl: '/src/assets/images/film_holy_family_cover_1797087256008.jpg',
    synopsisAr:
      'توثيق تاريخي وأثري للمحطات التي باركتها العائلة المقدسة في مصر من العريش ووادي النطرون والمطرية حتى دير المحرق بأسيوط.',
    synopsisEn:
      'Historical documentary tracing the path of the Holy Family across Egypt from Sinai to Mount Qusqam.',
    relatedChannelId: 'ctv',
    scriptureRefAr: 'متى ٢ : ١٣ - ١٥',
    scriptureRefEn: 'Matthew 2:13–15',
  },
  {
    id: 'film-st-anthony',
    titleAr: 'الأنبا أنطونيوس — كوكب البرية وأب الرهبان',
    titleEn: 'St. Anthony the Great — Father of Monks',
    categoryAr: 'سير القديسين',
    categoryEn: 'Saints & Martyrs',
    duration: '01:35:00',
    year: 'تراث قبطي',
    synopsisAr:
      'قصة الشاب المصري الذي سمع صوت الإنجيل فترك كل شيء وتوحد في الصحراء الشرقية ليؤسس الرهبنة المسيحية في العالم.',
    synopsisEn:
      'Story of the young Egyptian who obeyed Christ’s call to sell all and pioneered Christian monasticism.',
    relatedChannelId: 'logos',
    scriptureRefAr: 'متى ١٩ : ٢١',
    scriptureRefEn: 'Matthew 19:21',
  },
];

export const CHRISTIAN_HYMNS: ChristianHymn[] = [
  {
    id: 'hymn-sheri',
    titleAr: 'لحن شيري ني ماريا (السلام لكِ يا مريم)',
    titleEn: 'Sheri Ne Maria — Coptic Marian Hymn',
    albumAr: 'ألبوم التسبحة الكيهكية',
    albumEn: 'Kiahk Midnight Praise',
    singerAr: 'خورس الكنيسة القبطية',
    singerEn: 'Coptic Liturgical Choir',
    categoryAr: 'ألحان قبطية',
    categoryEn: 'Coptic Hymns',
    duration: '05:40',
    accentHex: '#0D5C63',
    relatedRadioId: 'radio-liturgies',
    lyricsAr: [
      'شيري ني ماريا تي اتشرومبي اثنيسوس، ثي إيتاسميسي نان إمبي لوغوس.',
      'السلام لكِ يا مريم الحمامة الحسنة، التي ولدت لنا الله الكلمة.',
      'أنتِ هي العليقة التي رآها موسى النبي في البرية والنار مشتعلة فيها ولم تحترق.',
      'يا مملوءة نعمةً الرب معكِ، اشفعى فينا أمام مخلصنا الصالح ليغفر لنا خطايانا.',
    ],
    lyricsEn: [
      'Hail to you, O Mary, the fair dove, who bore for us God the Word.',
      'You are the burning bush seen by Moses in the desert, aflame yet unconsumed.',
      'Full of grace, the Lord is with you; intercede for us before our Good Savior.',
    ],
  },
  {
    id: 'hymn-albak-hanen',
    titleAr: 'قلبك حنين يا يسوع',
    titleEn: 'Your Heart Is Tender, O Jesus',
    albumAr: 'ألبوم مراثي ونعمة',
    albumEn: 'Songs of Grace',
    singerAr: 'فريق الترنيم العربي',
    singerEn: 'Arabic Worship Choir',
    categoryAr: 'ترانيم تعزية',
    categoryEn: 'Comfort & Worship',
    duration: '04:50',
    accentHex: '#6B4C7B',
    relatedRadioId: 'radio-hymns',
    lyricsAr: [
      'قلبك حنين يا يسوع على اللي راجع ليك، تمسح دموعه بإيديك وتضمه بين إيديك.',
      'مهما تكون خطيتي وأنا بعيد عن بيتي، صوتك بيناديني والنعمة بتكفيني.',
      'أرفع عينيّ إليك يا راعيّ الأمين، فيك السلام والرجاء وكل أيام السنين.',
    ],
    lyricsEn: [
      'Your heart is compassionate, O Jesus, toward every soul returning to You.',
      'Your grace is sufficient and Your gentle voice calls us back home.',
      'I lift my eyes to You, faithful Shepherd, my peace through every season.',
    ],
  },
  {
    id: 'hymn-elahi-elahi',
    titleAr: 'إلهي إلهي كن لي معيناً',
    titleEn: 'My God, My God, Be My Helper',
    albumAr: 'ألبوم صلوات السحر',
    albumEn: 'Morning Prayers',
    singerAr: 'مرتلو الكنيسة الشرقية',
    singerEn: 'Eastern Christian Singers',
    categoryAr: 'صلاة وتضرع',
    categoryEn: 'Prayer & Supplication',
    duration: '06:15',
    accentHex: '#C69214',
    relatedRadioId: 'prayer-radio',
    lyricsAr: [
      'إلهي إلهي كن لي معيناً، فأنت رجائي وأنت سندي.',
      'في ضيق طريقي أضيء بنورك، وثبت خطاي على صخرتك.',
      'لك المجد والقوة إلى الأبد يا مخلص النفوس.',
    ],
    lyricsEn: [
      'My God, my God, be my helper, for You are my hope and my refuge.',
      'In narrow paths shine Your light, and anchor my steps upon Your rock.',
      'To You be glory and power forever, Savior of souls.',
    ],
  },
  {
    id: 'hymn-agios',
    titleAr: 'أجيوس أو ثيئوس (قدوس الله)',
    titleEn: 'Agios O Theos — Trisagion Hymn',
    albumAr: 'ألبوم القداس الباسيلي',
    albumEn: 'Divine Liturgy Chants',
    singerAr: 'التراث الأرثوذكسي',
    singerEn: 'Orthodox Liturgical Chant',
    categoryAr: 'ألحان قبطية',
    categoryEn: 'Orthodox Chants',
    duration: '04:30',
    accentHex: '#0D5C63',
    relatedRadioId: 'radio-liturgies',
    lyricsAr: [
      'قدوس الله، قدوس القوي، قدوس الحي الذي لا يموت، ارحمنا.',
      'قدوس الله، قدوس القوي، قدوس الحي الذي لا يموت، الذي صُلب عنا ارحمنا.',
      'يا قدوس ارحمنا، يا قدوس ارحمنا، تراءف على عبيدك وبارك ميراثك.',
    ],
    lyricsEn: [
      'Holy God, Holy Mighty, Holy Immortal, have mercy upon us.',
      'Holy God, Holy Mighty, Holy Immortal, who was crucified for us, have mercy upon us.',
      'Be merciful unto us, O Lord, and bless Your inheritance.',
    ],
  },
  {
    id: 'hymn-wast-elbahr',
    titleAr: 'وسط البحر الهائج — إنت بتطمني',
    titleEn: 'Amid the Raging Sea — You Give Me Peace',
    albumAr: 'ألبوم أشرق بنورك',
    albumEn: 'Shine Your Light',
    singerAr: 'فريق التسبيح العربي',
    singerEn: 'Arabic Praise Ensemble',
    categoryAr: 'ترانيم تسبيح',
    categoryEn: 'Praise Hymns',
    duration: '05:12',
    accentHex: '#6B4C7B',
    relatedRadioId: 'tasabih',
    lyricsAr: [
      'وسط البحر الهائج والموج العالي، صوتك يهمس في قلبي: أنا معاك لا تخف.',
      'سفينة حياتي في إيدك أمينة، وعينك سهرانة علينا في كل حين.',
      'هسبّح اسمك مهما كانت الظروف، لأنك إلهي الغالب على كل خوف.',
    ],
    lyricsEn: [
      'Amid the raging sea and high waves, Your voice whispers: I am with you, do not fear.',
      'My vessel rests safely in Your hands under Your watchful care.',
      'I will praise Your name in every storm, for You conquer every fear.',
    ],
  },
];
