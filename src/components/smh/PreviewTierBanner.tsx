import { ArrowRight, MessageCircle } from 'lucide-react';
import {
  buildPackageWhatsAppMessage,
  buildSmhWhatsAppUrl,
  getPackageTierBadge,
  type SmhPackageId,
} from '../../utils/smhSite';

interface PreviewTierBannerProps {
  tier: SmhPackageId | null;
  onBackToSite: () => void;
}

export function PreviewTierBanner({ tier, onBackToSite }: PreviewTierBannerProps) {
  const info = tier ? getPackageTierBadge(tier) : null;
  const waUrl = tier
    ? buildSmhWhatsAppUrl(buildPackageWhatsAppMessage(tier, 'ar'))
    : buildSmhWhatsAppUrl('أهلاً SMH، شفت النماذج التفاعلية وحابب أستفسر عن الباقة الأنسب لنشاطي.');

  return (
    <div
      dir="rtl"
      className="border-b border-[#DBA434]/35 bg-[#020D1E] px-3 py-2 text-white"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-white/20 px-2.5 text-xs font-semibold text-[#FCD978] transition-colors hover:border-[#DBA434] hover:bg-[#081C40]"
          >
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>العودة لموقع SMH</span>
          </button>

          {info && (
            <div className="hidden min-w-0 items-center gap-2 truncate text-xs text-[#D3D3D3] sm:flex">
              <span className="font-bold text-white">{info.title}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#FCD978] tabular-nums">{info.price}</span>
              <span aria-hidden="true" className="hidden lg:inline">
                ·
              </span>
              <span className="hidden truncate text-[#D3D3D3]/80 lg:inline">
                {info.scopeHint}
              </span>
            </div>
          )}
        </div>

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[#DBA434] px-3 text-xs font-bold text-[#020D1E] transition-colors hover:bg-[#FCD978]"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>اطلب الباقة دي</span>
        </a>
      </div>
    </div>
  );
}
