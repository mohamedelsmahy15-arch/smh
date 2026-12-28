import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  MessageCircle,
  Minus,
  Trophy,
} from 'lucide-react';
import { SMH_COPY, SMH_PACKAGES } from '../../data/smhSiteData';
import {
  buildPackageWhatsAppMessage,
  buildPreviewUrl,
  buildSmhWhatsAppUrl,
  type SmhLang,
  type SmhPackageId,
} from '../../utils/smhSite';
import { SmhCard } from './SmhCard';

interface SmhPackagesSectionProps {
  lang: SmhLang;
  onSelectPackageForInquiry: (packageId: SmhPackageId) => void;
  onNavigatePreview: (url: string) => void;
  onOpenChallenge: () => void;
}

const PACKAGE_OUTCOMES: Record<
  SmhPackageId,
  { change: Record<SmhLang, string>; solves: Record<SmhLang, string> }
> = {
  launch: {
    change: {
      ar: 'بدل صور المنيو المبعثرة، بيصبح عندك رابط واحد رسمي وسريع يعرض شغلك.',
      en: 'Turns scattered menu posts into one fast official link for your brand.',
    },
    solves: {
      ar: 'تشتّت العملاء الجدد اللي عايزين يشوفوا المنيو أو الخدمات بسرعة.',
      en: 'Stops new visitors from hunting across old posts for basic info.',
    },
  },
  smart: {
    change: {
      ar: 'العميل يبني طلبه بنفسه ويبعتلك رسالة واتساب مرتّبة بالأصناف والإجمالي.',
      en: 'Customers build their own order and send one structured WhatsApp summary.',
    },
    solves: {
      ar: 'رسائل «بكام؟» المتكررة ولخبطة الطلبات وقت الإعلانات والذروة.',
      en: 'Cuts repetitive pricing questions and messy peak-hour order chats.',
    },
  },
  business: {
    change: {
      ar: 'تدفق رقمي مخصص حول طريقة عمل فريقك مع ملكية كاملة وتوسّع مرن.',
      en: 'A tailored digital workflow aligned with your team and future growth.',
    },
    solves: {
      ar: 'الاعتماد على الشغل اليدوي وتفرّق البيانات بين أكتر من شخص أو فرع.',
      en: 'Replaces manual re-typing and fragmented tracking across roles.',
    },
  },
};

const COMPARE_ROWS: Array<{
  key: string;
  label: Record<SmhLang, string>;
  values: Record<SmhPackageId, boolean | Record<SmhLang, string>>;
}> = [
  {
    key: 'menu',
    label: { ar: 'صفحة ومنيو موبايل بهويتك', en: 'Branded mobile page & menu' },
    values: { launch: true, smart: true, business: true },
  },
  {
    key: 'cart',
    label: { ar: 'سلة بالأحجام والإضافات والتوصيل', en: 'Cart, sizes, add-ons & delivery' },
    values: { launch: false, smart: true, business: true },
  },
  {
    key: 'wa',
    label: { ar: 'رسالة واتساب جاهزة ومرتّبة', en: 'Ready structured WhatsApp order' },
    values: { launch: false, smart: true, business: true },
  },
  {
    key: 'qr',
    label: { ar: 'تعديل الأسعار + كود QR للطاولات', en: 'Price editing + table QR code' },
    values: { launch: false, smart: true, business: true },
  },
  {
    key: 'custom',
    label: { ar: 'نظام صلاحيات وتشغيل (كاشير/مطبخ)', en: 'Custom roles, POS & kitchen flow' },
    values: { launch: false, smart: false, business: true },
  },
];

