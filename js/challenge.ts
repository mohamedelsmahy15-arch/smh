export const CHALLENGE_STAGE_IDS = ['hero', 'style', 'menu', 'qr', 'victory'] as const;

export type ChallengeStageId = (typeof CHALLENGE_STAGE_IDS)[number];

export interface ChallengeProgress {
  stage: ChallengeStageId;
  accepted: boolean;
  dismissed: boolean;
  styleChanges: number;
  menuSaved: number;
  qrInteracted: number;
  testedOrder?: number;
  initialPreset: string;
  currentPreset: string;
  lastModifiedItemName: string | null;
  lastModifiedDetail: string | null;
  customBrandName?: string | null;
}

export interface ChallengeStageDef {
  id: ChallengeStageId;
  stepNumber: number;
  code: string;
  prizeLabel: string;
  shortTitle: string;
  hostEyebrow: string;
  hostHint: string;
  successLine: string;
}

export interface ChallengeSummary {
  scorePercent: number;
  milestonesDone: number;
  totalMilestones: number;
  customizedStyle: boolean;
  editedMenu: boolean;
  builtQr: boolean;
}

export type ChallengeNicheKind = 'food' | 'booking' | 'retail';

export interface ChallengeVocabulary {
  kind: ChallengeNicheKind;
  menuShort: string;
  viewCatalogBtn: string;
  nextToMenuBtn: string;
  stepPreviewLabel: string;
  stepEditLabel: string;
  welcomeHint: string;
  heroHint: string;
  menuEyebrow: string;
  menuHint: string;
  menuSuccessLine: string;
  qrEyebrow: string;
  qrHint: string;
  qrSuccessLine: string;
  catalogAndPricesLabel: string;
  qrLedgerLabel: string;
  flowLedgerLabel: string;
  testFlowBtn: string;
  systemLabel: string;
  qrBriefLabel: string;
  flowBriefLabel: string;
  qrOptionPrimary: string;
  qrOptionSecondary: string;
  qrOptionFlyer: string;
  qrUnitInputLabel: string;
  qrBadgePrefix: string;
  qrDefaultLabel: string;
  qrBuilderDesc: string;
  notePlaceholder: string;
  orderToast: string;
  qrNavDesc: string;
  menuNavDesc: string;
}

