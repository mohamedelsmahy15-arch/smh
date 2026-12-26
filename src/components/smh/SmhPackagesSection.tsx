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
import { SMH_COPY, SMH_PACKAGES, type PackagePreviewModel } from '../../data/smhSiteData';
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

export function SmhPackagesSection({
  lang,
  onSelectPackageForInquiry,
  onNavigatePreview,
}: SmhPackagesSectionProps) {
  const [activeTier, setActiveTier] = useState<SmhPackageId>('smart');
  const [expandedCard, setExpandedCard] = useState<SmhPackageId | null>(null);
  const [activeModelByTier, setActiveModelByTier] = useState<Record<SmhPackageId, string>>({
    launch: SMH_PACKAGES[0].previewModels[0].id,
    smart: SMH_PACKAGES[1].previewModels[0].id,
    business: SMH_PACKAGES[2].previewModels[0].id,
  });

  const t = SMH_COPY[lang].packagesSection;
  const selectedPkg = SMH_PACKAGES.find((p) => p.id === activeTier) || SMH_PACKAGES[1];
  const activeModelId = activeModelByTier[selectedPkg.id];
  const activeModel: PackagePreviewModel =
    selectedPkg.previewModels.find((m) => m.id === activeModelId) || selectedPkg.previewModels[0];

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
      className="smh-deep-band scroll-mt-16 border-t border-[#D3D3D3]/12 py-16 sm:py-24"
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
        <div className="smh-rv mt-10 grid gap-5 lg:grid-cols-3">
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

                {/* Contextual Shortcuts (accessible on hover, focus, and mobile tap) */}
                <div className="mt-6 space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleInspectTier(pkg.id)}
                    className={`smh-btn-glow smh-icon-trigger smh-ico-eye inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-bold transition-colors ${
                      isFeatured
                        ? 'smh-btn-primary text-[#020D1E]'
                        : 'border border-[#D3D3D3]/22 bg-white/6 text-white hover:border-[#DBA434]/65 hover:bg-[#081C40]'
                    }`}
                  >
                    <Eye className="smh-ico h-4 w-4" aria-hidden="true" />
                    <span>{lang === 'ar' ? 'قارن المميزات والنموذج' : 'Compare & Preview'}</span>
                  </button>

                  <div className="smh-shortcut-bar smh-reveal-on-hover flex flex-wrap items-center justify-between gap-2 text-[11px]">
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
                      onClick={() => onSelectPackageForInquiry(pkg.id)}
                      className="cursor-pointer rounded-md px-2 py-1 font-bold text-[#D3D3D3] hover:bg-white/6 hover:text-white"
                    >
                      {lang === 'ar' ? 'اطلب عرض سعر' : 'Request quote'}
                    </button>
                  </div>
                </div>
              </SmhCard>
            );
          })}
        </div>

        {/* Interactive Tier Model Showcase */}
        <SmhCard
          id="package-showcase"
          className="smh-rv mt-12 scroll-mt-20 rounded-2xl border border-white/15 bg-[#041229] p-5 sm:p-8"
        >
          <div className="flex flex-col gap-4 border-b border-white/10 pb-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold text-[#DBA434]">
                {t.showcaseTitle} · {selectedPkg.name}
              </p>
              <h3 className="mt-1.5 text-xl font-bold text-white sm:text-2xl tabular-nums">
                {selectedPkg.price[lang]}
              </h3>
            </div>

            <div
              role="tablist"
              aria-label={lang === 'ar' ? 'اختيار الباقة لمعاينة نموذجها' : 'Select package to inspect its demo'}
              className="flex flex-wrap gap-1.5 rounded-lg bg-[#020D1E] p-1"
            >
              {SMH_PACKAGES.map((pkg) => {
                const selected = pkg.id === activeTier;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTier(pkg.id)}
                    className={`min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-md px-3.5 text-xs font-semibold transition-colors ${
                      selected
                        ? 'bg-[#DBA434] text-[#020D1E]'
                        : 'text-[#D3D3D3] hover:text-white'
                    }`}
                  >
                    {pkg.index}. {pkg.name.replace('SMH ', '')}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-7 grid items-stretch gap-7 lg:grid-cols-12">
            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/12 bg-[#020D1E] lg:min-h-[340px] lg:flex-1">
                <img
                  src={activeModel.image}
                  alt={activeModel.title[lang]}
                  className={`h-full w-full object-cover transition-opacity duration-200 ${
                    activeModel.isRealWork ? 'object-top' : 'object-center'
                  }`}
                  referrerPolicy="no-referrer"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#020D1E]/95 via-[#020D1E]/55 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4 sm:p-5">
                  <p className="text-xs font-semibold text-[#FCD978]">{activeModel.badge[lang]}</p>
                  <p className="text-base font-bold text-white sm:text-lg">
                    {activeModel.title[lang]}
                  </p>
                  <p className="text-xs leading-relaxed text-[#D3D3D3]/90 sm:text-sm">
                    {activeModel.subtitle[lang]}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label={lang === 'ar' ? 'اختر نموذجاً داخل الباقة' : 'Choose model inside tier'}
                >
                  {selectedPkg.previewModels.map((model) => {
                    const isCurrent = model.id === activeModel.id;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        onClick={() =>
                          setActiveModelByTier((prev) => ({
                            ...prev,
                            [selectedPkg.id]: model.id,
                          }))
                        }
                        className={`min-h-[38px] cursor-pointer whitespace-nowrap rounded-md border px-3 text-xs font-semibold transition-colors ${
                          isCurrent
                            ? 'border-[#DBA434] bg-[#081C40] text-[#FCD978]'
                            : 'border-white/15 bg-transparent text-[#D3D3D3] hover:border-white/30 hover:text-white'
                        }`}
                      >
                        {model.title[lang].split('—')[0].trim()}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#D3D3D3]/65">
                  {activeModel.isRealWork
                    ? lang === 'ar'
                      ? 'لقطة من مشروع عميل فعلي'
                      : 'Screenshot from a live client project'
                    : lang === 'ar'
                    ? 'بيانات وأسعار تجريبية للعرض فقط'
                    : 'Illustrative demo names & prices'}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between lg:col-span-5">
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-semibold text-[#D3D3D3]/70">
                    {lang === 'ar' ? 'الأنسب لـ' : 'Best suited for'}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-white">
                    {selectedPkg.bestFor[lang]}
                  </p>
                </div>

                <div className="border-t border-white/10 pt-4">
                  <p className="text-xs font-semibold text-[#FCD978]">{t.includedTitle}</p>
                  <ul className="mt-3 space-y-2 text-sm text-[#D3D3D3]/90">
                    {selectedPkg.included[lang].map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#DBA434]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-white/10 pt-4">
                  <p className="text-xs font-semibold text-[#D3D3D3]/70">{t.boundaryTitle}</p>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#D3D3D3]/75">
                    {selectedPkg.upgradesNext[lang].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Minus
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D3D3D3]/50"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs text-[#FCD978]/90">
                    {selectedPkg.mediaShrinkPolicy[lang]}
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-2.5">
                {!activeModel.isRealWork ? (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigatePreview(
                        buildPreviewUrl({
                          sample: activeModel.sample,
                          tier: selectedPkg.id,
                          challenge: false,
                        })
                      )
                    }
                    className="smh-btn-glow smh-btn-primary inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-bold text-[#020D1E]"
                  >
                    <span>{t.openLiveBtn}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <a
                    href="#work"
                    className="smh-btn-glow smh-btn-primary inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-bold text-[#020D1E]"
                  >
                    <span>
                      {lang === 'ar' ? 'شاهد تفاصيل العمل الحقيقي' : 'View Real Project Details'}
                    </span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}

                {selectedPkg.id === 'smart' && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigatePreview(
                        buildPreviewUrl({
                          sample: activeModel.sample,
                          tier: 'smart',
                          challenge: true,
                        })
                      )
                    }
                    className="smh-btn-glow inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#DBA434]/50 bg-[#081C40] px-5 text-sm font-semibold text-[#FCD978] transition-colors hover:bg-[#0B2350]"
                  >
                    <Trophy className="h-4 w-4" aria-hidden="true" />
                    <span>{t.openChallengeBtn}</span>
                  </button>
                )}

                <a
                  href={buildSmhWhatsAppUrl(buildPackageWhatsAppMessage(selectedPkg.id, lang))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="smh-icon-trigger smh-ico-wa inline-flex min-h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 px-4 text-xs font-semibold text-[#D3D3D3] transition-colors hover:border-[#074C40] hover:bg-[#074C40]/30 hover:text-white"
                >
                  <MessageCircle className="smh-ico h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                  <span>{t.askWhatsAppBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </SmhCard>

        <p className="mt-6 border-t border-white/10 pt-5 text-xs leading-relaxed text-[#D3D3D3]/80 sm:text-sm">
          <span className="font-bold text-[#FCD978]">{t.addonLabel}</span> {t.addonText}
        </p>
      </div>
    </section>
  );
}
