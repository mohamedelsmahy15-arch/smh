import {
  AlertTriangle,
  ArrowDown,
  Clock,
  MessageSquareText,
  Repeat,
  ShoppingBag,
  Smartphone,
  UserX,
} from 'lucide-react';
import type { SmhLang } from '../../utils/smhSite';
import { SmhCard } from './SmhCard';

interface SmhStoryChaptersProps {
  lang: SmhLang;
}

const STORY_COPY = {
  ar: {
    customer: {
      kicker: 'أولاً · من عين الزبون',
      title: 'الزبون جعان… بس مش لاقي المنيو.',
      body: 'هو عايز يعرف بتقدم إيه، والأسعار كام، ويطلب بسهولة. كل ما يضطر يدور ويسأل أكتر، ممكن يفقد اهتمامه.',
      imageAlt: 'عميل وعميلة في حيرة أمام صورة منيو صغيرة وغير واضحة على الموبايل',
      imageCaption: 'لما المنيو يكون صورة قديمة وسط البوستات، الزبون بيقف ويسأل بدل ما يطلب.',
      cta: 'طب وده بيعمل إيه عندك؟',
      chips: ['«فين المنيو؟»', '«الأسعار دي حديثة؟»', '«فيه توصيل؟»'],
    },
    owner: {
      kicker: 'ثانياً · من عين صاحب المطعم',
      title: 'إنت صاحب مطعم… مش خدمة رد على الرسائل.',
      body: 'فين المنيو؟ بكام؟ بتوصلوا فين؟ نفس الأسئلة بتاخد من وقتك كل يوم، وإنت محتاج تكون مركز في إدارة مطعمك.',
      imageAlt: 'صاحب مطعم مصري مشغول ومضغوط يرد على التليفون ويفحص أوراق طلبات متراكمة',
      imageCaption: 'الرد اليدوي وسط ضغط المطبخ والكاشير بيزود فرص التلخبط وتأخير الطلبات.',
      points: [
        {
          icon: Repeat,
          title: 'أسئلة بتتكرر.',
          desc: 'نفس الأسئلة عن المنيو والأسعار بتترد عليها عشرات المرات كل يوم.',
        },
        {
          icon: Clock,
          title: 'وقت بيتقطع.',
          desc: 'كل رسالة بتسحب تركيزك من الجودة، التجهيز، وخدمة الزبون اللي واقف قدامك.',
        },
        {
          icon: UserX,
          title: 'عميل ممكن يزهق ويمشي.',
          desc: 'تأخر الرد مش معناه ضياع كل طلب، لكنه خطر حقيقي إن الزبون يروح لمكان أسهل.',
        },
      ],
      cta: 'شوف الحل البسيط',
    },
    solution: {
      kicker: 'ثالثاً · الحل العملي',
      title: 'خلّي كل اللي العميل محتاجه قدامه.',
      body: 'بدل ما يفضل يسأل، يفتح المنيو، يشوف الصور والأسعار، يختار اللي يعجبه، ويراجع طلبه في خطوات واضحة.',
      cta: 'جرّب المنيو الحي باسم مطعمك',
      secondaryHint: 'توضيح: الأصناف والأسعار المعروضة هنا بيانات تجريبية للعرض فقط.',
      steps: [
        {
          num: '01',
          icon: Smartphone,
          iconAnim: 'smh-ico-phone',
          title: 'شاف المنيو.',
          desc: 'لينك واحد سريع يفتح من الإعلان أو كود QR ويعرض صور واضحة بدون زووم.',
        },
        {
          num: '02',
          icon: ShoppingBag,
          iconAnim: 'smh-ico-grill',
          title: 'اختار طلبه.',
          desc: 'شاف الأسعار بالجنيه المصري، حدد الكميات، وشاف الإجمالي بيتحسب قدامه.',
        },
        {
          num: '03',
          icon: MessageSquareText,
          iconAnim: 'smh-ico-wa',
          title: 'جهّز رسالة واتساب.',
          desc: 'طلب مرتب وجاهز للمراجعة والإرسال على واتساب من غير كتابة يدوية متعبة.',
        },
      ],
    },
  },
  en: {
    customer: {
      kicker: '01 · The Customer Side',
      title: 'The customer is hungry… but can’t find the menu.',
      body: 'They just want to see what you serve, check real prices, and order easily. Every extra step and DM risks losing their interest.',
      imageAlt: 'Two confused customers looking at a blurry, hard-to-read social media menu on a smartphone',
      imageCaption: 'When your menu is buried in old posts, visitors pause to ask instead of ordering.',
      cta: 'See how this hits the owner',
      chips: ['“Where’s the menu?”', '“Are these prices current?”', '“Do you deliver?”'],
    },
    owner: {
      kicker: '02 · The Owner Side',
      title: 'You’re a restaurant owner… not a message desk.',
      body: 'Where’s the menu? How much? Do you deliver? The same questions pull your focus away every single day.',
      imageAlt: 'Overwhelmed Egyptian restaurant owner on a phone call reviewing messy paper order slips during rush hour',
      imageCaption: 'Manual replies during rush hour add friction and increase the chance of missed details.',
      points: [
        {
          icon: Repeat,
          title: 'Repeated questions.',
          desc: 'Answering the exact same menu and pricing DMs over and over every shift.',
        },
        {
          icon: Clock,
          title: 'Interrupted focus.',
          desc: 'Every message breaks attention away from food quality and in-store guests.',
        },
        {
          icon: UserX,
          title: 'A real risk of drop-off.',
          desc: 'Slow replies don’t guarantee a lost sale, but make it easier for diners to move on.',
        },
      ],
      cta: 'See the simple fix',
    },
    solution: {
      kicker: '03 · The Solution',
      title: 'Put everything your customer needs right in front of them.',
      body: 'Instead of asking back and forth, they open the menu, check real photos and prices, pick their items, and review the order clearly.',
      cta: 'Try the Live Menu in the Hero',
      secondaryHint: 'Note: dish names and EGP prices shown here are demo examples only.',
      steps: [
        {
          num: '01',
          icon: Smartphone,
          iconAnim: 'smh-ico-phone',
          title: 'Saw the menu.',
          desc: 'One fast link from your ad or QR code with readable photos and no pinching.',
        },
        {
          num: '02',
          icon: ShoppingBag,
          iconAnim: 'smh-ico-grill',
          title: 'Picked their order.',
          desc: 'Clear EGP prices, simple quantities, and a live total right on screen.',
        },
        {
          num: '03',
          icon: MessageSquareText,
          iconAnim: 'smh-ico-wa',
          title: 'Prepared the WhatsApp order.',
          desc: 'A structured message ready for the customer to review and send.',
        },
      ],
    },
  },
} as const;

