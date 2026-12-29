import {
  AlertTriangle,
  ArrowDown,
  Clock,
  Repeat,
  UserX,
} from 'lucide-react';
import type { SmhLang } from '../../utils/smhSite';
import { SmhCard } from './SmhCard';
import customerConfusedImg from '../../assets/images/customer_view_fixed_1798550374097.jpg';
import ownerBusyImg from '../../assets/images/owner_busy_restaurant_1798372326426.jpg';

interface SmhStoryChaptersProps {
  lang: SmhLang;
}

const STORY_COPY = {
  ar: {
    kicker: 'أولاً · لحظة القرار',
    headlineStart: 'العميل مستعجل…',
    headlineAccent: 'والمنيو لازم يكون قدامه.',
    subtitle:
      'المطعم الناجح مش بس أكل حلو — سهولة الطلب بتصنع الفرق قبل أول لقمة.',
    customer: {
      badge: 'من عين العميل',
      title: 'عايز يشوف السعر ويقرر بسرعة',
      imageAlt: 'شاب وسيدة مصرية ينظران بحيرة إلى شاشة الهاتف بانتظار معرفة الأسعار وتفاصيل المنيو',
      summary: 'كل ما المنيو يكون بعيد أو مش واضح، قرار الطلب بيتأجّل والعميل يروح لغيرك.',
      chips: ['«فين المنيو؟»', '«السعر كام؟»', '«فيه توصيل؟»'],
    },
    owner: {
      badge: 'من عين صاحب المكان',
      title: 'وقتك للمطبخ والجودة… مش لتكرار الردود',
      imageAlt: 'صاحب مطعم مصري يرد على المكالمات ويراجع طلبات ورقية وسط انشغال المطبخ',
      summary: 'منيوّك شغّال طول اليوم… وفريقك يرد بس على الطلب الجاهز بدل تكرار الأسئلة.',
      points: [
        { icon: Repeat, label: 'ردود متكررة يومياً' },
        { icon: Clock, label: 'تشتيت وسط الشغل' },
        { icon: UserX, label: 'فرصة طلب بتضيع بهدوء' },
      ],
    },
    bridgeCta: 'جرّب الحل التفاعلي في 4 خطوات',
  },
  en: {
    kicker: '01 · Moment of Decision',
    headlineStart: 'Guests decide fast…',
    headlineAccent: 'put the menu right there.',
    subtitle:
      'Great food wins loyalty — effortless ordering wins the decision before the first bite.',
    customer: {
      badge: 'Customer View',
      title: 'Wants clear prices right away',
      imageAlt: 'Young couple looking closely at a smartphone searching for a clear menu',
      summary: 'When the menu is buried or unclear, the decision gets postponed.',
      chips: ['“Menu link?”', '“Price?”', '“Delivery?”'],
    },
    owner: {
      badge: 'Owner View',
      title: 'Your focus belongs in the kitchen',
      imageAlt: 'Egyptian restaurant owner balancing phone calls and paper slips during dinner rush',
      summary: 'Your site answers menu and price questions 24/7 — freeing your team to confirm ready orders instead of repeating DMs.',
      points: [
        { icon: Repeat, label: 'Repeated daily replies' },
        { icon: Clock, label: 'Broken team focus' },
        { icon: UserX, label: 'Orders quietly lost' },
      ],
    },
    bridgeCta: 'Try the interactive 4-step flow',
  },
} as const;

export function SmhStoryChapters({ lang }: SmhStoryChaptersProps) {
  const t = STORY_COPY[lang];

  return (
    <section
      id="customer-problem"
      className="smh-deep-band relative z-10 scroll-mt-16 border-t border-[#D3D3D3]/12 py-12 sm:py-16"
      aria-labelledby="customer-problem-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Clean refined Arabic typography (Cairo balanced weight — never heavy/chunky) */}
        <div className="smh-rv mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 text-xs font-bold text-[#FCD978]">
            <span className="h-px w-5 bg-[#DBA434]/75" aria-hidden="true" />
            <span>{t.kicker}</span>
            <span className="h-px w-5 bg-[#DBA434]/75" aria-hidden="true" />
          </p>

          <h2
            id="customer-problem-heading"
            className="mt-3 text-balance text-2xl font-bold leading-[1.35] text-white sm:text-[2.25rem] sm:leading-[1.3]"
          >
            <span>{t.headlineStart}</span>{' '}
            <span className="text-[#FCD978]">{t.headlineAccent}</span>
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-[15px] font-medium leading-[1.75] text-[#D3D3D3] sm:text-base">
            {t.subtitle}
          </p>
        </div>

        {/* Paired Clean Cards — Native 16:9 Photorealistic Imagery, Full Visibility */}
        <div className="smh-rv mt-8 grid gap-5 lg:mt-10 lg:grid-cols-2">
          {/* Card 1 — Customer View */}
          <SmhCard className="smh-media-zoom flex h-full flex-col overflow-hidden rounded-2xl border border-[#D3D3D3]/16 bg-[#020D1E] shadow-[0_20px_48px_-24px_rgba(0,0,0,0.8)]">
            <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-[#081C40]">
              <img
                src={customerConfusedImg}
                alt={t.customer.imageAlt}
                className="h-full w-full object-cover object-center"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#020D1E]/65 to-transparent" />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-300">
                  <AlertTriangle className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
                  <span>{t.customer.badge}</span>
                </p>
                <h3 className="mt-1.5 text-lg font-bold text-white sm:text-[1.2rem]">
                  {t.customer.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.7] text-[#D3D3D3] sm:text-sm">
                  {t.customer.summary}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {t.customer.chips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-lg border border-rose-400/25 bg-rose-500/[0.06] px-3 py-1.5 text-xs font-semibold text-rose-100"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </SmhCard>

          {/* Card 2 — Owner View */}
          <SmhCard className="smh-media-zoom flex h-full scroll-mt-20 flex-col overflow-hidden rounded-2xl border border-[#DBA434]/30 bg-[#020D1E] shadow-[0_20px_48px_-24px_rgba(0,0,0,0.8)]">
            <div
              id="owner-problem"
              className="relative aspect-[16/9] w-full scroll-mt-20 overflow-hidden border-b border-white/10 bg-[#081C40]"
            >
              <img
                src={ownerBusyImg}
                alt={t.owner.imageAlt}
                className="h-full w-full object-cover object-center"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#020D1E]/65 to-transparent" />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FCD978]">
                  <Clock className="h-3.5 w-3.5 text-[#FCD978]" aria-hidden="true" />
                  <span>{t.owner.badge}</span>
                </p>
                <h3 className="mt-1.5 text-lg font-bold text-white sm:text-[1.2rem]">
                  {t.owner.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.7] text-[#D3D3D3] sm:text-sm">
                  {t.owner.summary}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {t.owner.points.map((pt) => {
                  const Icon = pt.icon;
                  return (
                    <div
                      key={pt.label}
                      className="flex items-center gap-2 rounded-lg border border-[#DBA434]/22 bg-[#081C40]/65 px-2.5 py-2 text-[11.5px] font-semibold text-[#E6EBF0]"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[#FCD978]" aria-hidden="true" />
                      <span className="leading-snug">{pt.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </SmhCard>
        </div>

        {/* Calm clear bridge to interactive 4-step simulator */}
        <div className="mt-6 flex justify-center sm:mt-7">
          <a
            href="#problem"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#DBA434]/38 bg-[#081C40]/75 px-4 py-2 text-xs font-bold text-[#FCD978] transition-colors hover:border-[#FCD978] hover:bg-[#DBA434]/12 sm:text-sm"
          >
            <span>{t.bridgeCta}</span>
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
