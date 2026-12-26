import { SMH_AGENCY_META, type SampleKey } from '../config/smhCatalog';
import type { SmhLang, SmhPackageId } from '../utils/smhSite';

export interface PackagePreviewModel {
  id: string;
  sample: SampleKey;
  title: Record<SmhLang, string>;
  subtitle: Record<SmhLang, string>;
  badge: Record<SmhLang, string>;
  image: string;
  isRealWork?: boolean;
  external?: boolean;
  launchChallenge?: boolean;
}

export interface SmhPackageItem {
  id: SmhPackageId;
  index: string;
  name: string;
  tagline: Record<SmhLang, string>;
  price: Record<SmhLang, string>;
  priceNote: Record<SmhLang, string>;
  recommended?: boolean;
  bestFor: Record<SmhLang, string>;
  mediaShrinkPolicy: Record<SmhLang, string>;
  included: Record<SmhLang, string[]>;
  upgradesNext: Record<SmhLang, string[]>;
  primarySample: SampleKey;
  previewModels: PackagePreviewModel[];
  ctaLabel: Record<SmhLang, string>;
}

export const SMH_SITE_CONTACT = {
  phoneDisplay: SMH_AGENCY_META.phoneDisplay,
  whatsapp: SMH_AGENCY_META.whatsapp,
};

