import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChefHat,
  MessageCircle,
  Monitor,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { buildSmhWhatsAppUrl, type SmhLang } from '../../utils/smhSite';

interface SmhOperationsSectionProps {
  lang: SmhLang;
}

type OpsNodeId = 'manager' | 'cashier' | 'kitchen';

const OPS_COPY = {
  ar: {
    kicker: 'تصوّر نظام تشغيل قابل للتخصيص · يُبنى ضمن باقة SMH Business',
    title: 'الطلب بعد ما يتبعت… إيه اللي يحصل بعد كده؟',
    subtitle:
      'من الطلب للمطبخ… بخطوات أوضح. اضغط على أي شاشة وشوف دور المدير والكاشير والمطبخ بدون ورق ضايع.',
    ctaLabel: 'ناقش نظام مطعمك على واتساب',
    honestNote:
      'توضيح صريح: الشاشات دي تصوّر توضيحي لتدفق العمل (مش مربوطة حالياً بقاعدة بيانات حية أو مطعم فعلي). الصلاحيات بتتفصّل بعد جلسة فهم لمكانك.',
    waMessage: 'أهلاً SMH، عندي مطعم وحابب أعرف إزاي ممكن نربط صلاحيات المدير والكاشير وشاشة المطبخ.',
    nodes: [
      {
        id: 'manager' as OpsNodeId,
        step: '01',
        title: 'لوحة المدير بصلاحيات',
        short: 'صلاحيات ومتابعة يومية',
        detailTitle: 'تحكم واضح لكل عضو في الفريق',
        detailBody:
          'المدير يشوف الصورة الكاملة ويحدّد صلاحيات كل موظف (كاشير / مشرف / مطبخ) بحيث تعديل الأسعار أو الإلغاءات يكون بصلاحية واضحة.',
        bullets: [
          'تحديد صلاحيات منفصلة لكل موظف حسب دوره',
          'إدارة الأصناف والأسعار والعروض من مكان واحد',
          'مراجعة يومية مرتّبة لحالة الطلبات والملاحظات',
        ],
        icon: ShieldCheck,
        iconAnim: 'smh-ico-layers',
        wireHeader: 'صلاحيات الفريق',
      },
      {
        id: 'cashier' as OpsNodeId,
        step: '02',
        title: 'شاشة الكاشير (POS)',
        short: 'استقبال ومراجعة الطلب بسرعة',
        detailTitle: 'الطلب يوصل من المنيو أو الصالة جاهز للمراجعة',
        detailBody:
          'بدل إعادة كتابة الطلبات من رسائل متفرقة، الكاشير بيستقبل تفاصيل الصنف والحجم والإضافات والملاحظات واضحة، ويؤكدها بضغطة واحدة.',
        bullets: [
          'تقليل الأخطاء وقت الذروة والطلبات الكبيرة',
          'عرض واضح للملاحظات والتوصيل أو الاستلام',
          'تحديث حالة الطلب وتمريره مباشرة للمطبخ',
        ],
        icon: Monitor,
        iconAnim: 'smh-ico-browser',
        wireHeader: 'قائمة الطلبات الحالية',
      },
      {
        id: 'kitchen' as OpsNodeId,
        step: '03',
        title: 'شاشة المطبخ (KDS)',
        short: 'تحضير بالترتيب بدون ورق ضايع',
        detailTitle: 'الشيف يشوف المطلوب فقط وبخط واضح',
        detailBody:
          'شاشة عرض مخصصة للمطبخ (تابلت أو تلفزيون) تعرض الطلبات المؤكدة بالترتيب مع الإضافات وملاحظات العميل، وتحدّث الحالة عند الانتهاء.',
        bullets: [
          'إلغاء الاعتماد على التذاكر الورقية المفقودة',
          'تمييز الإضافات والملاحظات الحساسة بوضوح',
          'ترتيب التحضير حسب الأولوية وحالة كل طلب',
        ],
        icon: ChefHat,
        iconAnim: 'smh-ico-gear',
        wireHeader: 'شاشة التحضير',
      },
    ],
  },
  en: {
    kicker: 'Customizable System Concept · Scoped under SMH Business',
    title: 'When you outgrow WhatsApp… connect manager, cashier & kitchen',
    subtitle:
      'Switch between the three roles below to see how an order moves cleanly from oversight to cashier confirmation to kitchen prep.',
    ctaLabel: 'Discuss a Custom Workflow on WhatsApp',
    honestNote:
      'Honest note: these screens are a conceptual workflow preview (not connected to a live restaurant backend). Permissions and screens are scoped after discovery.',
    waMessage: 'Hello SMH, I run a restaurant and want to discuss custom manager roles, cashier & kitchen screens.',
    nodes: [
      {
        id: 'manager' as OpsNodeId,
        step: '01',
        title: 'Manager Dashboard',
        short: 'Permissions & oversight',
        detailTitle: 'Clear permissions for every team member',
        detailBody:
          'The owner or manager defines who can edit prices, handle cancellations, or view daily summaries so accountability stays clean.',
        bullets: [
          'Separate access permissions per staff role',
          'Central menu, pricing & offer updates',
          'Structured daily order status overview',
        ],
        icon: ShieldCheck,
        iconAnim: 'smh-ico-layers',
        wireHeader: 'Team Permissions',
      },
      {
        id: 'cashier' as OpsNodeId,
        step: '02',
        title: 'Cashier POS',
        short: 'Fast order review & confirm',
        detailTitle: 'Orders arrive structured and ready to confirm',
        detailBody:
          'Instead of re-typing orders from scattered chats, the cashier reviews items, sizes, add-ons, and notes in one clean queue.',
        bullets: [
          'Fewer peak-hour entry mistakes',
          'Clear delivery vs. pickup details',
          'One-tap handoff to the kitchen screen',
        ],
        icon: Monitor,
        iconAnim: 'smh-ico-browser',
        wireHeader: 'Active Order Queue',
      },
      {
        id: 'kitchen' as OpsNodeId,
        step: '03',
        title: 'Kitchen Display (KDS)',
        short: 'Order prep without paper slips',
        detailTitle: 'Chefs see only what needs to be cooked',
        detailBody:
          'A dedicated kitchen TV or tablet displays confirmed tickets in order, highlighting add-ons and special instructions clearly.',
        bullets: [
          'Less reliance on handwritten paper slips',
          'High-contrast add-ons & allergy notes',
          'Clear prep order and completion status',
        ],
        icon: ChefHat,
        iconAnim: 'smh-ico-gear',
        wireHeader: 'Prep Display',
      },
    ],
  },
} as const;