export function getChallengeVocabulary(
  businessType = '',
  mode: 'order' | 'booking' = 'order'
): ChallengeVocabulary {
  const t = String(businessType || '').trim();
  const isBooking = mode === 'booking' || /عياد|دكتور|أسنان|اسنان|مركز|تجميل|صالون/.test(t);
  const isRetail = !isBooking && /ملابس|متجر|ستور|براند|أزياء|ازياء/.test(t);

  if (isBooking) {
    return {
      kind: 'booking',
      menuShort: 'الخدمات',
      viewCatalogBtn: 'الخدمات',
      nextToMenuBtn: 'عدّل الخدمات',
      stepPreviewLabel: 'معاينة الخدمات وتجربة الحجز كعميل',
      stepEditLabel: 'تعديل سعر أو خدمة بنفسك',
      welcomeHint: 'معاينة فورية لخدماتك ونظام الحجز — بدون تسجيل أو تكلفة',
      heroHint: 'بص على الواجهة زي ما المريض هيشوفها — أو جرّب تحجز خدمة بنفسك.',
      menuEyebrow: 'الخطوة 3 من 4 · عدّل خدمة بنفسك',
      menuHint: 'عدّل سعر الكشف أو ارفع صورة واضغط «حفظ وتطبيق المعاينة» — أو استخدم التعديل السريع للتجربة.',
      menuSuccessLine: 'اتحفظ التعديل واتطبّق فعلاً على قائمة الخدمات الحية.',
      qrEyebrow: 'الخطوة 4 من 4 · جهّز كارت الاستقبال',
      qrHint: 'غيّر رقم الفرع أو انسخ رابط الكود أو حمّل صورة QR للاستقبال.',
      qrSuccessLine: 'كود الاستقبال جاهز — أي عميل يمسحه يفتح خدماتك ويحجز مباشرة.',
      catalogAndPricesLabel: 'الخدمات والأسعار',
      qrLedgerLabel: 'كود QR للاستقبال',
      flowLedgerLabel: 'رحلة حجز العميل',
      testFlowBtn: 'جرّب تحجز كعميل',
      systemLabel: 'صفحة خدمات وحجز مواعيد',
      qrBriefLabel: 'كود QR للاستقبال والحجز: مطلوب (تم تجربته)',
      flowBriefLabel: 'تجربة الحجز من منظور العميل: تم تجربتها',
      qrOptionPrimary: 'كارت استقبال بالعيادة',
      qrOptionSecondary: 'رابط خدمات رئيسي / حجز مباشر',
      qrOptionFlyer: 'فلاير أو بوستر تعريفي',
      qrUnitInputLabel: 'رقم الفرع أو الغرفة (اختياري)',
      qrBadgePrefix: 'فرع / استقبال',
      qrDefaultLabel: 'امسح الكود لتصفح الخدمات وحجز موعدك',
      qrBuilderDesc: 'يتولد محلياً بدون إنترنت ويفتح قائمة الخدمات والحجز مباشرة.',
      notePlaceholder: 'مثال: عندي فرعين ومحتاج ربط مواعيد الأطباء + QR للاستقبال',
      orderToast: 'جرّب حجز الخدمة زي عميلك تماماً',
      qrNavDesc: 'كروت الاستقبال والنسخ',
      menuNavDesc: 'الخدمات والأسعار والصور',
    };
  }

  if (isRetail) {
    return {
      kind: 'retail',
      menuShort: 'المنتجات',
      viewCatalogBtn: 'المنتجات',
      nextToMenuBtn: 'عدّل المنتجات',
      stepPreviewLabel: 'معاينة الكولكشن وتجربة الطلب كعميل',
      stepEditLabel: 'تعديل سعر أو صورة قطعة بنفسك',
      welcomeHint: 'معاينة فورية لمتجرك وطلبات الواتساب — بدون تسجيل أو تكلفة',
      heroHint: 'بص على المتجر زي ما العميل هيشوفه — أو جرّب تختار قطعة وتطلب بنفسك.',
      menuEyebrow: 'الخطوة 3 من 4 · عدّل منتج بنفسك',
      menuHint: 'عدّل أي سعر أو ارفع صورة قطعة واضغط «حفظ وتطبيق المعاينة» — أو استخدم التعديل السريع للتجربة.',
      menuSuccessLine: 'اتحفظ التعديل واتطبّق فعلاً على المتجر الحي.',
      qrEyebrow: 'الخطوة 4 من 4 · جهّز كارت المتجر والتغليف',
      qrHint: 'غيّر رقم الفرع أو انسخ رابط الكود أو حمّل صورة QR لكروت الشنط والفرع.',
      qrSuccessLine: 'كود المتجر جاهز — أي عميل يمسحه يفتح منتجاتك ويطلب مباشرة.',
      catalogAndPricesLabel: 'المنتجات والأسعار',
      qrLedgerLabel: 'كود QR للمتجر والتغليف',
      flowLedgerLabel: 'رحلة طلب العميل',
      testFlowBtn: 'جرّب تطلب كعميل',
      systemLabel: 'متجر إلكتروني + طلب واتساب',
      qrBriefLabel: 'كود QR للمتجر والتغليف: مطلوب (تم تجربته)',
      flowBriefLabel: 'تجربة الطلب من منظور العميل: تم تجربتها',
      qrOptionPrimary: 'كارت فرع / داخل التغليف',
      qrOptionSecondary: 'كتالوج رئيسي / إنستجرام',
      qrOptionFlyer: 'فلاير أو بوستر إعلاني',
      qrUnitInputLabel: 'رقم الفرع أو الكولكشن (اختياري)',
      qrBadgePrefix: 'فرع رقم',
      qrDefaultLabel: 'امسح الكود لتصفح الكولكشن والطلب مباشرة',
      qrBuilderDesc: 'يتولد محلياً بدون إنترنت ويفتح منتجات المتجر مباشرة للعميل.',
      notePlaceholder: 'مثال: محتاج عرض مقاسات وألوان وربط إنستاباي + كروت تغليف',
      orderToast: 'جرّب تختار المقاس والإضافات وتضيف للسلة زي عميلك',
      qrNavDesc: 'كروت المتجر والنسخ',
      menuNavDesc: 'المنتجات والمقاسات والصور',
    };
  }

  return {
    kind: 'food',
    menuShort: 'المنيو',
    viewCatalogBtn: 'المنيو',
    nextToMenuBtn: 'عدّل المنيو',
    stepPreviewLabel: 'معاينة المنيو وتجربة الطلب كعميل',
    stepEditLabel: 'تعديل سعر أو صورة صنف بنفسك',
    welcomeHint: 'تجربة تفاعلية · 60 ثانية بدون تسجيل أو تكلفة',
    heroHint: 'اسحب الأكثر طلباً والعروض — أو افتح أول صنف وجرّب الأحجام والإضافات زي عميلك.',
    menuEyebrow: 'الخطوة 3 من 4 · عدّل صنف بنفسك',
    menuHint: 'عدّل أي سعر أو ارفع صورة واضغط «حفظ وتطبيق المعاينة» — أو جرّب التعديل السريع وشوفه فوراً على المنيو.',
    menuSuccessLine: 'اتحفظ التعديل واتطبّق فعلاً على المنيو الحي.',
    qrEyebrow: 'الخطوة 4 من 4 · جهّز كارت الطاولة',
    qrHint: 'غيّر رقم الطاولة أو انسخ رابط الكود أو حمّل صورة QR للطباعة.',
    qrSuccessLine: 'كود الطاولة جاهز — أي زبون يمسحه يدخل منيوك مباشرة.',
    catalogAndPricesLabel: 'المنيو والأسعار',
    qrLedgerLabel: 'كود طاولة (QR)',
    flowLedgerLabel: 'رحلة طلب العميل',
    testFlowBtn: 'افتح صنف وشوف الإضافات',
    systemLabel: 'منيو إلكتروني + طلب واتساب',
    qrBriefLabel: 'كود QR للطاولات: مطلوب (تم تجربته)',
    flowBriefLabel: 'تجربة الطلب من منظور العميل: تم تجربتها',
    qrOptionPrimary: 'كارت طاولة داخل المحل',
    qrOptionSecondary: 'منيو رئيسي / استلام',
    qrOptionFlyer: 'فلاير أو بوستر إعلاني',
    qrUnitInputLabel: 'رقم الطاولة (اختياري)',
    qrBadgePrefix: 'طاولة رقم',
    qrDefaultLabel: 'امسح الكود لتصفح المنيو والطلب',
    qrBuilderDesc: 'يتولد محلياً بدون إنترنت ويفتح المنيو مباشرة للعميل.',
    notePlaceholder: 'مثال: عندي فرعين ومحتاج ربط إنستاباي + QR للطاولات',
    orderToast: 'جرّب تختار الحجم والإضافات وتضيف للسلة زي عميلك',
    qrNavDesc: 'كروت الطاولة والنسخ',
    menuNavDesc: 'الأسعار والمقاسات والصور',
  };
}

