import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Globe,
  Layers,
  MessageSquareText,
  RotateCcw,
  Settings,
  Smartphone,
} from 'lucide-react';
import type { SampleKey } from '../../config/smhCatalog';
import {
  buildPreviewUrl,
  buildSmhWhatsAppUrl,
  type SmhLang,
  type SmhPackageId,
} from '../../utils/smhSite';
import { SmhCard } from './SmhCard';

interface SmhDiscoverySectionProps {
  lang: SmhLang;
  onNavigatePreview: (url: string) => void;
  onSelectPackage: (pkgId: SmhPackageId) => void;
}

interface ChallengeItem {
  id: string;
  label: Record<SmhLang, string>;
  problem: Record<SmhLang, string>;
  solution: Record<SmhLang, string>;
  serviceName: Record<SmhLang, string>;
  packageId: SmhPackageId;
  previewSample?: SampleKey;
  previewLabel: Record<SmhLang, string>;
  icon: typeof MessageSquareText;
  iconAnim: string;
}

const CHALLENGES: ChallengeItem[] = [
  {
    id: 'orders',
    label: {
      ar: 'الطلبات والرسائل متلخبطة.',
      en: 'Orders & messages are messy.',
    },
    problem: {
      ar: 'الزبون بيسأل عن المنيو والسعر والتوصيل في رسائل متفرقة، والرد بيتأخر وقت الذروة.',
      en: 'Customers ask for menus, prices, and delivery fees across scattered DMs during rush hours.',
    },
    solution: {
      ar: 'منيو موبايل واضح بسلة وحساب إجمالي تلقائي يجهّز رسالة واتساب منظّمة للزبون قبل الإرسال.',
      en: 'A clean mobile menu with live cart math preparing one structured WhatsApp message.',
    },
    serviceName: { ar: 'باقة SMH Smart Ordering', en: 'SMH Smart Ordering' },
    packageId: 'smart',
    previewSample: 'waqid',
    previewLabel: { ar: 'جرّب نموذج الطلبات الحي', en: 'Try Live Ordering Demo' },
    icon: MessageSquareText,
    iconAnim: 'smh-ico-wa',
  },
  {
    id: 'website',
    label: {
      ar: 'محتاج موقع يعرض شغلي بشكل احترافي.',
      en: 'I need a professional website.',
    },
    problem: {
      ar: 'معلومات نشاطك متبعثرة بين بوستات السوشيال بدون رابط رسمي واحد يشرحك بسرعة.',
      en: 'Your services and details are scattered across social feeds with no single clear hub.',
    },
    solution: {
      ar: 'موقع سريع ومتجاوب بهويتك يجمع خدماتك وأعمالك ويحوّل الزائر لاستفسار مباشر على واتساب.',
      en: 'A fast branded site organizing your offering and guiding visitors straight to WhatsApp.',
    },
    serviceName: { ar: 'باقة SMH Launch', en: 'SMH Launch' },
    packageId: 'launch',
    previewSample: 'cafe',
    previewLabel: { ar: 'شاهد نموذج العرض السريع', en: 'View Launch Demo' },
    icon: Globe,
    iconAnim: 'smh-ico-browser',
  },
  {
    id: 'operations',
    label: {
      ar: 'عندي عمليات يدوية محتاجة تنظيم.',
      en: 'Manual operations need structure.',
    },
    problem: {
      ar: 'الأصناف والملاحظات والطلبات بتتكتب أكتر من مرة بين الإدارة والكاشير والمطبخ.',
      en: 'Orders and notes are re-typed manually between manager, cashier, and kitchen teams.',
    },
    solution: {
      ar: 'جلسة فهم لطريقة شغلك وتخطيط تدفق مخصص يربط صلاحيات المدير والكاشير وشاشة المطبخ.',
      en: 'A scoped custom workflow concept aligning manager permissions, cashier POS, and KDS.',
    },
    serviceName: { ar: 'باقة SMH Business (نطاق مخصص)', en: 'SMH Business (Custom Scope)' },
    packageId: 'business',
    previewLabel: { ar: 'استكشف قسم العمليات', en: 'Explore Operations Flow' },
    icon: Settings,
    iconAnim: 'smh-ico-gear',
  },
  {
    id: 'app',
    label: {
      ar: 'عندي فكرة تطبيق أو منتج رقمي.',
      en: 'I have an app or digital product idea.',
    },
    problem: {
      ar: 'بتحتاج توضيح الفكرة وتجربتها بشكل ملموس قبل الدخول في تكاليف تطوير كبيرة.',
      en: 'You need a clear scope and clickable concept before committing to heavy build costs.',
    },
    solution: {
      ar: 'بنبدأ بتحويل الفكرة لمسار واضح وتجربة قابلة للاختبار، وبعدها نحدد النطاق المناسب.',
      en: 'We map the core user journey first, build a testable flow, then scope full delivery.',
    },
    serviceName: { ar: 'باقة SMH Business (تحديد نطاق)', en: 'SMH Business (Scoping)' },
    packageId: 'business',
    previewSample: 'fashion',
    previewLabel: { ar: 'افتح نموذج متجر تفاعلي', en: 'Open Interactive Store Demo' },
    icon: Smartphone,
    iconAnim: 'smh-ico-phone',
  },
  {
    id: 'ux',
    label: {
      ar: 'محتاج أحسّن تجربة العملاء.',
      en: 'I want to improve customer experience.',
    },
    problem: {
      ar: 'العميل بيدخل صفحتك ومش بيفهم الخطوة الجاية بسهولة فبيقفل ويمشي.',
      en: 'Visitors land on your page unsure what to do next and leave without reaching out.',
    },
    solution: {
      ar: 'إعادة ترتيب المسار البصري، تبسيط النصوص، وإبراز زر واضح للطلب أو التواصل على الموبايل.',
      en: 'Clearer visual hierarchy, simpler copy, and friction-free mobile ordering or inquiries.',
    },
    serviceName: { ar: 'مراجعة UI/UX + SMH Smart Ordering', en: 'UI/UX + SMH Smart Ordering' },
    packageId: 'smart',
    previewSample: 'seafood',
    previewLabel: { ar: 'شاهد نموذج مأكولات بحرية', en: 'Inspect Seafood Demo' },
    icon: Layers,
    iconAnim: 'smh-ico-layers',
  },
];

