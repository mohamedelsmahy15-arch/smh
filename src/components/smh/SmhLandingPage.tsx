import { useEffect, useState } from 'react';
import {
  ArrowUpLeft,
  ArrowUpRight,
  Check,
  Eye,
  Film,
  MessageCircle,
  X,
} from 'lucide-react';
import {
  SMH_COPY,
  SMH_PROCESS_STEPS,
  SMH_REAL_WORK,
  SMH_SITE_CONTACT,
  SMH_STYLE_REFERENCES,
  SMH_TERMS,
} from '../../data/smhSiteData';
import {
  buildPreviewUrl,
  buildSmhWhatsAppUrl,
  type SmhLang,
  type SmhPackageId,
} from '../../utils/smhSite';
import {
  SPECIALTY_GALLERY_ITEMS,
  savePreviewLogoData,
} from '../../utils/smhComboBuilder';
import {
  savePreviewLogoPalette,
  type LogoPalette,
} from '../../utils/smhLogoTheme';
import {
  DEFAULT_HERO_SPECIALTY,
  getDemoCategoryMeta,
  getVenueModeLabel,
  type HeroDemoCategoryKey,
  type VenueMode,
} from '../../data/smhDemoMenuData';
import { SmhHeader } from './SmhHeader';
import { SmhHeroSection } from './SmhHeroSection';
import { SmhStoryChapters } from './SmhStoryChapters';
import { SmhDiscoverySection } from './SmhDiscoverySection';
import { SmhPackagesSection } from './SmhPackagesSection';
import { SmhContactSection } from './SmhContactSection';
import { SmhFxLayer } from './SmhFxLayer';
import { SmhCard } from './SmhCard';
import { SmhProblemFlow } from './SmhProblemFlow';
import { SmhOperationsSection } from './SmhOperationsSection';

interface SmhLandingPageProps {
  onNavigatePreview: (url: string) => void;
}

interface PortfolioModalItem {
  id: string;
  title: string;
  kind: string;
  location?: string;
  image: string;
  alt: string;
  summary: string;
  caveat?: string;
  isConcept: boolean;
  waMessage: string;
}

