import { Language } from '../types';

export const UI_COPY: Record<
  Language,
  {
    brand: string;
    brandEn: string;
    nav: {
      tv: string;
      radio: string;
      bible: string;
      agpeya: string;
      library: string;
      settings: string;
    };
    actions: {
      addChannel: string;
      download: string;
      play: string;
      pause: string;
      stop: string;
      mute: string;
      unmute: string;
      fullscreen: string;
      favorite: string;
      favorited: string;
      copyUrl: string;
      copied: string;
      retry: string;
      openInBible: string;
      listenChapter: string;
      stopAudio: string;
      save: string;
      cancel: string;
      delete: string;
      close: string;
      prevVerse: string;
      nextVerse: string;
      listenReflection: string;
      favoritesOnly: string;
      allItems: string;
    };
    hero: {
      kicker: string;
      title: string;
      subtitle: string;
      presenterLabel: string;
      presenterName: string;
      dailyVerseLabel: string;
    };
    tv: {
      sectionTitle: string;
      sectionSubtitle: string;
      searchPlaceholder: string;
      nowPlaying: string;
      liveLabel: string;
      streamErrorTitle: string;
      streamErrorDesc: string;
      portalNoticeTitle: string;
      portalNoticeDesc: string;
      attachStreamPlaceholder: string;
      attachStreamBtn: string;
      openOfficialPortal: string;
      showMoreChannels: string;
      showLessChannels: string;
      categories: {
        all: string;
        coptic: string;
        evangelical: string;
        catholic: string;
        kids_praise: string;
        destinations: string;
        custom: string;
      };
      emptyTitle: string;
      emptyDesc: string;
    };
    radio: {
      sectionTitle: string;
      sectionSubtitle: string;
      searchPlaceholder: string;
      nowListening: string;
      selectStation: string;
      audioError: string;
      liveBadge: string;
      categories: {
        all: string;
        orthodox: string;
        worship: string;
        general: string;
        custom: string;
      };
      emptyTitle: string;
      emptyDesc: string;
    };
    library: {
      sectionTitle: string;
      sectionSubtitle: string;
      tabBible: string;
      tabSynaxarium: string;
      tabAgpeya: string;
      tabHymns: string;
      tabFilms: string;
      tabSermons: string;
      addFilmBtn: string;
      addHymnBtn: string;
      customTitleLabel: string;
      customUrlLabel: string;
      lyricsLabel: string;
      filmChannelNotice: string;
      watchOnChannel: string;
      reciteHymn: string;
      listenLiveRadio: string;
      albumsLabel: string;
    };
    synaxarium: {
      sectionTitle: string;
      sectionSubtitle: string;
      copticDateLabel: string;
      todayBtn: string;
      prevDay: string;
      nextDay: string;
      pickDate: string;
      listenBtn: string;
      readingsTitle: string;
      commemoration: string;
      openSynaxarium: string;
      dailyLabel: string;
    };
    agpeya: {
      kicker: string;
      sectionTitle: string;
      sectionSubtitle: string;
      currentHourTag: string;
      listenBtn: string;
      openAgpeya: string;
      dailyLabel: string;
    };
    bible: {
      sectionTitle: string;
      sectionSubtitle: string;
      oldTestament: string;
      newTestament: string;
      searchBooks: string;
      chapter: string;
      translation: string;
      fontSize: string;
      studyNotesTab: string;
      myNotesTab: string;
      audioPlayerTitle: string;
      narratorLabel: string;
      narratorAdel: string;
      narratorTts: string;
      adelAudioHint: string;
      ttsFallbackNotice: string;
      loadingChapter: string;
      errorLoading: string;
      crossRefs: string;
      addPersonalNote: string;
      notePlaceholder: string;
      saveNote: string;
      noPersonalNotes: string;
      noStudyNotesForChapter: string;
      verseBookmarkTip: string;
      speed: string;
    };
    sermons: {
      sectionTitle: string;
      sectionSubtitle: string;
      allTopics: string;
      allSpeakers: string;
      allTypes: string;
      typeSermon: string;
      typeLiturgy: string;
      typePraise: string;
      typeReflection: string;
      listenSermon: string;
      stopSermon: string;
      outlineTitle: string;
      keyQuoteTitle: string;
      scriptureBasis: string;
      searchPlaceholder: string;
      savedSermons: string;
    };
    addModal: {
      title: string;
      subtitle: string;
      modeSingle: string;
      modeM3u: string;
      channelType: string;
      typeTv: string;
      typeRadio: string;
      nameAr: string;
      nameEn: string;
      streamUrl: string;
      category: string;
      country: string;
      description: string;
      logoUrlLabel: string;
      uploadLogoBtn: string;
      m3uPasteLabel: string;
      m3uPastePlaceholder: string;
      m3uImportTarget: string;
      importBtn: string;
      validationUrl: string;
      validationName: string;
      addedSuccess: string;
      importedCount: string;
    };
    settings: {
      sectionTitle: string;
      sectionSubtitle: string;
      languageLabel: string;
      languageDesc: string;
      themeLabel: string;
      themeDesc: string;
      lightMode: string;
      darkMode: string;
      sleepTimerLabel: string;
      sleepTimerDesc: string;
      sleepOff: string;
      sleepRemaining: string;
      minutesUnit: string;
      addChannelLabel: string;
      addChannelDesc: string;
      defaultBibleLabel: string;
      fontSizeLabel: string;
      customChannelsLabel: string;
      customChannelsDesc: string;
      noCustomChannels: string;
      backupLabel: string;
      backupDesc: string;
      exportBtn: string;
      importBtn: string;
      resetBtn: string;
      resetConfirm: string;
      aboutTitle: string;
      aboutBody: string;
      presenterCredit: string;
    };
    footer: {
      brandLine: string;
      presenter: string;
      note: string;
    };
  }