export const CHALLENGE_STAGES: ChallengeStageDef[] = [
  {
    id: 'hero',
    stepNumber: 1,
    code: '01',
    prizeLabel: 'أول انطباع',
    shortTitle: 'المعاينة',
    hostEyebrow: 'الخطوة 1 من 4 · نظرة العميل',
    hostHint: 'بص على الواجهة زي ما زبونك هيشوفها — أو جرّب تختار صنف وتطلب بنفسك.',
    successLine: 'ممتاز — دلوقتي شوف إزاي تغيّر شكل المكان كله بضغطة.',
  },
  {
    id: 'style',
    stepNumber: 2,
    code: '02',
    prizeLabel: 'هوية البراند',
    shortTitle: 'الستايل',
    hostEyebrow: 'الخطوة 2 من 4 · بدّل الهوية البصرية',
    hostHint: 'اختر أي ستايل تحت وشوف ألوان وروح الصفحة بتتغير فوراً قدام عينك.',
    successLine: 'اتغيّرت الهوية فوراً — تقدر تكمل أو تجرّب ستايل تاني.',
  },
  {
    id: 'menu',
    stepNumber: 3,
    code: '03',
    prizeLabel: 'تحكم كامل',
    shortTitle: 'المنيو',
    hostEyebrow: 'الخطوة 3 من 4 · عدّل صنف بنفسك',
    hostHint: 'عدّل أي سعر أو ارفع صورة واضغط «حفظ وتطبيق المعاينة» — أو استخدم التعديل السريع للتجربة.',
    successLine: 'اتحفظ التعديل واتطبّق فعلاً على المنيو الحي.',
  },
  {
    id: 'qr',
    stepNumber: 4,
    code: '04',
    prizeLabel: 'منيو طاولات',
    shortTitle: 'كود QR',
    hostEyebrow: 'الخطوة 4 من 4 · جهّز كارت الطاولة',
    hostHint: 'غيّر رقم الطاولة أو انسخ رابط الكود أو حمّل صورة QR للطباعة.',
    successLine: 'كود الطاولة جاهز — أي زبون يمسحه يدخل منيوك مباشرة.',
  },
  {
    id: 'victory',
    stepNumber: 5,
    code: '05',
    prizeLabel: 'جاهز للعرض',
    shortTitle: 'النتيجة',
    hostEyebrow: 'ملخص تجربتك الحية',
    hostHint: 'كل تغيير عملته متطبّق دلوقتي على الموقع ورا الشاشة.',
    successLine: 'تجربتك اكتملت بنجاح.',
  },
];

