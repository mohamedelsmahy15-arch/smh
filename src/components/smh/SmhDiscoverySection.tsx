import { useState } from 'react';
import {
  ArrowUpLeft,
  ArrowUpRight,
  Compass,
  Globe,
  Layers,
  MessageCircle,
  MessageSquareText,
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
import {
  DEFAULT_HERO_SPECIALTY,
  getDemoCategoryMeta,
  type HeroDemoCategoryKey,
  type VenueMode,
} from '../../data/smhDemoMenuData';
import { savePreviewLogoData } from '../../utils/smhComboBuilder';
import {
  savePreviewLogoPalette,
  type LogoPalette,
} from '../../utils/smhLogoTheme';
import { SmhCard } from './SmhCard';

interface SmhDiscoverySectionProps {
  lang: SmhLang;
  brandName?: string;
  logoDataUrl?: string | null;
  logoPalette?: LogoPalette | null;
  venueMode?: VenueMode;
  selectedCategories?: HeroDemoCategoryKey[];
  onNavigatePreview: (url: string) => void;
  onSelectPackage: (pkgId: SmhPackageId) => void;
}

interface GoalItem {
  id: string;
  label: Record<SmhLang, string>;
  recommendation: Record<SmhLang, string>;
  serviceName: Record<SmhLang, string>;
  packageId: SmhPackageId;
  previewSample?: SampleKey;
  icon: typeof MessageSquareText;
}

const GOALS: GoalItem[] = [
  {
    id: 'orders',
    label: { ar: 'طلبات واتساب منظّمة', en: 'WhatsApp Ordering' },
    recommendation: {
      ar: 'منيو بسلة وحساب تلقائي يجهّز رسالة الطلب جاهزة لواتساب.',
      en: 'Mobile menu with live cart preparing structured WhatsApp orders.',
    },
    serviceName: { ar: 'SMH Smart Ordering', en: 'SMH Smart Ordering' },
    packageId: 'smart',
    previewSample: 'waqid',
    icon: MessageSquareText,
  },
  {
    id: 'website',
    label: { ar: 'موقع يعرض شغلي', en: 'Professional Website' },
    recommendation: {
      ar: 'رابط رسمي سريع يجمع المنيو أو خدماتك ومعلومات التواصل.',
      en: 'Fast branded hub unifying your menu, services, and contact info.',
    },
    serviceName: { ar: 'SMH Launch', en: 'SMH Launch' },
    packageId: 'launch',
    previewSample: 'cafe',
    icon: Globe,
  },
  {
    id: 'operations',
    label: { ar: 'تنظيم فريق ومطبخ', en: 'Team & Kitchen Flow' },
    recommendation: {
      ar: 'تخطيط مخصص يربط صلاحيات المدير والكاشير وشاشة المطبخ.',
      en: 'Custom workflow aligning manager permissions, cashier POS, and KDS.',
    },
    serviceName: { ar: 'SMH Business', en: 'SMH Business' },
    packageId: 'business',
    icon: Settings,
  },
  {
    id: 'app',
    label: { ar: 'متجر أو فكرة تطبيق', en: 'Store or App Idea' },
    recommendation: {
      ar: 'نبدأ بنموذج تفاعلي قابل للاختبار ثم نحدّد نطاق التنفيذ بدقة.',
      en: 'Start with a clickable testable flow before committing full scope.',
    },
    serviceName: { ar: 'SMH Business', en: 'SMH Business' },
    packageId: 'business',
    previewSample: 'fashion',
    icon: Smartphone,
  },
  {
    id: 'ux',
    label: { ar: 'تحسين تجربة العملاء', en: 'Better Customer UX' },
    recommendation: {
      ar: 'تبسيط المسار البصري وإبراز السعر وزر الطلب بوضوح على الموبايل.',
      en: 'Cleaner hierarchy with clear pricing and friction-free mobile ordering.',
    },
    serviceName: { ar: 'SMH Smart Ordering', en: 'SMH Smart Ordering' },
    packageId: 'smart',
    previewSample: 'seafood',
    icon: Layers,
  },
];

export function SmhDiscoverySection({
  lang,
  brandName = '',
  logoDataUrl = null,
  logoPalette = null,
  venueMode = 'restaurant',
  selectedCategories = [],
  onNavigatePreview,
  onSelectPackage,
}: SmhDiscoverySectionProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const current = GOALS[selectedIndex];
  const ArrowIcon = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;

  const handleOpenExample = () => {
    if (current.id === 'operations') {
      document.getElementById('operations')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const cleanBrand = brandName.trim();
    if (logoDataUrl) {
      savePreviewLogoData(logoDataUrl, cleanBrand || null);
      savePreviewLogoPalette(logoPalette, cleanBrand || null);
    }
    const useHeroSpecialties =
      current.packageId === 'smart' && selectedCategories.length > 0;
    const primaryMeta = useHeroSpecialties
      ? getDemoCategoryMeta(selectedCategories[0] || DEFAULT_HERO_SPECIALTY)
      : null;

    onNavigatePreview(
      buildPreviewUrl({
        sample: primaryMeta ? primaryMeta.previewSample : current.previewSample || 'waqid',
        specialties: useHeroSpecialties ? selectedCategories : undefined,
        venue: useHeroSpecialties ? venueMode : undefined,
        brand: cleanBrand || undefined,
        tier: current.packageId,
        challenge: current.packageId === 'smart',
      })
    );
  };

  return (
    <section
      id="discover"
      className="smh-navy-band relative scroll-mt-16 border-t border-[#D3D3D3]/12 py-10 sm:py-12"
      aria-labelledby="discover-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SmhCard className="rounded-2xl border border-[#DBA434]/30 bg-[#041229] p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FCD978]">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === 'ar' ? 'اختيار سريع في ضغطة' : 'Quick Package Match'}</span>
              </p>
              <h2
                id="discover-heading"
                className="mt-1 text-lg font-extrabold text-white sm:text-xl"
              >
                {lang === 'ar'
                  ? 'مش متأكد تبدأ بإيه؟ اختار هدفك الأول:'
                  : 'Not sure where to start? Pick your main goal:'}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label={lang === 'ar' ? 'أهداف النشاط' : 'Business goals'}>
              {GOALS.map((goal, idx) => {
                const ItemIcon = goal.icon;
                const active = idx === selectedIndex;
                return (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    aria-pressed={active}
                    className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-bold transition-colors ${
                      active
                        ? 'border-[#DBA434] bg-[#DBA434] text-[#020D1E]'
                        : 'border-white/14 bg-[#020D1E] text-[#D3D3D3] hover:border-[#DBA434]/55 hover:text-white'
                    }`}
                  >
                    <ItemIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{goal.label[lang]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#FCD978]">
                {lang === 'ar' ? 'الأنسب ليك:' : 'Best match:'}{' '}
                <span className="text-white">{current.serviceName[lang]}</span>
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#D3D3D3] sm:text-[13px]">
                {current.recommendation[lang]}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenExample}
                className="smh-btn-glow smh-btn-primary inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-bold text-[#020D1E]"
              >
                <span>{lang === 'ar' ? 'افتح المثال' : 'Open Demo'}</span>
                <ArrowIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onSelectPackage(current.packageId)}
                className="inline-flex min-h-[40px] cursor-pointer items-center whitespace-nowrap rounded-xl border border-[#DBA434]/45 bg-[#081C40] px-3.5 text-xs font-bold text-[#FCD978] hover:bg-[#0D2754]"
              >
                {lang === 'ar' ? 'اطلب عرض سعر' : 'Get Quote'}
              </button>

              <a
                href={buildSmhWhatsAppUrl(
                  lang === 'ar'
                    ? `أهلاً SMH، هدفي الأساسي هو «${current.label.ar}» وحابب أعرف الأنسب لنشاطي.`
                    : `Hello SMH, my main goal is "${current.label.en}" — which package fits best?`
                )}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={lang === 'ar' ? 'اسأل على واتساب' : 'Ask on WhatsApp'}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#074C40] bg-[#074C40]/30 px-3 text-xs font-bold text-white hover:bg-[#074C40]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                <span>{lang === 'ar' ? 'واتساب' : 'WhatsApp'}</span>
              </a>
            </div>
          </div>
        </SmhCard>
      </div>
    </section>
  );
}