export function SmhDiscoverySection({
  lang,
  onNavigatePreview,
  onSelectPackage,
}: SmhDiscoverySectionProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const current = CHALLENGES[selectedIndex];
  const Icon = current.icon;
  const PrevIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const NextIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const handlePreview = () => {
    if (current.id === 'operations') {
      document.getElementById('operations')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    onNavigatePreview(
      buildPreviewUrl({
        sample: current.previewSample || 'waqid',
        tier: current.packageId,
        challenge: current.packageId === 'smart',
      })
    );
  };

  return (
    <section
      id="discover"
      className="smh-navy-band relative scroll-mt-16 border-t border-[#D3D3D3]/12 py-14 sm:py-20"
      aria-labelledby="discover-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FCD978]">
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {lang === 'ar' ? 'اختيار موّجه · بدون استبيانات طويلة' : 'Guided Discovery · Quick & Clear'}
              </span>
            </p>
            <h2
              id="discover-heading"
              className="mt-2 text-balance text-2xl font-extrabold text-white sm:text-3xl"
            >
              {lang === 'ar' ? 'إيه اللي محتاج تطوره في شغلك؟' : 'What do you want to improve first?'}
            </h2>
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold text-[#D3D3D3]">
            <span className="tabular-nums text-[#FCD978]">
              0{selectedIndex + 1} / 0{CHALLENGES.length}
            </span>
            <button
              type="button"
              onClick={() => setSelectedIndex(0)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#D3D3D3] transition-colors hover:border-[#DBA434] hover:text-white"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{lang === 'ar' ? 'من الأول' : 'Restart'}</span>
            </button>
          </div>
        </div>

        {/* 5 Challenge Selectors */}
        <div className="mt-7 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {CHALLENGES.map((item, idx) => {
            const ItemIcon = item.icon;
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-pressed={isSelected}
                className={`smh-icon-trigger ${item.iconAnim} flex min-h-[76px] cursor-pointer flex-col items-start justify-between rounded-xl border p-3.5 text-start transition-colors ${
                  isSelected
                    ? 'border-[#DBA434] bg-[#081C40] text-[#FCD978] shadow-[0_12px_28px_-14px_rgba(219,164,52,0.45)]'
                    : 'border-[#D3D3D3]/14 bg-[#041229] text-[#E6EBF0] hover:border-[#DBA434]/55'
                }`}
              >
                <ItemIcon className="smh-ico h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="mt-2 text-xs font-bold leading-snug">{item.label[lang]}</span>
              </button>
            );
          })}
        </div>

        {/* Matched Result Card (honest guidance, never claims automated business audit) */}
        <SmhCard className="mt-5 rounded-2xl border border-[#DBA434]/40 bg-[#041229] p-6 sm:p-7">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-8">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#FCD978]">
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{current.serviceName[lang]}</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#020D1E] p-4">
                  <p className="text-[11px] font-bold text-[#D3D3D3]/75">
                    {lang === 'ar' ? 'المشكلة ببساطة' : 'The Friction'}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#E6EBF0]">
                    {current.problem[lang]}
                  </p>
                </div>
                <div className="rounded-xl border border-[#074C40]/70 bg-[#07362E]/40 p-4">
                  <p className="text-[11px] font-bold text-[#FCD978]">
                    {lang === 'ar' ? 'الحل المقترح' : 'Practical Direction'}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-white">
                    {current.solution[lang]}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-[#D3D3D3]/70">
                {lang === 'ar'
                  ? 'ملاحظة صريحة: ده توجيه إرشادي بناءً على اختيارك أنت، وليس تحليلاً آلياً لصفحتك أو مبيعاتك.'
                  : 'Honest note: this is simple guidance based on your selection, not an automated audit of your business.'}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 lg:col-span-4">
              <button
                type="button"
                onClick={handlePreview}
                className="smh-btn-glow smh-btn-primary inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-bold text-[#020D1E]"
              >
                <span>{current.previewLabel[lang]}</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectPackage(current.packageId)}
                className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border border-[#DBA434]/45 bg-[#081C40] px-4 text-xs font-bold text-[#FCD978] transition-colors hover:bg-[#0D2754]"
              >
                {lang === 'ar' ? 'اطلب استشارة للباقة المناسبة' : 'Request matching package quote'}
              </button>

              <a
                href={buildSmhWhatsAppUrl(
                  lang === 'ar'
                    ? `أهلاً SMH، اخترت التحدي: «${current.label.ar}» وحابب أعرف الأنسب لنشاطي.`
                    : `Hello SMH, my main challenge is "${current.label.en}" — let's discuss next steps.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] w-full items-center justify-center whitespace-nowrap text-xs font-semibold text-[#D3D3D3] underline-offset-4 hover:text-[#FCD978] hover:underline"
              >
                {lang === 'ar' ? 'اسألنا مباشرة على واتساب' : 'Ask directly on WhatsApp'}
              </a>

              <div className="mt-1 flex items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedIndex((i) => Math.max(0, i - 1))}
                  disabled={selectedIndex === 0}
                  className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-white/15 text-xs font-semibold text-[#D3D3D3] hover:border-[#DBA434] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <PrevIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'ar' ? 'السابق' : 'Prev'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex((i) => Math.min(CHALLENGES.length - 1, i + 1))
                  }
                  disabled={selectedIndex === CHALLENGES.length - 1}
                  className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-white/15 text-xs font-semibold text-[#D3D3D3] hover:border-[#DBA434] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <span>{lang === 'ar' ? 'التالي' : 'Next'}</span>
                  <NextIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </SmhCard>
      </div>
    </section>
  );
}