export const SMH_PACKAGES: SmhPackageItem[] = [
  {
    id: 'launch',
    index: '01',
    name: 'SMH Launch',
    tagline: {
      ar: 'بداية سريعة ونظيفة لعرض نشاطك واستقبال رسائل واتساب',
      en: 'Clean, focused storefront to present your menu and route WhatsApp inquiries',
    },
    price: {
      ar: '2,000 – 2,500 ج.م',
      en: '2,000 – 2,500 EGP',
    },
    priceNote: {
      ar: 'دفعة واحدة · السعر النهائي حسب حجم المنيو والصفحة',
      en: 'One-time build · final quote depends on menu size',
    },
    bestFor: {
      ar: 'لمطاعم وكافيهات أو أنشطة تبدأ الإعلانات وتريد بديلاً واضحاً لصور المنيو المشوّشة.',
      en: 'For restaurants, cafes, or local businesses starting ads and replacing blurry menu photos.',
    },
    mediaShrinkPolicy: {
      ar: 'أداة MediaShrink Studio: اختيارية بسعر مستقل عند الطلب.',
      en: 'MediaShrink Studio: optional add-on priced separately.',
    },
    included: {
      ar: [
        'صفحة هبوط واحدة احترافية متجاوبة مع الموبايل بهوية نشاطك',
        'منيو أو قائمة خدمات واضحة ومرتبة بأقسام وأسعار سهلة القراءة',
        'معلومات الفروع ومواعيد العمل وخريطة/تواصل مباشر',
        'زر طلب أو استفسار مباشر يفتح واتساب برسالة جاهزة',
      ],
      en: [
        'Single responsive landing page tailored to your brand identity',
        'Clear categorized menu or service list with readable prices',
        'Branches, working hours, and direct contact essentials',
        'Direct WhatsApp inquiry button with pre-filled starter text',
      ],
    },
    upgradesNext: {
      ar: [
        'لا تشمل سلة طلبات متكاملة بالأحجام والإضافات أو أكواد الخصم',
        'لا تشمل منشئ QR أو تعديل أسعار من لوحة المالك',
      ],
      en: [
        'Does not include full multi-item cart, add-ons, or promo codes',
        'Does not include QR table builder or owner quick-edit hub',
      ],
    },
    primarySample: 'cafe',
    previewModels: [
      {
        id: 'launch-cafe',
        sample: 'cafe',
        title: { ar: 'سُكّر وقهوة — نسخة Launch', en: 'Sukkar & Qahwa — Launch View' },
        subtitle: {
          ar: 'كافيه وحلويات: عرض منظم للمنيو والهوية وتواصل سريع عبر واتساب.',
          en: 'Specialty cafe: clean menu layout, brand identity, and direct WhatsApp contact.',
        },
        badge: { ar: 'نموذج تفاعلي تجريبي', en: 'Interactive Demo' },
        image: '/assets/cafe/hero.webp',
      },
      {
        id: 'launch-clinic',
        sample: 'clinic',
        title: { ar: 'نور دينتال — خدمات وحجز', en: 'Nour Dental — Services & Booking' },
        subtitle: {
          ar: 'مثال لصفحة خدمات سريعة بدون سلة مع طلب موعد مباشر على واتساب.',
          en: 'Example of a focused service page without a cart, sending appointment requests to WhatsApp.',
        },
        badge: { ar: 'نموذج تفاعلي تجريبي', en: 'Interactive Demo' },
        image: '/assets/clinic/hero.webp',
      },
    ],
    ctaLabel: {
      ar: 'جرّب نموذج Launch حي',
      en: 'Try Launch Preview Live',
    },
  },
  {
    id: 'smart',
    index: '02',
    name: 'SMH Smart Ordering',
    tagline: {
      ar: 'نظام طلب تفاعلي كامل يحوّل زائر الإعلان لطلب منظّم على واتساب',
      en: 'Complete interactive ordering flow turning ad clicks into structured WhatsApp orders',
    },
    price: {
      ar: '3,800 – 4,900 ج.م',
      en: '3,800 – 4,900 EGP',
    },
    priceNote: {
      ar: 'الأنسب لإعلانات المطاعم والكافيهات · شامل تجربة المالك الكاملة',
      en: 'Built for F&B ad campaigns · includes full owner testing experience',
    },
    recommended: true,
    bestFor: {
      ar: 'للمطاعم والكافيهات التي تنفق على الإعلانات وتريد تقليل رسائل «بكام؟» وتنظيم كل طلب قبل وصوله لواتساب.',
      en: 'For restaurants & cafes running paid ads who want cleaner orders and fewer repetitive chat questions.',
    },
    mediaShrinkPolicy: {
      ar: 'أداة MediaShrink Studio: بسعر رمزي تفضيلي لعملاء هذه الباقة (Windows فقط).',
      en: 'MediaShrink Studio: preferential symbolic price for this tier (Windows only).',
    },
    included: {
      ar: [
        'كل ما في باقة Launch + سلة طلبات متكاملة بالأحجام والإضافات والملاحظات',
        'حساب تلقائي لمناطق التوصيل، التوصيل المجاني، وأكواد الخصم',
        'إعداد رسالة طلب منظّمة وجاهزة للإرسال عبر واتساب (العميل يؤكد الإرسال)',
        'لوحة تحكم خفيفة لتعديل الأسعار + منشئ كود QR للطاولات والاستلام',
      ],
      en: [
        'Everything in Launch + full cart with sizes, add-ons, and item notes',
        'Automatic delivery zone fees, free-delivery threshold, and promo codes',
        'Structured WhatsApp order builder (customer reviews and sends)',
        'Lightweight owner hub for quick price edits + table/counter QR builder',
      ],
    },
    upgradesNext: {
      ar: [
        'لا تشمل ربط API مدفوع ببوابات دفع بنكية أو نظام مخزون متعدد الفروع',
        'الربط بأنظمة نقاط البيع (POS) أو المتاجر المعقدة يُحسب ضمن باقة Business',
      ],
      en: [
        'Does not include paid payment gateway APIs or multi-branch inventory sync',
        'POS integrations and complex multi-workflow systems move to Business',
      ],
    },
    primarySample: 'waqid',
    previewModels: [
      {
        id: 'smart-waqid',
        sample: 'waqid',
        title: { ar: 'وقيد — مشويات على الفحم', en: 'Waqid — Charcoal Grill' },
        subtitle: {
          ar: 'منيو تفاعلي داكن مع أحجام وإضافات وسلة وتوصيل مجاني وتحدي المالك.',
          en: 'Dark editorial menu with sizes, add-ons, smart cart, and live owner challenge.',
        },
        badge: { ar: 'نموذج تفاعلي تجريبي', en: 'Interactive Demo' },
        image: '/assets/menu/hero.webp',
        launchChallenge: true,
      },
      {
        id: 'smart-seafood',
        sample: 'seafood',
        title: { ar: 'مرسى بحري — مأكولات بحرية', en: 'Marsa Bahry — Seafood' },
        subtitle: {
          ar: 'هوية بحرية إسكندرانية تدعم أسعار الكيلو والوجبات ومناطق التوصيل.',
          en: 'Alexandrian coastal style supporting per-kilo pricing and zone delivery.',
        },
        badge: { ar: 'نموذج تفاعلي تجريبي', en: 'Interactive Demo' },
        image: '/assets/seafood/hero.webp',
      },
      {
        id: 'smart-gelato',
        sample: 'gelato',
        title: { ar: 'جيلاتي الكورنيش — حلويات', en: 'Gelati El Corniche — Desserts' },
        subtitle: {
          ar: 'تجربة سريعة مبهجة للمحلات والحلويات مع عروض وتخصيص نكهات.',
          en: 'Playful fast flow for gelato and dessert shops with flavor options.',
        },
        badge: { ar: 'نموذج تفاعلي تجريبي', en: 'Interactive Demo' },
        image: '/assets/gelato/hero.webp',
      },
      {
        id: 'smart-cafe',
        sample: 'cafe',
        title: { ar: 'سُكّر وقهوة — النظام الكامل', en: 'Sukkar & Qahwa — Full System' },
        subtitle: {
          ar: 'نفس هوية الكافيه لكن بقدرات السلة والإضافات وكود QR للطاولات.',
          en: 'Same cafe identity powered with full cart, add-ons, and table QR codes.',
        },
        badge: { ar: 'نموذج تفاعلي تجريبي', en: 'Interactive Demo' },
        image: '/assets/cafe/hero.webp',
      },
    ],
    ctaLabel: {
      ar: 'جرّب النظام الكامل + التحدي',
      en: 'Try Full System + Challenge',
    },
  },
  {
    id: 'business',
    index: '03',
    name: 'SMH Business',
    tagline: {
      ar: 'موقع أو نظام رقمي مخصص للشركات والمتاجر والتدفقات التشغيلية الأوسع',
      en: 'Custom website or digital workflow for brands, retail, and broader operations',
    },
    price: {
      ar: 'عرض سعر بعد تحديد النطاق',
      en: 'Custom quote after scoping',
    },
    priceNote: {
      ar: 'جلسة فهم مجانية قبل أي تسعير · كل ميزة تُصمَّم لاحتياجك الفعلي',
      en: 'Discovery chat before pricing · every module built around real needs',
    },
    bestFor: {
      ar: 'للمتاجر والشركات الخدمية والأنشطة متعددة الأقسام أو الفروع التي تحتاج أكثر من منيو طلبات.',
      en: 'For retail brands, service companies, and multi-department operations needing custom flows.',
    },
    mediaShrinkPolicy: {
      ar: 'أداة MediaShrink Studio: مجانية كقيمة مضافة لعملاء هذه الباقة (Windows فقط).',
      en: 'MediaShrink Studio: included free as added value (Windows only).',
    },
    included: {
      ar: [
        'تخطيط وتصميم موقع كامل متعدد الصفحات أو متجر/نظام حجز مخصص',
        'تنظيم تدفقات الطلبات أو النماذج أو الرسائل حسب طريقة عمل فريقك',
        'دعم ثنائي اللغة (عربي / إنجليزي) وهيكل مهيأ للسرعة ومحركات البحث',
        'أداة MediaShrink Studio مجاناً لتقليص صور وفيديوهات المشروع قبل الرفع',
      ],
      en: [
        'Multi-page custom website, retail storefront, or tailored service flow',
        'Workflow structuring for requests, forms, and routing around your team',
        'Bilingual (AR / EN) structure built for speed and clean SEO foundations',
        'Free MediaShrink Studio license to compress project media before upload',
      ],
    },
    upgradesNext: {
      ar: [
        'التكاليف الخارجية مثل الاستضافة المدفوعة أو الدومين أو بوابات الدفع تُحسب بشفافية باسم العميل',
      ],
      en: [
        'Third-party costs (hosting, domain, payment gateways) remain transparent and client-owned',
      ],
    },
    primarySample: 'fashion',
    previewModels: [
      {
        id: 'biz-salahco',
        sample: 'fashion',
        title: { ar: 'صلاحكو — عمل حقيقي منفّذ', en: 'SalahCo — Completed Client Site' },
        subtitle: {
          ar: 'منصة خدمات تقنية في الإسكندرية لتوجيه طلبات الصيانة والخدمات عبر واتساب.',
          en: 'Completed Alexandria tech-services site routing structured service requests.',
        },
        badge: { ar: 'عمل حقيقي منفّذ', en: 'Real Completed Work' },
        image: '/assets/smh/salahco.webp',
        isRealWork: true,
      },
      {
        id: 'biz-fashion',
        sample: 'fashion',
        title: { ar: 'فَرِيد ستور — نموذج متجر ملابس', en: 'Fareed Drop — Retail Store Demo' },
        subtitle: {
          ar: 'تجربة حديثة لبراندات الملابس والمقاسات والطلبات المباشرة.',
          en: 'Modern storefront demo tailored for apparel drops and sizing.',
        },
        badge: { ar: 'نموذج تفاعلي تجريبي', en: 'Interactive Demo' },
        image: '/assets/fashion/hero.webp',
      },
    ],
    ctaLabel: {
      ar: 'استكشف نموذج المتجر',
      en: 'Explore Retail Demo',
    },
  },
];