export function SmhOperationsSection({ lang }: SmhOperationsSectionProps) {
  const [activeId, setActiveId] = useState<OpsNodeId>('manager');
  const t = OPS_COPY[lang];
  const activeNode = t.nodes.find((n) => n.id === activeId) || t.nodes[0];
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section
      id="operations"
      className="smh-deep-band relative z-10 scroll-mt-16 border-t border-[#D3D3D3]/12 py-16 sm:py-24"
      aria-labelledby="ops-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="smh-rv mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold text-[#FCD978]">{t.kicker}</p>
          <h2
            id="ops-heading"
            className="mt-2.5 text-balance text-2xl font-extrabold leading-snug text-white sm:text-4xl"
          >
            {t.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#D3D3D3] sm:text-base">{t.subtitle}</p>
        </div>

        {/* Compact 3-tab selector on mobile & tablet */}
        <div
          className="smh-rv mt-8 grid grid-cols-3 gap-2 lg:hidden"
          role="tablist"
          aria-label={lang === 'ar' ? 'شاشات التشغيل' : 'Operations screens'}
          data-testid="ops-mobile-tabs"
        >
          {t.nodes.map((node) => {
            const Icon = node.icon;
            const isActive = node.id === activeId;
            return (
              <button
                key={node.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(node.id)}
                className={`flex min-h-[60px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-center transition-colors ${
                  isActive
                    ? 'border-[#DBA434] bg-[#020D1E] text-white shadow-[0_14px_28px_-14px_rgba(219,164,52,0.5)]'
                    : 'border-[#D3D3D3]/14 bg-[#041229]/90 text-[#D3D3D3]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#FCD978]' : 'text-[#D3D3D3]'}`}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-extrabold leading-tight">
                  {node.id === 'manager'
                    ? lang === 'ar' ? 'المدير' : 'Manager'
                    : node.id === 'cashier'
                      ? lang === 'ar' ? 'الكاشير' : 'Cashier'
                      : lang === 'ar' ? 'المطبخ' : 'Kitchen'}
                </span>
              </button>
            );
          })}
        </div>

        {/* 3 Connected Unified Midnight Navy Interactive Nodes (Desktop) */}
        <div className="smh-rv mt-10 hidden items-stretch gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-center">
          {t.nodes.map((node, index) => {
            const Icon = node.icon;
            const isActive = node.id === activeId;
            return (
              <div key={node.id} className="contents">
                <button
                  type="button"
                  onClick={() => setActiveId(node.id)}
                  onMouseEnter={() => setActiveId(node.id)}
                  aria-pressed={isActive}
                  className={`smh-ops-node smh-icon-trigger ${node.iconAnim} flex h-full cursor-pointer flex-col rounded-2xl border p-5 text-start ${
                    isActive
                      ? 'border-[#DBA434] bg-[#020D1E] text-white shadow-[0_20px_42px_-20px_rgba(219,164,52,0.45)]'
                      : 'border-[#D3D3D3]/14 bg-[#041229]/90 text-[#E6EBF0] hover:border-[#DBA434]/65'
                  }`}
                >
                  {/* Clean conceptual UI wireframe inside node */}
                  <div
                    className={`mb-4 rounded-xl border p-3 ${
                      isActive
                        ? 'border-[#DBA434]/35 bg-[#081C40]'
                        : 'border-[#D3D3D3]/12 bg-[#020D1E]/75'
                    }`}
                    aria-hidden="true"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold">
                        <Icon
                          className={`smh-ico h-3.5 w-3.5 ${isActive ? 'text-[#FCD978]' : 'text-[#D3D3D3]'}`}
                        />
                        <span>{node.wireHeader}</span>
                      </span>
                      <span className="text-[10px] font-bold text-[#FCD978] tabular-nums">
                        {node.step}
                      </span>
                    </div>

                    {node.id === 'manager' && (
                      <div className="mt-2.5 space-y-1.5 text-[10px]">
                        <div className="flex items-center justify-between gap-2 rounded bg-white/5 px-2 py-1">
                          <span className="inline-flex items-center gap-1 text-[#D3D3D3]">
                            <Users className="h-3 w-3 text-[#FCD978]" />
                            {lang === 'ar' ? 'مشرف الصالة' : 'Supervisor'}
                          </span>
                          <span className="rounded bg-[#074C40] px-1.5 py-0.5 text-[9px] font-bold text-white">
                            {lang === 'ar' ? 'مفعّل' : 'Active'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 rounded bg-white/5 px-2 py-1">
                          <span className="text-[#D3D3D3]">{lang === 'ar' ? 'تعديل الأسعار' : 'Price edits'}</span>
                          <span className="rounded bg-[#DBA434]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#FCD978]">
                            {lang === 'ar' ? 'المدير فقط' : 'Manager'}
                          </span>
                        </div>
                      </div>
                    )}

                    {node.id === 'cashier' && (
                      <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center text-[9px] font-bold">
                        <div className="rounded-md bg-white/8 p-1.5 text-[#D3D3D3]">
                          #104
                          <span className="mt-0.5 block font-normal opacity-75">
                            {lang === 'ar' ? 'مراجعة' : 'Review'}
                          </span>
                        </div>
                        <div className="rounded-md bg-white/8 p-1.5 text-[#D3D3D3]">
                          #105
                          <span className="mt-0.5 block font-normal opacity-75">
                            {lang === 'ar' ? 'استلام' : 'Pickup'}
                          </span>
                        </div>
                        <div className="rounded-md bg-[#DBA434]/25 p-1.5 text-[#FCD978]">
                          #106
                          <span className="mt-0.5 block font-normal">
                            {lang === 'ar' ? 'تأكيد' : 'Send'}
                          </span>
                        </div>
                      </div>
                    )}

                    {node.id === 'kitchen' && (
                      <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[9px] font-bold">
                        <div className="rounded-md border border-[#074C40] bg-[#07362E]/70 p-1.5 text-[#ECFDF5]">
                          <span>{lang === 'ar' ? 'تذكرة #104' : 'Ticket #104'}</span>
                          <span className="mt-0.5 block font-normal text-[#4ADE80]">
                            {lang === 'ar' ? 'جاهز للتحضير' : 'In Prep'}
                          </span>
                        </div>
                        <div className="rounded-md border border-[#DBA434]/40 bg-[#DBA434]/15 p-1.5 text-[#FCD978]">
                          <span>{lang === 'ar' ? 'تذكرة #106' : 'Ticket #106'}</span>
                          <span className="mt-0.5 block font-normal opacity-85">
                            {lang === 'ar' ? 'وصلت الآن' : 'Queued'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-xs font-bold text-[#FCD978] tabular-nums">
                    {lang === 'ar' ? `المحطة ${node.step}` : `Stage ${node.step}`}
                  </p>
                  <h3 className="mt-1 text-base font-extrabold text-white">{node.title}</h3>
                  <p className="mt-1 text-xs text-[#D3D3D3]/80">{node.short}</p>
                </button>

                {index < t.nodes.length - 1 && (
                  <div className="hidden items-center justify-center lg:flex" aria-hidden="true">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DBA434]/45 bg-[#020D1E] text-[#FCD978]">
                      <ArrowIcon className="h-4 w-4" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Active Node Honest Detail Panel */}
        <div className="smh-rv mt-6 rounded-2xl border border-[#DBA434]/35 bg-[#020D1E] p-6 sm:p-7">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#FCD978]">
                <activeNode.icon className="h-4 w-4" aria-hidden="true" />
                <span>
                  {activeNode.step}. {activeNode.title}
                </span>
              </div>
              <h3 className="mt-2 text-xl font-extrabold text-white">
                {activeNode.detailTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#D3D3D3]">{activeNode.detailBody}</p>
              <p className="mt-3 rounded-lg border border-[#D3D3D3]/14 bg-[#081C40]/60 px-3 py-2 text-xs text-[#D3D3D3]/85">
                {t.honestNote}
              </p>
            </div>

            <div className="lg:col-span-5">
              <ul className="space-y-2.5 text-sm text-[#E6EBF0]">
                {activeNode.bullets.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#074C40] text-[#FCD978]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="font-medium leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
              <a
                href={buildSmhWhatsAppUrl(t.waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="smh-btn-glow smh-icon-trigger smh-ico-wa mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#074C40] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0A6253]"
              >
                <MessageCircle className="smh-ico h-4 w-4 text-[#FCD978]" aria-hidden="true" />
                <span>{t.ctaLabel}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