export function createInitialChallengeState(initialPreset = 'dark-grill'): ChallengeProgress {
  return {
    stage: 'hero',
    accepted: false,
    dismissed: false,
    styleChanges: 0,
    menuSaved: 0,
    qrInteracted: 0,
    testedOrder: 0,
    initialPreset,
    currentPreset: initialPreset,
    lastModifiedItemName: null,
    lastModifiedDetail: null,
    customBrandName: null,
  };
}

export function getChallengeStageDef(stageId: ChallengeStageId): ChallengeStageDef {
  return CHALLENGE_STAGES.find((stage) => stage.id === stageId) || CHALLENGE_STAGES[0];
}

export function getChallengeHostPrompt(
  stageId: ChallengeStageId,
  shopName: string,
  businessType = '',
  mode: 'order' | 'booking' = 'order'
): string {
  const safeName = (shopName || 'نشاطك').trim();
  const vocab = getChallengeVocabulary(businessType, mode);

  switch (stageId) {
    case 'hero':
      if (vocab.kind === 'booking') {
        return `تخيّل إن «${safeName}» ده مكانك أنت — دي أول شاشة العميل هيشوفها قبل ما يحجز.`;
      }
      return `تخيّل إن «${safeName}» ده مكانك أنت — دي أول شاشة عميلك هيشوفها قبل ما يطلب.`;
    case 'style':
      return `انهي روح تليق ببراند «${safeName}» أكتر؟ بدّل الستايل بنفسك وقارن الفرق فوراً.`;
    case 'menu':
      if (vocab.kind === 'booking') {
        return `إنت دلوقتي جوه لوحة «${safeName}» — غيّر سعر خدمة أو صورتها وشوف البساطة.`;
      }
      if (vocab.kind === 'retail') {
        return `إنت دلوقتي جوه لوحة «${safeName}» — غيّر سعر قطعة أو صورتها وشوف البساطة.`;
      }
      return `إنت دلوقتي جوه لوحة «${safeName}» — غيّر سعر صنف أو ارفع صورته وشوف البساطة.`;
    case 'qr':
      if (vocab.kind === 'booking') {
        return `خلّصنا الخدمات. دلوقتي جهّز كود QR للاستقبال عشان عملاء «${safeName}» يحجزوا مباشرة.`;
      }
      if (vocab.kind === 'retail') {
        return `خلّصنا المنتجات. دلوقتي جهّز كود QR للمتجر عشان عملاء «${safeName}» يوصلوا لكولكشنك مباشرة.`;
      }
      return `خلّصنا المنيو. دلوقتي جهّز كود QR عشان عملاء «${safeName}» يوصلوا لقائمتك مباشرة.`;
    case 'victory':
      if (vocab.kind === 'booking') {
        return `في أقل من دقيقة، ظبّطت واجهة «${safeName}» وخدماته وكود الاستقبال بنفسك.`;
      }
      if (vocab.kind === 'retail') {
        return `في أقل من دقيقة، ظبّطت واجهة «${safeName}» ومنتجاته وكود المتجر بنفسك.`;
      }
      return `في أقل من دقيقة، ظبّطت واجهة «${safeName}» ومنيوه وكود الطاولة بنفسك.`;
    default:
      return `أهلاً بيك في التجربة التفاعلية مع «${safeName}».`;
  }
}