export const SMH_REAL_WORK = [
  {
    id: 'salahco',
    kind: { ar: 'عمل حقيقي منفّذ', en: 'Completed Client Project' },
    title: { ar: 'صلاحكو للخدمات التقنية', en: 'SalahCo Tech Services' },
    location: { ar: 'الإسكندرية', en: 'Alexandria' },
    summary: {
      ar: 'موقع خدمي يجمع خدمات الدش والكاميرات والشاشات والشبكات في تجربة واضحة يختار فيها العميل مشكلته ويرسل رسالة جاهزة للفريق بدون تشتّت.',
      en: 'Service website uniting receiver, camera, display, and network repairs into a clear flow that prepares one structured inquiry.',
    },
    image: '/assets/smh/salahco.webp',
    alt: {
      ar: 'واجهة موقع صلاحكو للخدمات التقنية في الإسكندرية',
      en: 'SalahCo Tech Services website preview',
    },
  },
  {
    id: 'mediashrink',
    kind: { ar: 'منتج رقمي مستقل · Windows فقط', en: 'Independent Tool · Windows Only' },
    title: { ar: 'MediaShrink Studio', en: 'MediaShrink Studio' },
    location: { ar: 'يعمل محلياً بدون إنترنت', en: 'Offline desktop utility' },
    summary: {
      ar: 'أداة مكتبية لتقليص حجم الصور والفيديوهات محلياً على الجهاز قبل رفعها لموقعك أو صفحاتك، مع الحفاظ على الملفات الأصلية. متاحة وفق سياسة الباقات أعلاه.',
      en: 'Desktop utility to compress photos and videos locally before publishing while keeping originals untouched. Available per package policy above.',
    },
    caveat: {
      ar: 'مثال اختبار محلي واحد: تقليص حجم بنسبة 94.9% (دفعة 92 ملفاً) — نتيجة مثال اختبار وليست ضماناً عاماً لكل الملفات.',
      en: 'Single local test example: 94.9% reduction on a 92-file batch — test example only, not a universal guarantee.',
    },
    image: '/assets/smh/ms-app.webp',
    alt: {
      ar: 'واجهة برنامج MediaShrink Studio لتقليص الصور والفيديو محلياً',
      en: 'MediaShrink Studio desktop interface preview',
    },
  },
];