> = {
  ar: {
    brand: 'شيري تي في',
    brandEn: 'Sheri TV',
    nav: {
      tv: 'القنوات',
      radio: 'الراديو',
      bible: 'الكتاب',
      agpeya: 'الأجبية',
      library: 'المكتبة',
      settings: 'الإعدادات',
    },
    actions: {
      addChannel: 'إضافة قناة',
      download: 'تحميل',
      play: 'تشغيل',
      pause: 'إيقاف مؤقت',
      stop: 'إيقاف',
      mute: 'كتم الصوت',
      unmute: 'تشغيل الصوت',
      fullscreen: 'ملء الشاشة',
      favorite: 'إضافة للمفضلة',
      favorited: 'في المفضلة',
      copyUrl: 'نسخ الرابط',
      copied: 'تم النسخ',
      retry: 'إعادة المحاولة',
      openInBible: 'اقرأ في الكتاب المقدس',
      listenChapter: 'استماع للأصحاح',
      stopAudio: 'إيقاف الصوت',
      save: 'حفظ',
      cancel: 'إلغاء',
      delete: 'حذف',
      close: 'إغلاق',
      prevVerse: 'الآية السابقة',
      nextVerse: 'الآية التالية',
      listenReflection: 'استماع للتأمل',
      favoritesOnly: 'المفضلة فقط',
      allItems: 'الكل',
    },
    hero: {
      kicker: 'منصة شيري تي في للبث المسيحي والمكتبات الروحية',
      title: 'شيري تي في — صوت الكنيسة وكلمة الحياة',
      subtitle:
        'تطبيق متكامل يجمع القنوات المسيحية العربية، الإذاعات القبطية والمسيحية، الكتاب المقدس الدراسي بصوت د. عادل نصحي، ومكتبات الترانيم والأفلام والعظات والقداسات.',
      presenterLabel: 'إعداد وتقديم',
      presenterName: 'الشماس عماد ميخائيل',
      dailyVerseLabel: 'آية كل يوم',
    },
    tv: {
      sectionTitle: 'القنوات المسيحية المباشرة',
      sectionSubtitle: 'اضغط على أي بطاقة قناة لتشغيل البث الفوري عبر المشغل المدمج',
      searchPlaceholder: 'ابحث باسم القناة أو التصنيف...',
      nowPlaying: 'يعرض الآن',
      liveLabel: 'بث مباشر',
      streamErrorTitle: 'تعذر تشغيل البث المباشر حالياً',
      streamErrorDesc:
        'قد يتطلب مصدر القناة تحديث الرابط أو يبث في مواعيد محددة. يمكنك إعادة المحاولة أو ربط رابط بث مخصص.',
      portalNoticeTitle: 'البث الرسمي أو رابط مخصص',
      portalNoticeDesc:
        'هذه القناة تبث عبر موقعها الرسمي أو تطبيقها الخاص. يمكنك فتح البث الرسمي أو لصق رابط بث مباشر (.m3u8) لتشغيلها داخل شيري تي في.',
      attachStreamPlaceholder: 'الصق رابط البث المباشر (https://.../playlist.m3u8)',
      attachStreamBtn: 'ربط وتشغيل',
      openOfficialPortal: 'فتح البث الرسمي للقناة',
      showMoreChannels: 'عرض المزيد من القنوات',
      showLessChannels: 'إخفاء القنوات الإضافية',
      categories: {
        all: 'جميع القنوات',
        coptic: 'قبطية أرثوذكسية',
        evangelical: 'إنجيلية وعامة',
        catholic: 'كاثوليكية',
        kids_praise: 'أطفال وتسبيح',
        destinations: 'قنوات الوجهات',
        custom: 'قنوات مضافة',
      },
      emptyTitle: 'لا توجد قنوات مطابقة',
      emptyDesc: 'جرّب تغيير كلمة البحث أو أضف قناة جديدة.',
    },
    radio: {
      sectionTitle: 'الإذاعات القبطية والمسيحية',
      sectionSubtitle: 'بث إذاعي متواصل للكتاب المقدس، القداسات، العظات، والترانيم بضغطة واحدة',
      searchPlaceholder: 'ابحث عن إذاعة أو راديو...',
      nowListening: 'تستمع الآن إلى',
      selectStation: 'اختر محطة راديو لبدء الاستماع الفوري',
      audioError: 'تعذر الاتصال بخادم الإذاعة حالياً. جرّب محطة أخرى أو أعد المحاولة.',
      liveBadge: 'بث إذاعي مباشر',
      categories: {
        all: 'جميع الإذاعات',
        orthodox: 'قبطية وصلوات',
        worship: 'ترانيم وتسابيح',
        general: 'عظات وكتاب مقدس',
        custom: 'إذاعات مضافة',
      },
      emptyTitle: 'لا توجد إذاعات مطابقة',
      emptyDesc: 'عدّل البحث أو أضف إذاعة جديدة من قسم الإعدادات.',
    },
    library: {
      sectionTitle: 'المكتبات المتخصصة',
      sectionSubtitle: 'الكتاب المقدس الدراسي، السنكسار اليومي، مكتبة الترانيم، الأفلام المسيحية، والعظات والقداسات',
      tabBible: 'الكتاب المقدس الدراسي',
      tabSynaxarium: 'السنكسار اليومي',
      tabAgpeya: 'الأجبية المقدسة',
      tabHymns: 'مكتبة الترانيم',
      tabFilms: 'الأفلام المسيحية',
      tabSermons: 'العظات والقداسات',
      addFilmBtn: 'إضافة فيلم',
      addHymnBtn: 'إضافة ترنيمة',
      customTitleLabel: 'العنوان',
      customUrlLabel: 'رابط البث أو الملف (URL)',
      lyricsLabel: 'كلمات أو نبذة مختصرة',
      filmChannelNotice: 'يُعرض هذا الفيلم عبر القنوات المسيحية المباشرة أو يمكنك إرفاق رابط فيديو مباشر.',
      watchOnChannel: 'مشاهدة عبر القناة المباشرة',
      reciteHymn: 'استماع للترنيمة',
      listenLiveRadio: 'فتح إذاعة الترانيم المباشرة',
      albumsLabel: 'الألبومات والترانيم المختارة',
    },
    synaxarium: {
      sectionTitle: 'السنكسار اليومي القبطي',
      sectionSubtitle: 'سير القديسين والشهداء وأعياد الكنيسة القبطية الأرثوذكسية مع قراءات القطمارس اليومي',
      copticDateLabel: 'التاريخ القبطي',
      todayBtn: 'اليوم',
      prevDay: 'اليوم السابق',
      nextDay: 'اليوم التالي',
      pickDate: 'اختر التاريخ',
      listenBtn: 'استماع للسنكسار',
      readingsTitle: 'قراءات القطمارس اليومي',
      commemoration: 'تذكار',
      openSynaxarium: 'قراءة السنكسار اليومي',
      dailyLabel: 'السنكسار اليومي',
    },
    agpeya: {
      kicker: 'كتاب صلوات السواعي القبطية الأرثوذكسية',
      sectionTitle: 'الأجبية المقدسة',
      sectionSubtitle: 'صلوات باكر والثالثة والسادسة والتاسعة والغروب والنوم ونصف الليل والستار بالصوت والنص',
      currentHourTag: 'الساعة الحالية',
      listenBtn: 'استماع للصلاة',
      openAgpeya: 'فتح الأجبية المقدسة',
      dailyLabel: 'الأجبية المقدسة',
    },
    bible: {
      sectionTitle: 'الكتاب المقدس الدراسي — نص وصوت',
      sectionSubtitle: 'قراءة عربية كاملة بالتشكيل مع الاستماع الصوتي بصوت د. عادل نصحي والشروحات الدراسية',
      oldTestament: 'العهد القديم',
      newTestament: 'العهد الجديد',
      searchBooks: 'ابحث عن السفر...',
      chapter: 'الأصحاح',
      translation: 'الترجمة',
      fontSize: 'حجم الخط',
      studyNotesTab: 'الدراسة والتفسير',
      myNotesTab: 'ملاحظاتي المحفوظة',
      audioPlayerTitle: 'المشغل الصوتي للكتاب المقدس',
      narratorLabel: 'القارئ الصوتي',
      narratorAdel: 'صوت د. عادل نصحي (فان دايك)',
      narratorTts: 'القارئ الصوتي العربي المدمج',
      adelAudioHint: 'تشغيل الأصحاح بصوت د. عادل نصحي / تسجيل فان دايك الصوتي',
      ttsFallbackNotice: 'تُقرأ هذه الترجمة عبر القارئ الصوتي العربي المدمج.',
      loadingChapter: 'جاري تحميل نص الأصحاح والتسجيل الصوتي...',
      errorLoading: 'تعذر تحميل النص من الخادم حالياً. تحقق من الاتصال وأعد المحاولة.',
      crossRefs: 'شواهد كتابية مرتبطة',
      addPersonalNote: 'إضافة ملاحظة أو تأمل على الآية',
      notePlaceholder: 'اكتب تأملك أو ملاحظتك الدراسية هنا...',
      saveNote: 'حفظ الملاحظة',
      noPersonalNotes: 'لم تحفظ ملاحظات بعد. اضغط على أي آية لتدوين تأمل.',
      noStudyNotesForChapter: 'استكشف ملخص السفر أو اضغط على أي آية لإضافة ملاحظتك الدراسية.',
      verseBookmarkTip: 'اضغط على أي آية لتدوين ملاحظة دراسية',
      speed: 'السرعة',
    },
    sermons: {
      sectionTitle: 'مكتبة العظات والقداسات',
      sectionSubtitle: 'عظات، قداسات إلهية، تسابيح، وتأملات مرتبة حسب المتحدث والمناسبة والنوع',
      allTopics: 'جميع المناسبات',
      allSpeakers: 'كل المتحدثين',
      allTypes: 'كل الأنواع',
      typeSermon: 'عظات',
      typeLiturgy: 'قداسات',
      typePraise: 'تسابيح',
      typeReflection: 'تأملات',
      listenSermon: 'استماع',
      stopSermon: 'إيقاف الصوت',
      outlineTitle: 'عناصر ومحتوى المادة',
      keyQuoteTitle: 'خلاصة روحية',
      scriptureBasis: 'الشاهد الكتابي',
      searchPlaceholder: 'ابحث بالعنوان أو المتحدث أو المناسبة...',
      savedSermons: 'المحفوظات',
    },
    addModal: {
      title: 'إضافة قناة أو إذاعة إلى شيري تي في',
      subtitle: 'أضف قناة تلفزيون (.m3u8 / .mp4) أو إذاعة راديو (.mp3 / .aac) مع الصورة أو استورد قائمة M3U',
      modeSingle: 'إضافة قناة واحدة',
      modeM3u: 'استيراد قائمة M3U',
      channelType: 'نوع البث',
      typeTv: 'قناة تلفزيون',
      typeRadio: 'محطة راديو',
      nameAr: 'اسم القناة بالعربية',
      nameEn: 'الاسم بالإنجليزية (اختياري)',
      streamUrl: 'رابط البث المباشر (URL)',
      category: 'التصنيف',
      country: 'الدولة / المصدر',
      description: 'وصف مختصر',
      logoUrlLabel: 'صورة / شعار القناة (رابط أو رفع)',
      uploadLogoBtn: 'رفع صورة',
      m3uPasteLabel: 'الصق محتوى ملف M3U هنا',
      m3uPastePlaceholder: '#EXTM3U\n#EXTINF:-1,اسم القناة\nhttps://example.com/stream.m3u8',
      m3uImportTarget: 'استيراد القائمة كـ',
      importBtn: 'استيراد القنوات',
      validationUrl: 'يرجى إدخال رابط بث صحيح يبدأ بـ https:// أو http://',
      validationName: 'يرجى كتابة اسم القناة أو المحطة.',
      addedSuccess: 'تمت الإضافة بنجاح إلى قائمتك.',
      importedCount: 'تم استيراد القنوات بنجاح.',
    },
    settings: {
      sectionTitle: 'إعدادات شيري تي في',
      sectionSubtitle: 'تخصيص اللغة، المظهر الداكن والفاتح، توقيت النوم، وإضافة القنوات والصور',
      languageLabel: 'لغة واجهة التطبيق',
      languageDesc: 'التبديل السلس بين اللغة العربية (يمين لليسار) والإنجليزية (يسار لليمين).',
      themeLabel: 'المظهر (الوضع الداكن والفاتح)',
      themeDesc: 'بدّل بين الوضع الفاتح الهادئ والوضع الداكن المريح للعين.',
      lightMode: 'الوضع الفاتح',
      darkMode: 'الوضع الداكن',
      sleepTimerLabel: 'توقيت النوم (Sleep Timer)',
      sleepTimerDesc: 'إيقاف البث التلفزيوني أو الراديو والصوتيات تلقائياً بعد انتهاء المدة المحددة.',
      sleepOff: 'إيقاف المؤقت',
      sleepRemaining: 'المتبقي قبل الإيقاف التلقائي',
      minutesUnit: 'دقيقة',
      addChannelLabel: 'إضافة قناة أو إذاعة مع صورة الشعار',
      addChannelDesc: 'أضف قناة تلفزيون أو محطة راديو جديدة بالاسم والرابط وصورة الشعار.',
      defaultBibleLabel: 'ترجمة الكتاب المقدس الافتراضية',
      fontSizeLabel: 'حجم خط الكتاب المقدس',
      customChannelsLabel: 'القنوات والإذاعات المضافة',
      customChannelsDesc: 'إدارة أو حذف القنوات والروابط المضافة يدوياً.',
      noCustomChannels: 'لم تقم بإضافة أي قنوات مخصصة بعد.',
      backupLabel: 'التنزيل والنسخ الاحتياطي',
      backupDesc: 'تنزيل التطبيق كملف مستقل أو قائمة M3U أو تصدير بياناتك كملف JSON.',
      exportBtn: 'تصدير البيانات',
      importBtn: 'استيراد نسخة',
      resetBtn: 'استعادة الإعدادات الافتراضية',
      resetConfirm: 'تمت استعادة الإعدادات الافتراضية.',
      aboutTitle: 'عن تطبيق شيري تي في (Sheri TV)',
      aboutBody:
        'تطبيق عصري يجمع القنوات المسيحية العربية، الإذاعات القبطية والمسيحية، الكتاب المقدس الدراسي بصوت د. عادل نصحي، ومكتبات الأفلام والترانيم والعظات بتصميم أنيق وسهل الاستخدام.',
      presenterCredit: 'التطبيق من إعداد وتقديم: الشماس عماد ميخائيل',
    },
    footer: {
      brandLine: 'شيري تي في (Sheri TV) — البث المسيحي والمكتبات الروحية',
      presenter: 'إعداد وتقديم: الشماس عماد ميخائيل',
      note: 'جميع الحقوق محفوظة لخدمة الكلمة ونشر البث الروحي المجاني',
    },
  },
  en: {
    brand: 'Sheri TV',
    brandEn: 'شيري تي في',
    nav: {
      tv: 'Channels',
      radio: 'Radio',
      bible: 'Bible',
      agpeya: 'Agpeya',
      library: 'Library',
      settings: 'Settings',
    },
    actions: {
      addChannel: 'Add Channel',
      download: 'Download',
      play: 'Play',
      pause: 'Pause',
      stop: 'Stop',
      mute: 'Mute',
      unmute: 'Unmute',
      fullscreen: 'Fullscreen',
      favorite: 'Save Favorite',
      favorited: 'Favorited',
      copyUrl: 'Copy URL',
      copied: 'Copied',
      retry: 'Retry',
      openInBible: 'Open in Study Bible',
      listenChapter: 'Listen to Chapter',
      stopAudio: 'Stop Audio',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      close: 'Close',
      prevVerse: 'Previous Verse',
      nextVerse: 'Next Verse',
      listenReflection: 'Listen',
      favoritesOnly: 'Favorites Only',
      allItems: 'All',
    },
    hero: {
      kicker: 'Sheri TV Christian Broadcast & Spiritual Media Hub',
      title: 'Sheri TV — Voice of the Church & Word of Life',
      subtitle:
        'Watch live Christian TV channels, tune into Coptic & Christian radio stations, study Scripture with Dr. Adel Nasohi audio, and explore films, hymns, sermons, and liturgies.',
      presenterLabel: 'Prepared & Presented by',
      presenterName: 'Deacon Emad Mikhail',
      dailyVerseLabel: 'Verse of the Day',
    },
    tv: {
      sectionTitle: 'Live Christian Channels',
      sectionSubtitle: 'Tap any channel logo card to launch playback directly on screen',
      searchPlaceholder: 'Search channel name or network...',
      nowPlaying: 'Now Playing',
      liveLabel: 'LIVE',
      streamErrorTitle: 'Stream Temporarily Unavailable',
      streamErrorDesc:
        'Some channels rotate upstream stream URLs or broadcast on scheduled hours. Retry or attach a custom stream URL.',
      portalNoticeTitle: 'Official Broadcast Portal or Custom Stream',
      portalNoticeDesc:
        'This network streams via its official portal. Open the official broadcast page or attach a direct .m3u8 stream link below.',
      attachStreamPlaceholder: 'Paste live stream URL (https://.../playlist.m3u8)',
      attachStreamBtn: 'Link & Play',
      openOfficialPortal: 'Open Official Channel Portal',
      showMoreChannels: 'Show More Channels',
      showLessChannels: 'Show Fewer Channels',
      categories: {
        all: 'All Channels',
        coptic: 'Coptic Orthodox',
        evangelical: 'Evangelical & General',
        catholic: 'Catholic',
        kids_praise: 'Kids & Praise',
        destinations: 'Destinations',
        custom: 'Custom Added',
      },
      emptyTitle: 'No Matching Channels',
      emptyDesc: 'Try adjusting your search or add a new channel.',
    },
    radio: {
      sectionTitle: 'Christian & Coptic Radio',
      sectionSubtitle: '24/7 audio broadcasts for Scripture, liturgies, sermons, and Arabic hymns',
      searchPlaceholder: 'Search radio station...',
      nowListening: 'Now Listening',
      selectStation: 'Choose a station card to start listening',
      audioError: 'Could not reach the radio server right now. Try another station or retry.',
      liveBadge: 'LIVE AUDIO',
      categories: {
        all: 'All Stations',
        orthodox: 'Coptic & Prayers',
        worship: 'Hymns & Praise',
        general: 'Bible & Sermons',
        custom: 'Custom Added',
      },
      emptyTitle: 'No Matching Stations',
      emptyDesc: 'Adjust your search or add a station from Settings.',
    },
    library: {
      sectionTitle: 'Specialized Libraries',
      sectionSubtitle: 'Study Bible with audio, Daily Synaxarium, Hymns & Albums, Christian Films, and Sermons',
      tabBible: 'Study Bible',
      tabSynaxarium: 'Daily Synaxarium',
      tabAgpeya: 'Holy Agpeya',
      tabHymns: 'Hymns',
      tabFilms: 'Christian Films',
      tabSermons: 'Sermons & Liturgies',
      addFilmBtn: 'Add Film',
      addHymnBtn: 'Add Hymn',
      customTitleLabel: 'Title',
      customUrlLabel: 'Stream or Media URL',
      lyricsLabel: 'Lyrics or Short Note',
      filmChannelNotice: 'Watch on live Christian broadcast channels or attach a direct MP4/HLS link.',
      watchOnChannel: 'Watch on Live Channel',
      reciteHymn: 'Play Hymn',
      listenLiveRadio: 'Open Live Hymns Radio',
      albumsLabel: 'Curated Hymn Albums & Chants',
    },
    synaxarium: {
      sectionTitle: 'Daily Coptic Synaxarium',
      sectionSubtitle: 'Lives of the saints, martyrs, and feasts of the Coptic Orthodox Church with daily lectionary',
      copticDateLabel: 'Coptic Date',
      todayBtn: 'Today',
      prevDay: 'Previous Day',
      nextDay: 'Next Day',
      pickDate: 'Pick Date',
      listenBtn: 'Listen',
      readingsTitle: 'Daily Katameros Readings',
      commemoration: 'Commemoration',
      openSynaxarium: 'Open Daily Synaxarium',
      dailyLabel: 'Daily Synaxarium',
    },
    agpeya: {
      kicker: 'Coptic Orthodox Book of Canonical Hours',
      sectionTitle: 'The Holy Agpeya',
      sectionSubtitle: 'Prime, Terce, Sext, None, Vespers, Compline, Midnight & Veil prayers in Arabic and English',
      currentHourTag: 'Now',
      listenBtn: 'Listen to Prayer',
      openAgpeya: 'Open Holy Agpeya',
      dailyLabel: 'Holy Agpeya',
    },
    bible: {
      sectionTitle: 'Arabic Study Bible — Text & Audio',
      sectionSubtitle: 'Vocalized Arabic Scripture with Dr. Adel Nasohi audio option, study commentary, and personal notes',
      oldTestament: 'Old Testament',
      newTestament: 'New Testament',
      searchBooks: 'Search books...',
      chapter: 'Chapter',
      translation: 'Translation',
      fontSize: 'Font Size',
      studyNotesTab: 'Study Commentary',
      myNotesTab: 'My Notes',
      audioPlayerTitle: 'Scripture Chapter Audio',
      narratorLabel: 'Audio Narrator',
      narratorAdel: 'Dr. Adel Nasohi (Van Dyck Audio)',
      narratorTts: 'Built-in Arabic Voice Reader',
      adelAudioHint: 'Playing Van Dyck chapter audio (Adel Nasohi / Classic Arabic Audio)',
      ttsFallbackNotice: 'This translation plays via the built-in Arabic voice reader.',
      loadingChapter: 'Loading chapter text and audio...',
      errorLoading: 'Unable to load chapter from server. Check connection and retry.',
      crossRefs: 'Cross-References',
      addPersonalNote: 'Add personal study note',
      notePlaceholder: 'Write your study note here...',
      saveNote: 'Save Note',
      noPersonalNotes: 'No saved notes yet. Click any verse to add a note.',
      noStudyNotesForChapter: 'Read chapter context or tap any verse to save a personal reflection.',
      verseBookmarkTip: 'Tap any verse to record a study note',
      speed: 'Speed',
    },
    sermons: {
      sectionTitle: 'Sermons & Liturgies Library',
      sectionSubtitle: 'Organized by speaker, liturgical occasion, and media type',
      allTopics: 'All Occasions',
      allSpeakers: 'All Speakers',
      allTypes: 'All Types',
      typeSermon: 'Sermons',
      typeLiturgy: 'Liturgies',
      typePraise: 'Praises',
      typeReflection: 'Reflections',
      listenSermon: 'Play Audio',
      stopSermon: 'Stop Audio',
      outlineTitle: 'Key Points & Structure',
      keyQuoteTitle: 'Spiritual Takeaway',
      scriptureBasis: 'Scripture Reference',
      searchPlaceholder: 'Search title, speaker, or occasion...',
      savedSermons: 'Saved',
    },
    addModal: {
      title: 'Add TV Channel or Radio Station',
      subtitle: 'Add a live TV stream (.m3u8 / .mp4), radio stream (.mp3 / .aac), or import an M3U playlist',
      modeSingle: 'Single Channel',
      modeM3u: 'Import M3U',
      channelType: 'Stream Type',
      typeTv: 'TV Channel',
      typeRadio: 'Radio Station',
      nameAr: 'Name (Arabic)',
      nameEn: 'Name (English, optional)',
      streamUrl: 'Stream URL',
      category: 'Category',
      country: 'Country / Origin',
      description: 'Short Description',
      logoUrlLabel: 'Channel Logo Image (URL or Upload)',
      uploadLogoBtn: 'Upload Image',
      m3uPasteLabel: 'Paste M3U playlist text',
      m3uPastePlaceholder: '#EXTM3U\n#EXTINF:-1,Channel Name\nhttps://example.com/stream.m3u8',
      m3uImportTarget: 'Import as',
      importBtn: 'Import Channels',
      validationUrl: 'Please enter a valid stream URL starting with https:// or http://',
      validationName: 'Please enter a channel or station name.',
      addedSuccess: 'Successfully added.',
      importedCount: 'Channels imported.',
    },
    settings: {
      sectionTitle: 'Sheri TV Settings',
      sectionSubtitle: 'Language, Light/Dark theme, Sleep Timer, and Channel/Image management',
      languageLabel: 'Interface Language',
      languageDesc: 'Switch seamlessly between Arabic (RTL) and English (LTR).',
      themeLabel: 'Appearance (Dark & Light Mode)',
      themeDesc: 'Toggle between luminous pearl Light Mode and deep studio Dark Mode.',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
      sleepTimerLabel: 'Sleep Timer',
      sleepTimerDesc: 'Automatically pause TV, Radio, and Library audio after a chosen duration.',
      sleepOff: 'Timer Off',
      sleepRemaining: 'Time remaining before auto-stop',
      minutesUnit: 'min',
      addChannelLabel: 'Add Channel or Radio with Image',
      addChannelDesc: 'Add a new TV channel or radio station by name, stream link, and logo image.',
      defaultBibleLabel: 'Default Bible Translation',
      fontSizeLabel: 'Scripture Font Size',
      customChannelsLabel: 'Custom Channels & Stations',
      customChannelsDesc: 'Manage or remove your custom added streams.',
      noCustomChannels: 'No custom channels added yet.',
      backupLabel: 'Download & Backup',
      backupDesc: 'Download Sheri TV standalone app file, M3U playlist, or JSON backup.',
      exportBtn: 'Export JSON',
      importBtn: 'Import Backup',
      resetBtn: 'Reset Defaults',
      resetConfirm: 'Defaults restored.',
      aboutTitle: 'About Sheri TV (شيري تي في)',
      aboutBody:
        'A unified Christian media hub combining Arabic Christian television networks, Coptic & Christian radio stations, the Arabic Study Bible with Dr. Adel Nasohi audio, films, hymns, and sermons.',
      presenterCredit: 'Prepared & Presented by Deacon Emad Mikhail',
    },
    footer: {
      brandLine: 'Sheri TV (شيري تي في) — Christian Media & Spiritual Libraries',
      presenter: 'Prepared & Presented by Deacon Emad Mikhail',
      note: 'Dedicated to spreading the Word and free Christian broadcasting',
    },
  },
};