export function getChallengeLauncherLabel(
  businessType = '',
  mode: 'order' | 'booking' = 'order'
): string {
  const t = String(businessType || '').trim();
  if (mode === 'booking' || /عياد|دكتور|أسنان|اسنان|مركز|تجميل|صالون/.test(t)) {
    return 'جرّب موقعك كصاحب العيادة';
  }
  if (/كافيه|قهو|كوفي|مقهى/.test(t)) {
    return 'جرّب موقعك كصاحب الكافيه';
  }
  if (/ملابس|متجر|ستور|براند|أزياء|ازياء/.test(t)) {
    return 'جرّب موقعك كصاحب المتجر';
  }
  if (/جيلاتي|آيس|حلويات|مخبز/.test(t)) {
    return 'جرّب موقعك كصاحب المحل';
  }
  return 'جرّب تحدي صاحب المطعم';
}

export function isStageGoalCompleted(
  state: ChallengeProgress,
  stageId: ChallengeStageId = state.stage
): boolean {
  switch (stageId) {
    case 'hero':
      return state.accepted;
    case 'style':
      return state.styleChanges > 0;
    case 'menu':
      return state.menuSaved > 0;
    case 'qr':
      return state.qrInteracted > 0;
    case 'victory':
      return state.stage === 'victory';
    default:
      return false;
  }
}

export function getNextStageId(current: ChallengeStageId): ChallengeStageId {
  const idx = CHALLENGE_STAGE_IDS.indexOf(current);
  if (idx < 0 || idx >= CHALLENGE_STAGE_IDS.length - 1) return 'victory';
  return CHALLENGE_STAGE_IDS[idx + 1];
}

export function getPrevStageId(current: ChallengeStageId): ChallengeStageId {
  const idx = CHALLENGE_STAGE_IDS.indexOf(current);
  if (idx <= 0) return 'hero';
  return CHALLENGE_STAGE_IDS[idx - 1];
}

export function recordStyleSwitch(
  state: ChallengeProgress,
  newPreset: string
): ChallengeProgress {
  const changed = Boolean(newPreset) && newPreset !== state.currentPreset;
  return {
    ...state,
    currentPreset: newPreset || state.currentPreset,
    styleChanges: changed ? state.styleChanges + 1 : state.styleChanges,
  };
}

export function recordMenuSaved(
  state: ChallengeProgress,
  itemName?: string,
  detail?: string
): ChallengeProgress {
  return {
    ...state,
    menuSaved: state.menuSaved + 1,
    lastModifiedItemName: itemName?.trim() || state.lastModifiedItemName,
    lastModifiedDetail: detail?.trim() || state.lastModifiedDetail,
  };
}