export const SMH_STYLE_REFERENCES = [
  {
    id: 'nos-el-leil',
    title: { ar: 'نص الليل — كريب وحلويات', en: 'Nos El Leil — Crepes' },
    tag: { ar: 'نموذج تصميم قابل للتخصيص', en: 'Customizable Style Concept' },
    image: '/assets/smh/nos-el-leil.webp',
  },
  {
    id: 'nadara',
    title: { ar: 'نضارة — عصائر طبيعية', en: 'Nadara — Juice Bar' },
    tag: { ar: 'نموذج تصميم قابل للتخصيص', en: 'Customizable Style Concept' },
    image: '/assets/smh/nadara.webp',
  },
];

export const SMH_PROCESS_STEPS = [
  {
    num: '01',
    title: { ar: 'فهم النشاط والهدف', en: 'Understand the Business' },
    desc: {
      ar: 'رسالة سريعة أو جلسة قصيرة على واتساب نفهم فيها نوع نشاطك، جمهورك، والمشكلة الأهم دلوقتي.',
      en: 'Quick WhatsApp chat to align on your offering, audience, and the biggest friction point today.',
    },
  },
  {
    num: '02',
    title: { ar: 'تجربة النموذج واعتماد الباقة', en: 'Preview & Pick the Scope' },
    desc: {
      ar: 'بتجرّب النموذج الأنسب بعينك وتختار الباقة (Launch أو Smart Ordering أو Business) بدون مفاجآت.',
      en: 'Test the live model yourself and confirm Launch, Smart Ordering, or Business with clear terms.',
    },
  },
  {
    num: '03',
    title: { ar: 'التنفيذ والمراجعة', en: 'Build & Review' },
    desc: {
      ar: 'بنركّب هويتك، أصنافك، صورك، وأرقامك مع جولتي تعديل رئيسيتين لضبط كل تفصيلة قبل الإطلاق.',
      en: 'We load your brand, items, media, and contacts with two major revision rounds before launch.',
    },
  },
  {
    num: '04',
    title: { ar: 'التسليم والدعم', en: 'Launch & Handover' },
    desc: {
      ar: 'بنربط الدومين باسمك أنت، ونشرحلك استخدام الموقع أو كود QR، ونفضل جنبك في بداية التشغيل.',
      en: 'Domain registered in your name, full walkthrough of updates and QR codes, and launch support.',
    },
  },
];