export function SmhStoryChapters({ lang }: SmhStoryChaptersProps) {
  const t = STORY_COPY[lang];

  return (
    <>
      {/* SECTION 02 — THE CUSTOMER'S PROBLEM */}
      <section
        id="customer-problem"
        className="smh-deep-band relative z-10 scroll-mt-16 border-t border-[#D3D3D3]/12 py-16 sm:py-22"
        aria-labelledby="customer-problem-heading"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="smh-rv grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Matching Photo FIRST on mobile so headline & emotion stay united */}
            <div className="lg:col-span-6">
              <div className="smh-card smh-media-zoom relative overflow-hidden rounded-2xl border border-rose-400/28 bg-[#020D1E] shadow-[0_24px_56px_-20px_rgba(0,0,0,0.75)]">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src="/assets/smh/hero-before.webp"
                    alt={t.customer.imageAlt}
                    className="h-full w-full object-cover object-top"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="border-t border-white/10 bg-[#020D1E]/95 px-4 py-3 text-xs leading-relaxed text-[#D3D3D3]">
                  <span className="inline-flex items-start gap-2">
                    <AlertTriangle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400"
                      aria-hidden="true"
                    />
                    <span>{t.customer.imageCaption}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-bold text-[#FCD978]">{t.customer.kicker}</p>
              <h2
                id="customer-problem-heading"
                className="mt-3 text-balance text-2xl font-extrabold leading-snug text-white sm:text-4xl sm:leading-[1.28]"
              >
                {t.customer.title}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D3D3D3] sm:text-base">
                {t.customer.body}
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5">
                {t.customer.chips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-lg border border-rose-400/25 bg-[#020D1E]/85 px-3.5 py-2 text-xs font-bold text-[#E6EBF0]"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <a
                href="#owner-problem"
                className="mt-7 inline-flex min-h-[42px] items-center gap-2 text-sm font-bold text-[#FCD978] underline decoration-[#DBA434]/60 underline-offset-4 transition-colors hover:text-white"
              >
                <span>{t.customer.cta}</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03 — THE RESTAURANT OWNER'S PROBLEM */}
      <section
        id="owner-problem"
        className="smh-navy-band relative z-10 scroll-mt-16 border-t border-[#D3D3D3]/12 py-16 sm:py-22"
        aria-labelledby="owner-problem-heading"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="smh-rv grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="order-2 lg:order-1 lg:col-span-6">
              <p className="text-xs font-bold text-[#FCD978]">{t.owner.kicker}</p>
              <h2
                id="owner-problem-heading"
                className="mt-3 text-balance text-2xl font-extrabold leading-snug text-white sm:text-4xl sm:leading-[1.28]"
              >
                {t.owner.title}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D3D3D3] sm:text-base">
                {t.owner.body}
              </p>

              <div className="mt-6 space-y-3">
                {t.owner.points.map((pt) => {
                  const Icon = pt.icon;
                  return (
                    <SmhCard
                      key={pt.title}
                      className="flex items-start gap-3.5 rounded-xl border border-[#D3D3D3]/14 bg-[#041229] p-4"
                    >
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DBA434]/35 bg-[#081C40] text-[#FCD978]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-sm font-extrabold text-white sm:text-base">
                          {pt.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#D3D3D3] sm:text-sm">
                          {pt.desc}
                        </p>
                      </div>
                    </SmhCard>
                  );
                })}
              </div>

              <a
                href="#solution"
                className="mt-7 inline-flex min-h-[42px] items-center gap-2 text-sm font-bold text-[#FCD978] underline decoration-[#DBA434]/60 underline-offset-4 transition-colors hover:text-white"
              >
                <span>{t.owner.cta}</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-6">
              <div className="smh-card smh-media-zoom relative overflow-hidden rounded-2xl border border-[#DBA434]/30 bg-[#041229] shadow-[0_24px_56px_-20px_rgba(0,0,0,0.75)]">
                <div className="aspect-[4/5] max-h-[540px] w-full overflow-hidden">
                  <img
                    src="/assets/smh/flow-chaos.jpg"
                    alt={t.owner.imageAlt}
                    className="h-full w-full object-cover object-[50%_42%]"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="border-t border-white/10 bg-[#020D1E]/95 px-4 py-3 text-xs leading-relaxed text-[#D3D3D3]">
                  {t.owner.imageCaption}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 04 — THE SOLUTION: 3-STEP VISUAL DEMONSTRATION */}
      <section
        id="solution"
        className="smh-deep-band relative z-10 scroll-mt-16 border-t border-[#D3D3D3]/12 py-16 sm:py-24"
        aria-labelledby="solution-heading"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="smh-rv flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold text-[#FCD978]">{t.solution.kicker}</p>
              <h2
                id="solution-heading"
                className="mt-3 text-balance text-2xl font-extrabold leading-snug text-white sm:text-4xl"
              >
                {t.solution.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#D3D3D3] sm:text-base">
                {t.solution.body}
              </p>
            </div>

            <a
              href="#hero"
              className="smh-btn-glow smh-btn-primary inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-bold text-[#020D1E]"
            >
              <span>{t.solution.cta}</span>
            </a>
          </div>

          {/* 3 Paired Visual Steps — Native UI + Clean Real Photos (zero distorted Arabic text) */}
          <div className="smh-rv mt-10 grid gap-5 lg:grid-cols-3">
            {/* STEP 01 — Saw the menu */}
            <SmhCard className="smh-icon-trigger smh-ico-phone flex h-full flex-col overflow-hidden rounded-2xl border border-[#DBA434]/35 bg-[#020D1E]">
              <div className="smh-media-zoom aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-[#081C40]">
                <img
                  src="/assets/smh/flow-menu-hand.jpg"
                  alt={
                    lang === 'ar'
                      ? 'يد عميل تتصفح منيو مطعم واضح بصور الأصناف على الموبايل'
                      : 'Customer hands browsing a crisp digital food menu on a smartphone'
                  }
                  className="h-full w-full object-cover object-center"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#DBA434]/50 bg-[#081C40] font-extrabold text-[#FCD978] tabular-nums">
                    {t.solution.steps[0].num}
                  </span>
                  <Smartphone className="smh-ico h-4 w-4 text-[#FCD978]" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-white">
                  {t.solution.steps[0].title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D3D3D3]">
                  {t.solution.steps[0].desc}
                </p>
              </div>
            </SmhCard>

            {/* STEP 02 — Picked their order (real food photos + live frontend EGP text) */}
            <SmhCard className="smh-icon-trigger smh-ico-grill flex h-full flex-col overflow-hidden rounded-2xl border border-[#DBA434]/35 bg-[#020D1E]">
              <div className="flex aspect-[4/3] w-full flex-col justify-center gap-2.5 border-b border-white/10 bg-[#081C40] p-4">
                <div className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#020D1E] p-2.5">
                  <img
                    src="/assets/menu/kofta.webp"
                    alt={lang === 'ar' ? 'كفتة بلدي — صنف تجريبي' : 'Baladi Kofta — demo item'}
                    className="h-14 w-16 shrink-0 rounded-lg object-cover"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-extrabold text-white">
                      {lang === 'ar' ? 'كفتة بلدي' : 'Baladi Kofta'}
                    </p>
                    <p className="mt-0.5 text-[11px] font-bold text-[#FCD978] tabular-nums">
                      {lang === 'ar' ? '220 ج.م' : '220 EGP'}
                    </p>
                  </div>
                  <span className="rounded-lg bg-[#DBA434] px-2.5 py-1 text-xs font-extrabold text-[#020D1E] tabular-nums">
                    1×
                  </span>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#020D1E] p-2.5">
                  <img
                    src="/assets/seafood/shrimp.webp"
                    alt={lang === 'ar' ? 'جمبري باترفلاي — صنف تجريبي' : 'Garlic Shrimp — demo item'}
                    className="h-14 w-16 shrink-0 rounded-lg object-cover"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-extrabold text-white">
                      {lang === 'ar' ? 'جمبري باترفلاي' : 'Garlic Shrimp'}
                    </p>
                    <p className="mt-0.5 text-[11px] font-bold text-[#FCD978] tabular-nums">
                      {lang === 'ar' ? '340 ج.م' : '340 EGP'}
                    </p>
                  </div>
                  <span className="rounded-lg bg-white/12 px-2.5 py-1 text-xs font-bold text-[#D3D3D3]">
                    +
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#DBA434]/50 bg-[#081C40] font-extrabold text-[#FCD978] tabular-nums">
                    {t.solution.steps[1].num}
                  </span>
                  <ShoppingBag className="smh-ico h-4 w-4 text-[#FCD978]" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-white">
                  {t.solution.steps[1].title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D3D3D3]">
                  {t.solution.steps[1].desc}
                </p>
              </div>
            </SmhCard>

            {/* STEP 03 — Prepared WhatsApp order (native crisp bubble) */}
            <SmhCard className="smh-icon-trigger smh-ico-wa flex h-full flex-col overflow-hidden rounded-2xl border border-[#074C40]/80 bg-[#020D1E]">
              <div className="flex aspect-[4/3] w-full flex-col justify-center border-b border-white/10 bg-[#081C40] p-4">
                <div className="rounded-2xl border border-[#074C40] bg-[#07362E]/85 p-3.5 text-xs leading-relaxed text-[#ECFDF5] tabular-nums">
                  <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[#FCD978]">
                    <MessageSquareText className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                    <span>
                      {lang === 'ar' ? 'معاينة رسالة واتساب' : 'WhatsApp Order Preview'}
                    </span>
                  </p>
                  <p className="whitespace-pre-line">
                    {lang === 'ar'
                      ? `طلب جديد — اسم مطعمك\n• 1× كفتة بلدي — 220 ج.م\n• 1× طحينة — 50 ج.م\nالإجمالي التقديري: 270 ج.م`
                      : `New Order — Your Place\n• 1× Baladi Kofta — 220 EGP\n• 1× Tahina — 50 EGP\nEstimated Total: 270 EGP`}
                  </p>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#074C40] bg-[#074C40]/40 font-extrabold text-[#FCD978] tabular-nums">
                    {t.solution.steps[2].num}
                  </span>
                  <MessageSquareText className="smh-ico h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-white">
                  {t.solution.steps[2].title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D3D3D3]">
                  {t.solution.steps[2].desc}
                </p>
              </div>
            </SmhCard>
          </div>

          <p className="mt-4 text-center text-[11px] text-[#D3D3D3]/70">
            {t.solution.secondaryHint}
          </p>
        </div>
      </section>
    </>
  );
}