export function recordQrAction(state: ChallengeProgress): ChallengeProgress {
  return {
    ...state,
    qrInteracted: state.qrInteracted + 1,
  };
}

export function recordOrderTest(state: ChallengeProgress): ChallengeProgress {
  return {
    ...state,
    testedOrder: Number(state.testedOrder || 0) + 1,
  };
}

export function setChallengeBrandName(
  state: ChallengeProgress,
  brandName: string
): ChallengeProgress {
  const clean = String(brandName || '').trim().slice(0, 40);
  return {
    ...state,
    customBrandName: clean || null,
  };
}

export function computeChallengeSummary(state: ChallengeProgress): ChallengeSummary {
  const customizedStyle = state.styleChanges > 0;
  const editedMenu = state.menuSaved > 0;
  const builtQr = state.qrInteracted > 0;
  const totalMilestones = 3;
  const milestonesDone = [customizedStyle, editedMenu, builtQr].filter(Boolean).length;
  const scorePercent = Math.round((milestonesDone / totalMilestones) * 100);

  return {
    scorePercent,
    milestonesDone,
    totalMilestones,
    customizedStyle,
    editedMenu,
    builtQr,
  };
}

export function formatPresetTransition(initialLabel: string, currentLabel: string): string {
  const from = (initialLabel || '').trim();
  const to = (currentLabel || '').trim();
  if (!from || !to || from === to) return to || from;
  return `${from} ← ${to}`;
}

export interface SmhRequestBriefInput {
  templateName: string;
  businessType: string;
  customBrandName?: string | null;
  city?: string;
  mode?: 'order' | 'booking';
  presetTransition: string;
  editedItemName?: string | null;
  editedDetail?: string | null;
  qrTested?: boolean;
  orderFlowTested?: boolean;
  note?: string;
}

export function buildSmhProjectRequestMessage(input: SmhRequestBriefInput): string {
  const cleanBrand = String(input.customBrandName || '').trim();
  const cleanNote = String(input.note || '').trim();
  const vocab = getChallengeVocabulary(input.businessType, input.mode || 'order');
  const lines: string[] = [
    'طلب تنفيذ موقع حقيقي — SMH',
    'أهلاً فريق SMH، جرّبت المعاينة التفاعلية وحابب أنفّذ نسخة حقيقية لنشاطي:',
    '',
    `• النموذج المختار: ${input.templateName || 'قالب عرض'} (${input.businessType || 'نشاط تجاري'})`,
  ];

  if (cleanBrand) {
    lines.push(`• اسم نشاطي: ${cleanBrand}`);
  }
  if (input.city) {
    lines.push(`• المدينة: ${input.city}`);
  }
  lines.push(`• النظام المطلوب: ${vocab.systemLabel}`);
  if (input.presetTransition) {
    lines.push(`• الهوية والألوان المختارة: ${input.presetTransition}`);
  }
  if (input.editedItemName) {
    lines.push(
      `• مثال تعديل جرّبته: ${input.editedItemName}${input.editedDetail ? ` (${input.editedDetail})` : ''}`
    );
  }
  if (input.qrTested) {
    lines.push(`• ${vocab.qrBriefLabel}`);
  }
  if (input.orderFlowTested) {
    lines.push(`• ${vocab.flowBriefLabel}`);
  }
  if (cleanNote) {
    lines.push(`• ملاحظات إضافية: ${cleanNote}`);
  }

  lines.push('');
  lines.push('ممكن تفاصيل الباقة والمدة اللازمة للتجهيز والنشر بدومين خاص؟');
  return lines.join('\n');
}

export function buildChallengeShareUrl(baseUrl: string, sample: string): string {
  try {
    const url = new URL(baseUrl);
    if (sample && sample !== 'waqid') {
      url.searchParams.set('demo', sample);
    } else {
      url.searchParams.delete('demo');
    }
    url.searchParams.set('challenge', '1');
    url.searchParams.delete('hub');
    url.hash = '';
    return url.toString();
  } catch {
    return baseUrl;
  }
}