export function SmhPackagesSection({
  lang,
  onSelectPackageForInquiry,
  onNavigatePreview,
  onOpenChallenge,
}: SmhPackagesSectionProps) {
  const [activeTier, setActiveTier] = useState<SmhPackageId>('smart');
  const [expandedCard, setExpandedCard] = useState<SmhPackageId | null>(null);

  const t = SMH_COPY[lang].packagesSection;

  const handleInspectTier = (tierId: SmhPackageId) => {
    setActiveTier(tierId);
    document.getElementById('package-showcase')?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
  };

  return (
    <section
      id="packages"
      className="smh-deep-band scroll-mt-16 border-t border-[#D3D3D3]/12 py-14 sm:py-20"
      aria-labelledby="packages-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Editorial intro pairing clear copy with real restaurant mobile menu photography */}
        <div className="smh-rv grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold text-[#FCD978]">{t.kicker}</p>
            <h2
              id="packages-heading"
              className="mt-3 text-balance text-2xl font-extrabold leading-snug text-white sm:text-4xl"
            >
              {t.title}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#D3D3D3] sm:text-base">
              {t.subtitle}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#D3D3D3]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#DBA434]" aria-hidden="true" />
                {lang === 'ar' ? 'منيو موبايل يفتح بسرعة' : 'Fast mobile menu'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#DBA434]" aria-hidden="true" />
                {lang === 'ar' ? 'طلب منظّم على واتساب' : 'Structured WhatsApp order'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#DBA434]" aria-hidden="true" />
                {lang === 'ar' ? 'هوية وألوان مطعمك بالكامل' : 'Tailored to your brand'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="smh-card smh-media-zoom relative aspect-[4/5] overflow-hidden rounded-2xl border border-[#DBA434]/45 bg-[#081C40] shadow-[0_20px_44px_-18px_rgba(0,0,0,0.65)]">
              <span className="smh-edge" aria-hidden="true" />
              <img
                src="/assets/smh/pkg-phone-dark.jpg"
                alt={
                  lang === 'ar'
                    ? 'هاتف يعرض منيو مطعم داكن أنيق على طاولة مطعم'
                    : 'Smartphone displaying a dark restaurant menu on a table'
                }
                className="h-full w-full object-cover object-center"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#020D1E]/92 to-transparent p-3 pt-10">
                <p className="text-[11px] font-bold text-[#FCD978]">
                  {lang === 'ar' ? 'ستايل داكن فاخر' : 'Dark Editorial'}
                </p>
              </div>
            </div>

            <div className="smh-card smh-media-zoom relative mt-5 aspect-[4/5] overflow-hidden rounded-2xl border border-[#D3D3D3]/22 bg-[#081C40] shadow-[0_20px_44px_-18px_rgba(0,0,0,0.65)]">
              <span className="smh-edge" aria-hidden="true" />
              <img
                src="/assets/smh/pkg-phone-light.jpg"
                alt={
                  lang === 'ar'
                    ? 'هاتف يعرض منيو مطعم فاتح وواضح على طاولة مطعم'
                    : 'Smartphone displaying a clean light ivory restaurant menu'
                }
                className="h-full w-full object-cover object-center"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#020D1E]/92 to-transparent p-3 pt-10">
                <p className="text-[11px] font-bold text-[#D3D3D3]">
                  {lang === 'ar' ? 'ستايل فاتح مريح' : 'Clean Light'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Column Business-Outcome-First Package Cards */}
        <div className="smh-rv mt-9 grid gap-5 lg:grid-cols-3">
          {SMH_PACKAGES.map((pkg) => {
            const isSelected = activeTier === pkg.id;
            const isFeatured = Boolean(pkg.recommended);
            const isExpanded = expandedCard === pkg.id;
            const outcome = PACKAGE_OUTCOMES[pkg.id];

            return (
              <SmhCard
                key={pkg.id}
                className={`flex h-full flex-col justify-between rounded-2xl border p-6 ${
                  isFeatured
                    ? 'border-[#DBA434]/80 bg-[#081C40]/95 shadow-[0_24px_60px_-24px_rgba(219,164,52,0.45)]'
                    : isSelected
                    ? 'border-white/30 bg-[#081C40]/85'
                    : 'border-white/12 bg-[#041229]/95'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#D3D3D3] tabular-nums">
                      {pkg.index}. {pkg.name}
                    </span>
                    {isFeatured && (
                      <span className="rounded-md bg-[#DBA434]/20 px-2 py-0.5 text-[11px] font-bold text-[#FCD978]">
                        {t.popularLabel}
                      </span>
                    )}
                  </div>

                  {/* Business Outcome FIRST (before focusing on price) */}
                  <p className="mt-4 text-sm font-bold leading-relaxed text-white">
                    {outcome.change[lang]}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#D3D3D3]/80">
                    <span className="font-bold text-[#FCD978]">
                      {lang === 'ar' ? 'بتحل: ' : 'Solves: '}
                    </span>
                    {outcome.solves[lang]}
                  </p>

                  {/* Transparent Price */}
                  <div className="mt-5 border-t border-white/10 pt-4">
                    <p className="text-2xl font-extrabold text-white tabular-nums sm:text-[1.6rem]">
                      {pkg.price[lang]}
                    </p>
                    <p className="mt-1 text-xs text-[#D3D3D3]/70">{pkg.priceNote[lang]}</p>
                  </div>

                  {/* Expandable Scope Preview */}
                  <div className="mt-4 border-t border-white/10 pt-4">
                    <ul className="space-y-2 text-xs text-[#E6EBF0] sm:text-sm">
                      {(isExpanded ? pkg.included[lang] : pkg.included[lang].slice(0, 3)).map(
                        (line, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DBA434]"
                              aria-hidden="true"
                            />
                            <span className="leading-snug">{line}</span>
                          </li>
                        )
                      )}
                    </ul>

                    {isExpanded && (
                      <div className="mt-4 rounded-xl border border-white/10 bg-[#020D1E]/75 p-3 text-xs text-[#D3D3D3]">
                        <p className="font-bold text-[#FCD978]">
                          {lang === 'ar' ? 'الأنسب لـ:' : 'Best for:'}
                        </p>
                        <p className="mt-1 leading-relaxed">{pkg.bestFor[lang]}</p>
                        <p className="mt-2 font-bold text-[#D3D3D3]/90">
                          {lang === 'ar' ? 'حدود الباقة:' : 'Scope boundary:'}
                        </p>
                        <p className="mt-1 leading-relaxed text-[#D3D3D3]/75">
                          {pkg.upgradesNext[lang][0]}
                        </p>
                        <p className="mt-2 text-[11px] text-[#FCD978]/90">
                          {pkg.mediaShrinkPolicy[lang]}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Contextual Actions */}
                <div className="mt-6 space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectPackageForInquiry(pkg.id)}
                    className={`smh-btn-glow inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-bold transition-colors ${
                      isFeatured
                        ? 'smh-btn-primary text-[#020D1E]'
                        : 'border border-[#D3D3D3]/22 bg-white/6 text-white hover:border-[#DBA434]/65 hover:bg-[#081C40]'
                    }`}
                  >
                    <span>{lang === 'ar' ? 'اطلب عرض سعر للباقة' : 'Request Package Quote'}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setExpandedCard(isExpanded ? null : pkg.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-bold text-[#FCD978] hover:bg-white/6"
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{lang === 'ar' ? 'تفاصيل الباقة' : 'Scope details'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleInspectTier(pkg.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-bold text-[#D3D3D3] hover:bg-white/6 hover:text-white"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{lang === 'ar' ? 'مقارنة سريعة' : 'Quick compare'}</span>
                    </button>
                  </div>
                </div>
              </SmhCard>
            );
          })}
        </div>

        {/* Clean Compact Comparison Matrix (replaces bulky duplicate demo showcase) */}
        <SmhCard
          id="package-showcase"
          className="smh-rv mt-9 scroll-mt-20 overflow-hidden rounded-2xl border border-white/14 bg-[#041229]"
        >
          <div className="flex flex-col gap-2 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold text-[#FCD978]">
                {lang === 'ar' ? 'مقارنة سريعة بدون تعقيد' : 'Quick Side-by-Side Comparison'}
              </p>
              <p className="mt-0.5 text-xs text-[#D3D3D3]/80">
                {lang === 'ar'
                  ? 'شوف الفرق الجوهري بين الباقات الثلاث في نظرة واحدة.'
                  : 'Spot the exact difference across all three tiers at a glance.'}
              </p>
            </div>
            <a
              href="#specialty-gallery"
              className="inline-flex shrink-0 items-center gap-1.5 self-start text-xs font-bold text-[#FCD978] hover:underline sm:self-auto"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'ar' ? 'تصفح معرض التخصصات' : 'Browse specialty demos'}</span>
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-start text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-[#020D1E]/70 text-[#D3D3D3]">
                  <th className="px-5 py-3 text-start font-bold">
                    {lang === 'ar' ? 'الميزة الأساسية' : 'Core Capability'}
                  </th>
                  {SMH_PACKAGES.map((pkg) => {
                    const highlighted = pkg.id === activeTier || pkg.recommended;
                    return (
                      <th
                        key={pkg.id}
                        className={`px-4 py-3 text-center font-bold whitespace-nowrap ${
                          highlighted ? 'text-[#FCD978]' : 'text-white'
                        }`}
                      >
                        {pkg.name.replace('SMH ', '')}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.key} className="border-b border-white/8 last:border-b-0">
                    <td className="px-5 py-3 font-medium text-[#E6EBF0]">{row.label[lang]}</td>
                    {SMH_PACKAGES.map((pkg) => {
                      const val = row.values[pkg.id];
                      const activeCol = pkg.id === activeTier || pkg.recommended;
                      return (
                        <td
                          key={pkg.id}
                          className={`px-4 py-3 text-center ${activeCol ? 'bg-[#DBA434]/[0.05]' : ''}`}
                        >
                          {val === true ? (
                            <Check
                              className="mx-auto h-4 w-4 text-[#4ADE80]"
                              aria-label={lang === 'ar' ? 'مشمولة' : 'Included'}
                            />
                          ) : val === false ? (
                            <Minus
                              className="mx-auto h-4 w-4 text-[#D3D3D3]/35"
                              aria-label={lang === 'ar' ? 'غير مشمولة' : 'Not included'}
                            />
                          ) : (
                            <span className="text-xs font-semibold text-[#D3D3D3]">{val[lang]}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-white/10 bg-[#020D1E]/75 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={onOpenChallenge}
              className="smh-btn-glow smh-btn-primary inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-xs font-bold text-[#020D1E] sm:text-sm"
            >
              <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.openChallengeBtn}</span>
            </button>

            <a
              href={buildSmhWhatsAppUrl(buildPackageWhatsAppMessage(activeTier, lang))}
              target="_blank"
              rel="noopener noreferrer"
              className="smh-icon-trigger smh-ico-wa inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#074C40] bg-[#074C40]/25 px-4 text-xs font-bold text-white transition-colors hover:bg-[#074C40]"
            >
              <MessageCircle className="smh-ico h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
              <span>{t.askWhatsAppBtn}</span>
            </a>
          </div>
        </SmhCard>

        <p className="mt-5 text-xs leading-relaxed text-[#D3D3D3]/75 sm:text-sm">
          <span className="font-bold text-[#FCD978]">{t.addonLabel}</span> {t.addonText}
        </p>
      </div>
    </section>
  );
}