export const SMH_TERMS = {
  ar: [
    '50% عند بدء التنفيذ / 50% عند التسليم النهائي',
    'يشمل جولتي تعديل رئيسيتين ضمن النطاق المتفق عليه',
    'الدومين والحسابات الأساسية تُسجَّل باسم العميل بالكامل',
  ],
  en: [
    '50% deposit to start / 50% on final handover',
    'Two major revision rounds included within agreed scope',
    'Domain and core accounts are registered strictly in the client’s name',
  ],
};

export const SMH_COPY = {
  ar: {
    brandAlt: 'شعار SMH Digital Solutions',
    nav: {
      home: 'الرئيسية',
      packages: 'الباقات والنماذج',
      work: 'الأعمال',
      process: 'كيف نعمل',
      contact: 'تواصل',
    },
    headerCta: 'جرّب التحدي',
    langSwitchLabel: 'EN',
    langSwitchAria: 'Switch to English',
    hero: {
      kicker: 'الإسكندرية · مبادرة حلول رقمية مستقلة للمطاعم والكافيهات والأنشطة المحلية',
      title: 'خلّي إعلانات مطعمك تتحوّل لطلبات منظّمة على واتساب',
      subtitle:
        'بدل ما يضيع زائر الإعلان في صور منيو صغيرة ورسائل متكررة، قدّمله صفحة سريعة يختار فيها طلبه بوضوح ويبعتلك رسالة جاهزة ومرتبة على واتساب.',
      primaryCta: 'جرّب النموذج بنفسك',
      secondaryCta: 'شاهد الباقات والأسعار',
      note: 'الدفع 50% / 50% · بدون تعقيد تقني · واتساب رسمي 01024235205',
      sliderHint: 'اسحب للمقارنة بين المنيو التقليدي وتجربة SMH',
      beforeLabel: 'قبل: تشتّت وصور غير واضحة',
      afterLabel: 'بعد: طلب جاهز ومرتب لواتساب',
      sliderAria: 'مقارنة قبل وبعد استخدام منيو SMH',
    },
    challengeStrip: {
      kicker: 'تجربة تفاعلية حية قبل ما تدفع جنيه',
      title: 'عايز تشوف شكل اسم محلك داخل النظام دلوقتي؟',
      body: 'افتح «تحدي المالك»، اكتب اسم مطعمك أو كافيهك، جرّب تغيير الألوان أو سعر صنف واحد، وشوف تجربة العميل كاملة في دقيقتين.',
      primaryBtn: 'ابدأ التحدي باسم محلك',
      secondaryBtn: 'افتح لوحة النماذج (6 أنشطة)',
      honestyNote: 'ملاحظة شفافية: الأسماء والأسعار داخل النماذج تجريبية للعرض فقط. تحضير رسالة واتساب لا يعني تأكيد استلام الطلب تلقائياً.',
    },
    packagesSection: {
      kicker: 'الباقات والنماذج · التغيير في شغلك قبل السعر',
      title: 'اختار النظام اللي يناسب شغلك.',
      subtitle:
        'مش لازم تشتري نظام كبير من أول يوم. شوف التغيير اللي كل باقة بتقدمه، وجرّب نموذجها قبل ما تختار.',
      popularLabel: 'الأكثر ملاءمة لإعلانات المطاعم',
      previewButton: 'شوف نموذج الباقة',
      orderLink: 'اطلب عبر واتساب',
      showcaseTitle: 'معاينة تجربة باقة',
      includedTitle: 'إيه اللي هتاخده فعلاً في الباقة دي',
      boundaryTitle: 'حدود الباقة (بكل وضوح)',
      openLiveBtn: 'افتح النموذج وجرّبه حي',
      openChallengeBtn: 'ابدأ التحدي باسم محلك',
      askWhatsAppBtn: 'اسأل عن الباقة دي على واتساب',
      addonLabel: 'إضافة اختيارية مع أي باقة:',
      addonText: 'باقة 3 فيديوهات قصيرة (Reels / إعلانات) — تُسعّر حسب الفكرة وعدد أيام التصوير أو المونتاج.',
    },
    workSection: {
      kicker: 'الأعمال والثقة · فصل واضح بين المنفّذ والتجريبي',
      title: 'الأعمال المنفذة',
      subtitle:
        'مشاريع حقيقية منجزة وأدواتنا المستقلة — مفصولة تماماً عن النماذج التصورية القابلة للتخصيص.',
      extraTitle: 'النماذج والتجارب',
      extraNote: 'تصوّرات تصميمية وفيديو إعلاني تجريبي للتخصيص عند الطلب — وليست عملاء فعليين.',
    },
    processSection: {
      kicker: 'خطوات واضحة بدون وعود مبالغ فيها',
      title: 'إزاي بنشتغل معاك من أول رسالة لحد الإطلاق',
    },
    aboutSection: {
      kicker: 'عن المؤسس',
      title: 'محمد السمّاحي — مؤسس SMH Digital Solutions',
      body1:
        'SMH بدأت كمبادرة رقمية مستقلة في الإسكندرية بهدف عملي واضح: مساعدة أصحاب المطاعم والكافيهات والأنشطة المحلية على بناء حضور رقمي منظّم يخدم البيع اليومي فعلاً، مش مجرد شكل جميل.',
      body2:
        'بدل ما نبدأ بوعود كبيرة أو مكتب وهمي، بنبني أولاً تجارب حقيقية قابلة للاختبار، ونثبت قيمتها مع عملاء فعليين، وبخطوات شفافة وواضحة في السعر والنطاق والتسليم.',
      location: 'الإسكندرية، مصر · تواصل مباشر مع المؤسس',
      cta: 'تواصل مباشرة مع محمد',
    },
    contactSection: {
      kicker: 'الخطوة الجاية',
      title: 'خلّينا نشوف إيه اللي ممكن نطوره في شغلك.',
      subtitle:
        'ابعتلنا اللوجو ولينك صفحة نشاطك، وهنراجع حضورك الرقمي مراجعة مبدئية يدويًا ونوضحلك فرص التحسين.',
      directLabel: 'واتساب SMH الرسمي',
      copyBtn: 'نسخ الرقم',
      copiedBtn: 'تم النسخ',
      openDirectWa: 'ابدأ التواصل على واتساب',
      labels: {
        name: 'الاسم *',
        businessName: 'اسم المطعم أو النشاط *',
        businessType: 'نوع النشاط',
        phone: 'رقم التواصل (اختياري)',
        packageId: 'الباقة التي تفكر فيها',
        note: 'إيه أكتر مشكلة حابب تحلها دلوقتي؟ (اختياري)',
      },
      placeholders: {
        name: 'مثال: أحمد علي',
        businessName: 'مثال: كافيه البحر / مطعم الشام',
        businessType: 'مطعم / كافيه / عيادة / متجر…',
        phone: '01xxxxxxxxx',
        note: 'مثلاً: عايز منيو QR أو تنظيم طلبات الإعلانات…',
      },
      packageOptions: {
        launch: 'SMH Launch (2,000 – 2,500 ج.م)',
        smart: 'SMH Smart Ordering (3,800 – 4,900 ج.م)',
        business: 'SMH Business (عرض سعر بعد تحديد النطاق)',
        unsure: 'لسه محتاج ترشيح للأنسب',
      },
      submitBtn: 'تجهيز الرسالة وإرسالها عبر واتساب',
      readyTitle: 'تم تجهيز رسالتك بنجاح',
      readyBody: 'اضغط بالأسفل لفتح محادثة واتساب الرسمية مع الرسالة الجاهزة (لم يتم الإرسال تلقائياً حتى تؤكد الإرسال بنفسك).',
      openPreparedWa: 'افتح واتساب الآن',
      editAgain: 'تعديل البيانات',
    },
    footer: {
      rights: '© 2026 SMH Digital Solutions · مبادرة رقمية مستقلة — محمد السمّاحي، الإسكندرية.',
      note: 'لا توجد بيانات أو تقييمات أو عملاء وهميون في هذا الموقع. النماذج التفاعلية مميزة بوضوح كعروض تجريبية.',
    },
  },
  en: {
    brandAlt: 'SMH Digital Solutions Logo',
    nav: {
      home: 'Home',
      packages: 'Packages',
      work: 'Work',
      process: 'Process',
      contact: 'Contact',
    },
    headerCta: 'Try Challenge',
    langSwitchLabel: 'عربي',
    langSwitchAria: 'التبديل إلى العربية',
    hero: {
      kicker: 'Alexandria · Independent digital studio focused on restaurants, cafes & local businesses',
      title: 'Turn your ad clicks into organized WhatsApp orders',
      subtitle:
        'Instead of losing ad visitors to blurry menu images and repetitive chat questions, give them a fast storefront that prepares one clear order message for WhatsApp.',
      primaryCta: 'Try the Live Preview',
      secondaryCta: 'View Packages & Pricing',
      note: '50% / 50% terms · zero tech jargon · Official WhatsApp 01024235205',
      sliderHint: 'Drag to compare a messy menu vs. the SMH experience',
      beforeLabel: 'Before: Confusion & blurry menu photos',
      afterLabel: 'After: Structured WhatsApp order (Arabic UI demo)',
      sliderAria: 'Before and after comparison of SMH menu experience',
    },
    challengeStrip: {
      kicker: 'Interactive preview before you pay a pound',
      title: 'Want to see your own brand name inside the system right now?',
      body: 'Open the Owner Challenge, type your restaurant or cafe name, test a style or price edit, and preview the customer flow in minutes.',
      primaryBtn: 'Start Owner Challenge',
      secondaryBtn: 'Browse All 6 Live Demos',
      honestyNote: 'Transparency note: names and prices inside demos are illustrative only. Preparing a WhatsApp message does not auto-confirm order receipt.',
    },
    packagesSection: {
      kicker: 'Packages & Live Models · Every price tied to an experience you can inspect',
      title: 'Choose the package that fits your stage today',
      subtitle:
        'You do not need an oversized system on day one. Compare the three tiers and click any tier to inspect its live model and exact scope.',
      popularLabel: 'Best fit for F&B ads',
      previewButton: 'Inspect Tier Models',
      orderLink: 'Ask on WhatsApp',
      showcaseTitle: 'Live experience inside',
      includedTitle: 'What you actually get in this package',
      boundaryTitle: 'Scope boundaries (clearly stated)',
      openLiveBtn: 'Open Live Preview',
      openChallengeBtn: 'Start With Your Brand Name',
      askWhatsAppBtn: 'Ask About This Package on WhatsApp',
      addonLabel: 'Optional add-on with any package:',
      addonText: '3 short Reels / ad videos pack — quoted per concept and production scope.',
    },
    workSection: {
      kicker: 'Real Proof · Clear separation between completed work and demo concepts',
      title: 'Completed work & independent software',
      subtitle:
        'We distinguish clearly between real completed client projects, our independent Windows tool MediaShrink Studio, and interactive demo templates.',
      extraTitle: 'Additional style concepts ready to customize',
      extraNote: 'Concept layouts illustrating quick-service and juice bar identities — not active client stores.',
    },
    processSection: {
      kicker: 'Clear workflow without inflated promises',
      title: 'How we go from first message to launch',
    },
    aboutSection: {
      kicker: 'About the Founder',
      title: 'Mohamed El-Samahy — Founder of SMH Digital Solutions',
      body1:
        'SMH began as an independent digital initiative in Alexandria with one practical goal: helping local restaurants, cafes, and service businesses turn scattered chats into organized daily operations.',
      body2:
        'Rather than pretending to be a big agency before incorporating, we prove value through real testable systems, honest pricing, clear scope boundaries, and direct founder collaboration.',
      location: 'Alexandria, Egypt · Direct founder collaboration',
      cta: 'Message Mohamed Directly',
    },
    contactSection: {
      kicker: 'Get Started',
      title: 'Ready to pick the right setup for your business?',
      subtitle:
        'Share a few quick details below and we will prepare a clean message for the official SMH WhatsApp number.',
      directLabel: 'Official SMH WhatsApp',
      copyBtn: 'Copy Number',
      copiedBtn: 'Copied',
      openDirectWa: 'Open WhatsApp Directly',
      labels: {
        name: 'Your name *',
        businessName: 'Restaurant or business name *',
        businessType: 'Business type',
        phone: 'Phone / WhatsApp (optional)',
        packageId: 'Package of interest',
        note: 'What friction do you want to solve first? (optional)',
      },
      placeholders: {
        name: 'e.g. Ahmed Ali',
        businessName: 'e.g. Harbor Cafe',
        businessType: 'Restaurant / Cafe / Clinic / Retail…',
        phone: '01xxxxxxxxx',
        note: 'e.g. Table QR menu or cleaner ad orders…',
      },
      packageOptions: {
        launch: 'SMH Launch (2,000 – 2,500 EGP)',
        smart: 'SMH Smart Ordering (3,800 – 4,900 EGP)',
        business: 'SMH Business (Custom quote)',
        unsure: 'Need a quick recommendation',
      },
      submitBtn: 'Prepare WhatsApp Message',
      readyTitle: 'Your message is ready',
      readyBody: 'Click below to open WhatsApp with your prepared text (nothing is sent until you tap Send yourself).',
      openPreparedWa: 'Open WhatsApp Now',
      editAgain: 'Edit Details',
    },
    footer: {
      rights: '© 2026 SMH Digital Solutions · Independent digital initiative — Mohamed El-Samahy, Alexandria.',
      note: 'No fabricated testimonials, fake metrics, or mock clients appear on this site. Interactive demos are labeled transparently.',
    },
  },
} as const;