export function SmhLandingPage({ onNavigatePreview }: SmhLandingPageProps) {
  const [lang, setLang] = useState<SmhLang>('ar');
  const [preselectedPackage, setPreselectedPackage] = useState<SmhPackageId | 'unsure'>('smart');
  const [selectedWork, setSelectedWork] = useState<PortfolioModalItem | null>(null);

  // Unified client preview identity shared across Hero iPhone, Tablet flow, Challenge CTA, Gallery, and Contact Form
  const [venueMode, setVenueMode] = useState<VenueMode>('restaurant');
  const [selectedCategories, setSelectedCategories] = useState<HeroDemoCategoryKey[]>([
    DEFAULT_HERO_SPECIALTY,
  ]);
  const [brandName, setBrandName] = useState('');
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoPalette, setLogoPalette] = useState<LogoPalette | null>(null);

  const primaryMeta = getDemoCategoryMeta(selectedCategories[0] || DEFAULT_HERO_SPECIALTY);
  const prefillBusinessType = `${getVenueModeLabel(venueMode, lang)} — ${selectedCategories
    .map((k) => getDemoCategoryMeta(k).label[lang])
    .join(' · ')}`;

  const t = SMH_COPY[lang];
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const ArrowIcon = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.documentElement.setAttribute('data-mode', 'dark');
    document.title =
      lang === 'ar'
        ? 'SMH Digital Solutions | حلول رقمية وطلب واتساب منظّم للمطاعم والكافيهات'
        : 'SMH Digital Solutions | Organized WhatsApp Ordering for Restaurants & Cafes';
  }, [lang, dir]);

  useEffect(() => {
    if (!selectedWork) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedWork(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedWork]);

  const handleOpenChallenge = () => {
    const cleanBrand = brandName.trim();
    if (logoDataUrl) {
      savePreviewLogoData(logoDataUrl, cleanBrand || null);
      savePreviewLogoPalette(logoPalette, cleanBrand || null);
    }
    onNavigatePreview(
      buildPreviewUrl({
        sample: primaryMeta.previewSample,
        specialties: selectedCategories,
        venue: venueMode,
        brand: cleanBrand || undefined,
        tier: 'smart',
        challenge: true,
      })
    );
  };

  const handleOpenPublicGallery = () => {
    document.getElementById('specialty-gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectPackageForInquiry = (pkgId: SmhPackageId) => {
    setPreselectedPackage(pkgId);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openRealProject = (project: (typeof SMH_REAL_WORK)[number]) => {
    setSelectedWork({
      id: project.id,
      title: project.title[lang],
      kind: project.kind[lang],
      location: project.location[lang],
      image: project.image,
      alt: project.alt[lang],
      summary: project.summary[lang],
      caveat: 'caveat' in project && project.caveat ? project.caveat[lang] : undefined,
      isConcept: false,
      waMessage:
        lang === 'ar'
          ? `أهلاً SMH، شفت مشروع «${project.title.ar}» في معرض الأعمال وحابب أسأل عن حل مشابه لنشاطي.`
          : `Hello SMH, I viewed "${project.title.en}" in your portfolio and want to ask about a similar project.`,
    });
  };

  const openConceptRef = (ref: (typeof SMH_STYLE_REFERENCES)[number]) => {
    setSelectedWork({
      id: ref.id,
      title: ref.title[lang],
      kind: ref.tag[lang],
      image: ref.image,
      alt: ref.title[lang],
      summary:
        lang === 'ar'
          ? 'تصوّر بصري قابل للتخصيص بالكامل بألوانك وصورك ومنيوك الحقيقي. هذا النموذج للعرض الفني فقط ولا يمثل عميلاً فعلياً أو مبيعات موثّقة.'
          : 'Customizable visual design direction tailored to your real brand colors, photos, and menu. Shown for concept exploration only — not a live client case study.',
      isConcept: true,
      waMessage:
        lang === 'ar'
          ? `أهلاً SMH، عجبني ستايل «${ref.title.ar}» وحابب أعرف إزاي نخصّصه لنشاطي.`
          : `Hello SMH, I liked the "${ref.title.en}" visual style and want to tailor it for my brand.`,
    });
  };

  return (
    <div
      dir={dir}
      className={`relative min-h-screen bg-[#020D1E] text-white ${
        lang === 'ar' ? 'smh-font-ar' : 'smh-font-en'
      }`}
    >
      <SmhFxLayer />

      <div className="relative z-10">
        <SmhHeader
          lang={lang}
          onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
          onOpenChallenge={handleOpenChallenge}
        />

        <main>
          {/* 01. THE LIVE RESTAURANT EXPERIENCE */}
          <SmhHeroSection
            lang={lang}
            venueMode={venueMode}
            selectedCategories={selectedCategories}
            brandName={brandName}
            logoDataUrl={logoDataUrl}
            logoPalette={logoPalette}
            onVenueModeChange={setVenueMode}
            onSelectedCategoriesChange={setSelectedCategories}
            onBrandNameChange={setBrandName}
            onLogoDataUrlChange={setLogoDataUrl}
            onLogoPaletteChange={setLogoPalette}
            onNavigatePreview={onNavigatePreview}
          />

          {/* 02. CUSTOMER PROBLEM · 03. OWNER PROBLEM · 04. 3-STEP SOLUTION */}
          <SmhStoryChapters lang={lang} />

          {/* 05. FIVE-STAGE CUSTOMER JOURNEY & BEFORE/AFTER COMPARISON */}
          <SmhProblemFlow
            lang={lang}
            brandName={brandName}
            logoUrl={logoDataUrl}
            logoPalette={logoPalette}
            selectedCategories={selectedCategories}
            venueMode={venueMode}
            onOpenChallenge={handleOpenChallenge}
            onOpenGallery={handleOpenPublicGallery}
          />

          {/* 06. FROM ORDER TO RESTAURANT OPERATIONS — Manager / Cashier / KDS */}
          <SmhOperationsSection lang={lang} />

          {/* 07. REAL WORK AND TRUST (Separated Completed Work vs Concepts + Manual Video) */}
          <section
            id="work"
            className="smh-navy-band scroll-mt-16 border-t border-[#D3D3D3]/12 py-16 sm:py-24"
            aria-labelledby="work-heading"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <div className="smh-rv max-w-3xl">
                <p className="text-xs font-bold text-[#FCD978]">{t.workSection.kicker}</p>
                <h2
                  id="work-heading"
                  className="mt-3 text-balance text-2xl font-extrabold leading-snug text-white sm:text-4xl"
                >
                  {t.workSection.title}
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#D3D3D3] sm:text-base">
                  {t.workSection.subtitle}
                </p>
              </div>

              {/* A. Completed Work */}
              <div className="smh-rv mt-10 grid gap-6 lg:grid-cols-2">
                {SMH_REAL_WORK.map((project) => (
                  <SmhCard
                    key={project.id}
                    as="article"
                    className="smh-icon-trigger smh-ico-eye flex h-full flex-col rounded-2xl border border-[#D3D3D3]/14 bg-[#041229]"
                  >
                    <button
                      type="button"
                      onClick={() => openRealProject(project)}
                      className="flex h-full w-full cursor-pointer flex-col text-start focus-visible:outline-[#DBA434]"
                    >
                      <div className="smh-media-zoom relative aspect-[16/10] w-full overflow-hidden border-b border-[#D3D3D3]/12 bg-[#081C40]">
                        <img
                          src={project.image}
                          alt={project.alt[lang]}
                          className="h-full w-full object-cover object-top"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#020D1E]/90 to-transparent" />
                        <span className="absolute bottom-3 start-3 rounded-md border border-[#DBA434]/45 bg-[#020D1E]/85 px-2.5 py-1 text-[11px] font-bold text-[#FCD978]">
                          {project.kind[lang]}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#D3D3D3]/80">
                            <span>{project.location[lang]}</span>
                          </div>
                          <h3 className="mt-2 text-xl font-extrabold text-white">
                            {project.title[lang]}
                          </h3>
                          <p className="mt-2.5 text-sm leading-relaxed text-[#D3D3D3]">
                            {project.summary[lang]}
                          </p>
                        </div>
                        <div className="smh-shortcut-bar smh-reveal-on-hover mt-4 flex flex-col gap-3 border-t border-[#D3D3D3]/12 pt-3.5">
                          {'caveat' in project && project.caveat && (
                            <p className="text-xs leading-relaxed text-[#D3D3D3]/70">
                              {project.caveat[lang]}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#FCD978]">
                            <span className="inline-flex items-center gap-1.5">
                              <Eye className="smh-ico h-3.5 w-3.5" aria-hidden="true" />
                              <span>{lang === 'ar' ? 'شاهد المشروع' : 'View project'}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#D3D3D3]">
                              <span>{lang === 'ar' ? 'تفاصيل التنفيذ' : 'Implementation details'}</span>
                              <ArrowIcon className="h-3.5 w-3.5 text-[#DBA434]" aria-hidden="true" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  </SmhCard>
                ))}
              </div>

              {/* B. Experimental Concepts + Existing Ad Video (Manual Click-to-Play, NO autoplay) */}
              <div className="smh-rv mt-12 grid gap-6 border-t border-[#D3D3D3]/12 pt-10 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <div className="flex flex-col gap-1">
                    <p className="text-[11px] font-bold text-[#FCD978]">
                      {lang === 'ar' ? 'ب · تصوّرات وتجارب قابلة للتخصيص' : 'B · Customizable Concepts'}
                    </p>
                    <h3 className="text-xl font-extrabold text-white">{t.workSection.extraTitle}</h3>
                    <p className="text-xs text-[#D3D3D3]/75">{t.workSection.extraNote}</p>
                  </div>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {SMH_STYLE_REFERENCES.map((ref) => (
                      <SmhCard
                        key={ref.id}
                        className="smh-icon-trigger smh-ico-eye rounded-xl border border-[#D3D3D3]/14 bg-[#041229]"
                      >
                        <button
                          type="button"
                          onClick={() => openConceptRef(ref)}
                          className="flex h-full w-full cursor-pointer flex-col text-start focus-visible:outline-[#DBA434]"
                        >
                          <div className="smh-media-zoom aspect-[16/10] w-full overflow-hidden">
                            <img
                              src={ref.image}
                              alt={ref.title[lang]}
                              className="h-full w-full object-cover"
                              loading="lazy"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div className="flex flex-1 flex-col justify-center p-4">
                            <p className="text-xs font-semibold text-[#FCD978]">{ref.tag[lang]}</p>
                            <p className="mt-1 text-sm font-bold text-white">{ref.title[lang]}</p>
                            <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#D3D3D3]">
                              <Eye className="smh-ico h-3 w-3 text-[#DBA434]" aria-hidden="true" />
                              <span>{lang === 'ar' ? 'افتح المعاينة' : 'Open preview'}</span>
                            </span>
                          </div>
                        </button>
                      </SmhCard>
                    ))}
                  </div>
                </div>

                {/* Manual-Play Existing Advertising Video Card */}
                <SmhCard className="flex flex-col justify-between rounded-2xl border border-[#DBA434]/35 bg-[#041229] p-5 lg:col-span-5">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FCD978]">
                      <Film className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {lang === 'ar'
                          ? 'فيديو إعلاني تجريبي (تشغيل يدوي)'
                          : 'Ad Reel Preview (Manual Play)'}
                      </span>
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#D3D3D3]/80">
                      {lang === 'ar'
                        ? 'مثال لفيديو 4:5 لإعلانات إنستغرام وفيسبوك — اضغط تشغيل لمشاهدته بدون تشغيل تلقائي.'
                        : 'Sample 4:5 vertical ad reel for Instagram & Facebook — press play manually.'}
                    </p>
                  </div>
                  <div className="mx-auto mt-4 w-full max-w-[260px] overflow-hidden rounded-xl border border-[#D3D3D3]/16 bg-[#020D1E]">
                    <video
                      src="/assets/aistudio/SMH_Ad_4x5_9d381459.mp4"
                      controls
                      preload="metadata"
                      playsInline
                      className="aspect-[4/5] w-full object-cover"
                      aria-label={
                        lang === 'ar'
                          ? 'فيديو إعلاني توضيحي من SMH Digital Solutions'
                          : 'SMH Digital Solutions sample advertising reel'
                      }
                    />
                  </div>
                </SmhCard>
              </div>

              {/* C. Standalone Ready Landing Pages for ALL 8 Alexandria Specialties */}
              <div
                id="specialty-gallery"
                className="smh-rv mt-12 scroll-mt-20 border-t border-[#D3D3D3]/12 pt-10"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div className="max-w-2xl">
                    <p className="text-[11px] font-bold text-[#FCD978]">
                      {lang === 'ar'
                        ? 'ج · معرض صفحات الهبوط الجاهزة لكل تخصص (بيانات تجريبية)'
                        : 'C · Ready Landing Pages by Specialty (Interactive Demos)'}
                    </p>
                    <h3 className="mt-1.5 text-xl font-extrabold text-white sm:text-2xl">
                      {lang === 'ar'
                        ? 'اختار تخصص مطعمك وافتح صفحته الكاملة فوراً'
                        : 'Pick your specialty and launch its full landing page'}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#D3D3D3]/80 sm:text-sm">
                      {lang === 'ar'
                        ? 'كل تخصص له تصميمه وصوره ومنيوه الكامل — ولو مكانك بيجمع أكتر من قسم (مثلاً مشويات + برجر + كريب)، تقدر تدمجهم من الأداة فوق باسم مطعمك ولوجوك.'
                        : 'Every specialty ships with tailored visuals and menu — and you can combine up to 3 sections with your own name and logo in the Hero builder above.'}
                    </p>
                  </div>
                  <a
                    href="#hero"
                    className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[#DBA434]/55 bg-[#041229] px-4 py-2 text-xs font-extrabold text-[#FCD978] transition-colors hover:bg-[#DBA434] hover:text-[#020D1E] sm:self-auto"
                  >
                    <span>
                      {lang === 'ar' ? 'ادمج لحد 3 تخصصات باسمك' : 'Combine up to 3 sections'}
                    </span>
                    <ArrowIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div
                  className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
                  data-testid="specialty-gallery-grid"
                >
                  {SPECIALTY_GALLERY_ITEMS.map((spec) => (
                    <SmhCard
                      key={spec.key}
                      className="smh-icon-trigger smh-ico-eye flex flex-col overflow-hidden rounded-2xl border border-[#D3D3D3]/14 bg-[#041229]"
                    >
                      <button
                        type="button"
                        data-testid={`gallery-spec-${spec.key}`}
                        onClick={() => {
                          const cleanBrand = brandName.trim();
                          if (logoDataUrl) {
                            savePreviewLogoData(logoDataUrl, cleanBrand || null);
                            savePreviewLogoPalette(logoPalette, cleanBrand || null);
                          }
                          onNavigatePreview(
                            buildPreviewUrl({
                              sample: spec.previewSample,
                              specialties: [spec.key],
                              venue: spec.group === 'cafe' ? 'cafe' : 'restaurant',
                              brand: cleanBrand || undefined,
                              tier: 'smart',
                              challenge: true,
                            })
                          );
                        }}
                        className="flex h-full w-full cursor-pointer flex-col text-start focus-visible:outline-[#DBA434]"
                      >
                        <div className="smh-media-zoom relative aspect-[16/10] w-full overflow-hidden bg-[#081C40]">
                          <img
                            src={spec.heroImage}
                            alt={spec.label[lang]}
                            className="h-full w-full object-cover object-center"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020D1E]/90 via-transparent to-transparent" />
                          <span className="absolute bottom-2.5 start-2.5 rounded-md bg-[#020D1E]/85 px-2 py-0.5 text-[10px] font-bold text-[#FCD978]">
                            {lang === 'ar' ? 'نموذج تجريبي' : 'Demo Page'}
                          </span>
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-4">
                          <div>
                            <h4 className="text-sm font-extrabold text-white">
                              {spec.label[lang]}
                            </h4>
                            <p className="mt-1 text-[11.5px] leading-relaxed text-[#D3D3D3]/80">
                              {spec.tagline[lang]}
                            </p>
                          </div>
                          <div className="mt-3 flex items-center justify-between border-t border-[#D3D3D3]/10 pt-2.5 text-[11px] font-bold text-[#FCD978]">
                            <span className="inline-flex items-center gap-1">
                              <Eye className="smh-ico h-3.5 w-3.5" aria-hidden="true" />
                              <span>{lang === 'ar' ? 'افتح الصفحة الكاملة' : 'Open full page'}</span>
                            </span>
                            <span className="text-[10px] font-semibold text-[#D3D3D3]/70">
                              {spec.itemCount} {lang === 'ar' ? 'أصناف' : 'items'}
                            </span>
                          </div>
                        </div>
                      </button>
                    </SmhCard>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 08. PACKAGES & CHOOSING THE RIGHT SOLUTION + GUIDED DISCOVERY */}
          <SmhPackagesSection
            lang={lang}
            onSelectPackageForInquiry={handleSelectPackageForInquiry}
            onNavigatePreview={onNavigatePreview}
            onOpenChallenge={handleOpenChallenge}
          />

          <SmhDiscoverySection
            lang={lang}
            brandName={brandName}
            logoDataUrl={logoDataUrl}
            logoPalette={logoPalette}
            venueMode={venueMode}
            selectedCategories={selectedCategories}
            onNavigatePreview={onNavigatePreview}
            onSelectPackage={handleSelectPackageForInquiry}
          />

          {/* 09. HOW WE WORK & VERIFIED TERMS (Unified Deep Blue) */}
          <section
            id="process"
            className="smh-deep-band relative z-10 scroll-mt-16 border-t border-[#D3D3D3]/12 py-16 sm:py-24"
            aria-labelledby="process-heading"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <div className="smh-rv max-w-2xl">
                <p className="text-xs font-bold text-[#FCD978]">{t.processSection.kicker}</p>
                <h2
                  id="process-heading"
                  className="mt-2.5 text-balance text-2xl font-extrabold leading-snug text-white sm:text-4xl"
                >
                  {t.processSection.title}
                </h2>
              </div>

              <div className="smh-steps mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {SMH_PROCESS_STEPS.map((step) => (
                  <SmhCard
                    key={step.num}
                    className="rounded-2xl border border-[#D3D3D3]/14 bg-[#020D1E] p-5 lg:mt-6"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DBA434]/50 bg-[#081C40] text-xs font-extrabold text-[#FCD978] tabular-nums">
                        {step.num}
                      </span>
                      <span
                        className="h-0.5 flex-1 rounded-full bg-gradient-to-l from-[#DBA434]/70 to-transparent"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-4 text-base font-extrabold text-white">
                      {step.title[lang]}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#D3D3D3]">
                      {step.desc[lang]}
                    </p>
                  </SmhCard>
                ))}
              </div>

              <div className="smh-rv mt-9 flex flex-wrap gap-x-8 gap-y-3 border-t border-[#D3D3D3]/14 pt-6 text-xs font-semibold text-[#E6EBF0] sm:text-sm">
                {SMH_TERMS[lang].map((term, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#074C40] text-[#FCD978]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>{term}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 8. FOUNDER STORY — Subtle Stanley Bridge backdrop + official gold conic ring */}
          <section
            id="about"
            className="relative scroll-mt-16 overflow-hidden border-t border-[#D3D3D3]/12 bg-[#020D1E] py-16 sm:py-22"
            aria-labelledby="about-heading"
          >
            <img
              src="/assets/smh/stanley-bridge.jpg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-[0.18]"
              loading="lazy"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(120deg, rgba(2, 13, 30, 0.94) 0%, rgba(8, 28, 64, 0.86) 60%, rgba(2, 13, 30, 0.92) 100%)',
              }}
            />

            <div className="smh-rv relative mx-auto grid max-w-5xl items-center gap-8 px-4 sm:px-6 md:grid-cols-12 lg:px-8">
              <div className="md:col-span-4">
                <div className="smh-ring mx-auto w-56 sm:w-full sm:max-w-[260px]">
                  <div className="smh-media-zoom aspect-square w-full overflow-hidden rounded-[0.82rem] bg-[#020D1E]">
                    <img
                      src="/assets/smh/founder.webp"
                      alt={t.aboutSection.title}
                      className="h-full w-full object-cover object-top"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              </div>

              <div className="md:col-span-8">
                <p className="text-xs font-bold text-[#FCD978]">{t.aboutSection.kicker}</p>
                <h2
                  id="about-heading"
                  className="mt-2 text-balance text-2xl font-extrabold leading-snug text-white sm:text-3xl"
                >
                  {lang === 'ar' ? (
                    <>
                      محمد السمّاحي — مؤسس{' '}
                      <span className="whitespace-nowrap">SMH Digital Solutions</span>
                    </>
                  ) : (
                    <>
                      Mohamed El-Samahy — Founder of{' '}
                      <span className="whitespace-nowrap">SMH Digital Solutions</span>
                    </>
                  )}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#E6EBF0]/92 sm:text-base">
                  {t.aboutSection.body1}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#D3D3D3] sm:text-base">
                  {t.aboutSection.body2}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <span className="text-xs font-semibold text-[#D3D3D3]">
                    {t.aboutSection.location}
                  </span>
                  <a
                    href={buildSmhWhatsAppUrl(
                      lang === 'ar'
                        ? 'أهلاً أستاذ محمد، حابب أتكلم معاك بخصوص SMH ونشاطي.'
                        : 'Hello Mohamed, I would like to discuss SMH for my business.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="smh-btn-glow smh-icon-trigger smh-ico-wa inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl bg-[#074C40] px-5 text-xs font-bold text-white transition-colors hover:bg-[#0A6253]"
                  >
                    <MessageCircle className="smh-ico h-4 w-4 text-[#FCD978]" aria-hidden="true" />
                    <span>{t.aboutSection.cta}</span>
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* 9. CONTACT */}
          <SmhContactSection
            lang={lang}
            preselectedPackage={preselectedPackage}
            prefillBusinessName={brandName.trim()}
            prefillBusinessType={prefillBusinessType}
          />
        </main>

        {/* 10. QUIET FOOTER */}
        <footer className="border-t border-[#D3D3D3]/12 bg-[#020D1E] py-10">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
            <div className="flex flex-col gap-2">
              <img
                src="/assets/smh/logo.png"
                alt={t.brandAlt}
                className="h-8 w-auto self-start object-contain"
                referrerPolicy="no-referrer"
              />
              <p className="text-xs font-semibold text-[#FCD978]">
                {lang === 'ar' ? 'SMH — من الفكرة إلى الأثر' : 'SMH — Real Progress.'}
              </p>
              <p className="text-xs text-[#D3D3D3]/70">{t.footer.rights}</p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#D3D3D3]/80">
              <a href="#packages" className="hover:text-[#FCD978]">
                {t.nav.packages}
              </a>
              <a href="#work" className="hover:text-[#FCD978]">
                {t.nav.work}
              </a>
              <a href="#process" className="hover:text-[#FCD978]">
                {t.nav.process}
              </a>
              <a href="#contact" className="hover:text-[#FCD978]">
                {t.nav.contact}
              </a>
              <span dir="ltr" className="select-all font-semibold text-[#FCD978] tabular-nums">
                {SMH_SITE_CONTACT.phoneDisplay}
              </span>
            </div>
          </div>
          <div className="mx-auto mt-6 max-w-6xl border-t border-[#D3D3D3]/12 px-4 pt-4 sm:px-6 lg:px-8">
            <p className="text-[11px] leading-relaxed text-[#D3D3D3]/60">{t.footer.note}</p>
          </div>
        </footer>
      </div>

      {/* Accessible Portfolio Case-Study Modal (Escape / backdrop closable) */}
      {selectedWork && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#020D1E]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-modal-title"
          onClick={() => setSelectedWork(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#DBA434]/50 bg-[#081C40] text-white shadow-[0_32px_90px_-18px_rgba(0,0,0,0.9)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#D3D3D3]/14 bg-[#020D1E] px-5 py-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#D3D3D3]/85">
                <span className="font-bold text-[#FCD978]">{selectedWork.kind}</span>
                {selectedWork.location && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{selectedWork.location}</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedWork(null)}
                aria-label={lang === 'ar' ? 'إغلاق التفاصيل' : 'Close details'}
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D3D3D3]/25 bg-[#081C40] text-white transition-colors hover:border-[#FCD978] hover:text-[#FCD978]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#D3D3D3]/14 bg-[#020D1E]">
              <img
                src={selectedWork.image}
                alt={selectedWork.alt}
                className={`h-full w-full object-cover ${
                  selectedWork.isConcept ? 'object-center' : 'object-top'
                }`}
              />
            </div>

            <div className="p-6">
              <h3 id="portfolio-modal-title" className="text-2xl font-extrabold text-white">
                {selectedWork.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#D3D3D3]">{selectedWork.summary}</p>

              {selectedWork.caveat && (
                <p className="mt-4 rounded-xl border border-[#DBA434]/30 bg-[#020D1E]/75 px-4 py-3 text-xs leading-relaxed text-[#D3D3D3]/85">
                  {selectedWork.caveat}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={buildSmhWhatsAppUrl(selectedWork.waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="smh-btn-glow smh-icon-trigger smh-ico-wa inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#074C40] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0A6253]"
                >
                  <MessageCircle className="smh-ico h-4 w-4 text-[#FCD978]" aria-hidden="true" />
                  <span>
                    {lang === 'ar' ? 'اطلب فكرة قريبة على واتساب' : 'Ask on WhatsApp'}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedWork(null)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border border-[#D3D3D3]/25 px-5 text-xs font-semibold text-[#D3D3D3] transition-colors hover:border-[#FCD978]/70 hover:text-white"
                >
                  {lang === 'ar' ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
