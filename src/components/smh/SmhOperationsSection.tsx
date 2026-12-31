import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChefHat,
  Clock,
  Lock,
  MessageCircle,
  Monitor,
  RotateCcw,
  Send,
  ShieldCheck,
  Unlock,
  Users,
  WifiOff,
} from 'lucide-react';
import { buildSmhWhatsAppUrl, type SmhLang } from '../../utils/smhSite';

interface SmhOperationsSectionProps {
  lang: SmhLang;
}

type OpsNodeId = 'manager' | 'cashier' | 'kitchen';
type KdsStatus = 'new' | 'prep' | 'ready';

interface DemoStaffMember {
  id: string;
  nameAr: string;
  nameEn: string;
  roleAr: string;
  roleEn: string;
  pinActive: boolean;
}

interface DemoTicket {
  id: number;
  channelAr: string;
  channelEn: string;
  minutesAgo: number;
  late?: boolean;
  status: KdsStatus;
  items: Array<{ qty: string; nameAr: string; nameEn: string; noteAr?: string; noteEn?: string }>;
  allergyNoteAr?: string;
  allergyNoteEn?: string;
}

const INITIAL_STAFF: DemoStaffMember[] = [
  { id: 'mgr', nameAr: 'أحمد السماحي', nameEn: 'Ahmed El-Samahy', roleAr: 'مدير', roleEn: 'Manager', pinActive: true },
  { id: 'c1', nameAr: 'محمد علي', nameEn: 'Mohamed Ali', roleAr: 'كاشير', roleEn: 'Cashier', pinActive: true },
  { id: 'k1', nameAr: 'حسن إبراهيم', nameEn: 'Hassan Ibrahim', roleAr: 'مطبخ', roleEn: 'Kitchen', pinActive: true },
];

const INITIAL_TICKETS: DemoTicket[] = [
  {
    id: 1052,
    channelAr: 'صالة · طاولة 9',
    channelEn: 'Dine-in · Table 9',
    minutesAgo: 2,
    status: 'new',
    items: [
      { qty: '1×', nameAr: 'مشكل مشويات على الفحم', nameEn: 'Mixed Grill Platter', noteAr: 'أرز مبهر + ثومية', noteEn: 'Spiced rice + garlic dip' },
      { qty: '2×', nameAr: 'سلطة بلدي + طحينة', nameEn: 'Baladi Salad + Tahini' },
    ],
    allergyNoteAr: 'ممنوع الشطة نهائياً — أطفال',
    allergyNoteEn: 'No spicy — kids order',
  },
  {
    id: 1050,
    channelAr: 'صالة · طاولة 4',
    channelEn: 'Dine-in · Table 4',
    minutesAgo: 18,
    late: true,
    status: 'prep',
    items: [
      { qty: '2×', nameAr: 'كفتة بلدي (نصف كيلو)', nameEn: 'Beef Kofta (500g)', noteAr: 'بدون بصل · طحينة على جنب', noteEn: 'No onion · tahini on side' },
      { qty: '1×', nameAr: 'ريش ضاني على الفحم', nameEn: 'Grilled Lamb Ribs' },
    ],
  },
  {
    id: 1048,
    channelAr: 'تيك أواي',
    channelEn: 'Takeaway',
    minutesAgo: 11,
    status: 'ready',
    items: [
      { qty: '3×', nameAr: 'سندوتش كفتة جامبو', nameEn: 'Jumbo Kofta Sandwich', noteAr: 'طحينة زيادة · حار', noteEn: 'Extra tahini · spicy' },
    ],
  },
];

const CASHIER_DRAFT_ITEMS = [
  { qty: '2×', nameAr: 'كفتة بلدي (نصف كيلو)', nameEn: 'Beef Kofta (500g)', noteAr: 'طحينة زيادة · بدون بصل', noteEn: 'Extra tahini · no onion', price: 404 },
  { qty: '1×', nameAr: 'كباب بلدي (نصف كيلو)', nameEn: 'Beef Kebab (500g)', price: 250 },
  { qty: '1×', nameAr: 'ريش ضاني على الفحم', nameEn: 'Grilled Lamb Ribs', price: 260 },
];

export function SmhOperationsSection({ lang }: SmhOperationsSectionProps) {
  const [activeId, setActiveId] = useState<OpsNodeId>('cashier');
  const [visited, setVisited] = useState<Record<OpsNodeId, boolean>>({
    manager: false,
    cashier: true,
    kitchen: false,
  });
  const [staff, setStaff] = useState<DemoStaffMember[]>(INITIAL_STAFF);
  const [tickets, setTickets] = useState<DemoTicket[]>(INITIAL_TICKETS);
  const [sentOrder1054, setSentOrder1054] = useState(false);
  const [completedCycle, setCompletedCycle] = useState(false);
  const [auditMessage, setAuditMessage] = useState<string | null>(null);
  const [kdsMobileFilter, setKdsMobileFilter] = useState<KdsStatus>('new');

  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const markVisit = (id: OpsNodeId) => {
    setActiveId(id);
    setVisited((prev) => ({ ...prev, [id]: true }));
  };

  const completedCount = Object.values(visited).filter(Boolean).length;

  const toggleStaffPin = (memberId: string) => {
    setStaff((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        const nextPin = !m.pinActive;
        setAuditMessage(
          isAr
            ? `✓ سجل العمليات: ${nextPin ? 'تم تفعيل' : 'تم إيقاف'} صلاحية PIN لـ ${m.nameAr}`
            : `✓ Audit log: PIN ${nextPin ? 'enabled' : 'paused'} for ${m.nameEn}`
        );
        return { ...m, pinActive: nextPin };
      })
    );
  };

  const handleSendOrderToKitchen = () => {
    if (!sentOrder1054) {
      const newTicket: DemoTicket = {
        id: 1054,
        channelAr: 'صالة · طاولة 1 (من الكاشير)',
        channelEn: 'Dine-in · Table 1 (from POS)',
        minutesAgo: 0,
        status: 'new',
        items: CASHIER_DRAFT_ITEMS.map(({ qty, nameAr, nameEn, noteAr, noteEn }) => ({
          qty,
          nameAr,
          nameEn,
          noteAr,
          noteEn,
        })),
        allergyNoteAr: 'تجهيز فوري — وصل من شاشة الكاشير الآن',
        allergyNoteEn: 'Priority — just sent from cashier POS',
      };
      setTickets((prev) => [newTicket, ...prev]);
      setSentOrder1054(true);
      setAuditMessage(
        isAr
          ? '✓ تم إرسال الطلب #1054 من الكاشير إلى شاشة المطبخ فوراً'
          : '✓ Order #1054 sent from Cashier POS straight to Kitchen KDS'
      );
    }
    setKdsMobileFilter('new');
    markVisit('kitchen');
  };

  const moveTicket = (ticketId: number, nextStatus: KdsStatus) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: nextStatus, late: nextStatus === 'ready' ? false : t.late } : t))
    );
    if (nextStatus === 'ready') {
      setCompletedCycle(true);
      setAuditMessage(
        isAr
          ? `✓ الطلب #${ticketId} جاهز للتسليم — دورة كاملة بدون ورقة ضايعة!`
          : `✓ Ticket #${ticketId} ready — full paperless cycle completed!`
      );
    }
  };

  const handleResetDemo = () => {
    setTickets(INITIAL_TICKETS);
    setStaff(INITIAL_STAFF);
    setSentOrder1054(false);
    setCompletedCycle(false);
    setAuditMessage(null);
    setActiveId('cashier');
    setKdsMobileFilter('new');
  };

  const newTickets = tickets.filter((t) => t.status === 'new');
  const prepTickets = tickets.filter((t) => t.status === 'prep');
  const readyTickets = tickets.filter((t) => t.status === 'ready');

  const waMessage = completedCycle
    ? isAr
      ? 'أهلاً SMH، جرّبت محاكاة نظام المدير والكاشير والمطبخ (WAQID POS) وعجبتني دورة الطلب #1054، حابب أعرف تفاصيل التركيب لمطعمي.'
      : 'Hello SMH, I tried the interactive Manager / POS / Kitchen demo and want details for my restaurant.'
    : isAr
      ? 'أهلاً SMH، عندي مطعم وحابب أعرف إزاي ممكن نربط صلاحيات المدير والكاشير وشاشة المطبخ.'
      : 'Hello SMH, I run a restaurant and want to discuss custom manager roles, cashier & kitchen screens.';

  const nodes: Array<{
    id: OpsNodeId;
    step: string;
    shortTitle: string;
    title: string;
    badge: string;
    icon: typeof ShieldCheck;
  }> = [
    {
      id: 'manager',
      step: '01',
      shortTitle: isAr ? 'المدير' : 'Manager',
      title: isAr ? 'لوحة المدير بصلاحيات' : 'Manager Dashboard',
      badge: `${staff.filter((s) => s.pinActive).length}/${staff.length} PIN`,
      icon: ShieldCheck,
    },
    {
      id: 'cashier',
      step: '02',
      shortTitle: isAr ? 'الكاشير' : 'Cashier',
      title: isAr ? 'شاشة الكاشير (POS)' : 'Cashier POS',
      badge: sentOrder1054 ? (isAr ? 'أُرسل' : 'Sent') : '#1054',
      icon: Monitor,
    },
    {
      id: 'kitchen',
      step: '03',
      shortTitle: isAr ? 'المطبخ' : 'Kitchen',
      title: isAr ? 'شاشة المطبخ (KDS)' : 'Kitchen Display (KDS)',
      badge: `${newTickets.length + prepTickets.length} ${isAr ? 'نشط' : 'live'}`,
      icon: ChefHat,
    },
  ];

  const renderTicketCard = (ticket: DemoTicket) => (
    <div
      key={ticket.id}
      data-testid={`ops-ticket-${ticket.id}`}
      className={`rounded-xl border p-3 text-start transition-colors ${
        ticket.late
          ? 'border-rose-400/75 bg-rose-950/25'
          : ticket.id === 1054
            ? 'border-[#DBA434]/80 bg-[#0B234A]/85'
            : 'border-white/12 bg-[#06152F]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-black text-white tabular-nums">#{ticket.id}</span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
            ticket.late
              ? 'bg-rose-500/20 text-rose-200'
              : ticket.id === 1054
                ? 'bg-[#DBA434]/20 text-[#FCD978]'
                : 'bg-white/10 text-[#CBD5E1]'
          }`}
        >
          {ticket.late ? (
            <AlertTriangle className="h-3 w-3 text-rose-300" aria-hidden="true" />
          ) : (
            <Clock className="h-3 w-3" aria-hidden="true" />
          )}
          {ticket.minutesAgo === 0 ? (isAr ? 'الآن' : 'Now') : `${ticket.minutesAgo} ${isAr ? 'د' : 'm'}`}
        </span>
      </div>
      <p className="mt-1 text-[10.5px] font-semibold text-[#D3D3D3]/85">
        {isAr ? ticket.channelAr : ticket.channelEn}
      </p>

      <ul className="mt-2 space-y-1.5 border-t border-white/10 pt-2 text-[11px]">
        {ticket.items.map((item, idx) => (
          <li key={idx} className="leading-snug text-white">
            <span className="font-black text-[#FCD978] tabular-nums">{item.qty}</span>{' '}
            <span className="font-bold">{isAr ? item.nameAr : item.nameEn}</span>
            {(item.noteAr || item.noteEn) && (
              <span className="mt-0.5 block text-[10px] font-medium text-amber-200/90">
                {isAr ? item.noteAr : item.noteEn}
              </span>
            )}
          </li>
        ))}
      </ul>

      {(ticket.allergyNoteAr || ticket.allergyNoteEn) && (
        <p className="mt-2 rounded-lg border border-amber-400/35 bg-amber-500/12 px-2 py-1 text-[10px] font-bold text-amber-200">
          {isAr ? ticket.allergyNoteAr : ticket.allergyNoteEn}
        </p>
      )}

      <div className="mt-2.5 flex items-center gap-1.5">
        {ticket.status === 'new' && (
          <button
            type="button"
            onClick={() => moveTicket(ticket.id, 'prep')}
            data-testid={`ops-ticket-start-${ticket.id}`}
            className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#DBA434] px-2 text-[11px] font-black text-[#020D1E] transition-transform active:scale-95"
          >
            <ChefHat className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAr ? 'بدء التحضير' : 'Start Prep'}</span>
          </button>
        )}
        {ticket.status === 'prep' && (
          <button
            type="button"
            onClick={() => moveTicket(ticket.id, 'ready')}
            data-testid={`ops-ticket-ready-${ticket.id}`}
            className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-emerald-600 px-2 text-[11px] font-black text-white transition-transform hover:bg-emerald-500 active:scale-95"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAr ? 'جاهز للتسليم' : 'Mark Ready'}</span>
          </button>
        )}
        {ticket.status === 'ready' && (
          <span className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-500/15 text-[11px] font-bold text-emerald-300">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAr ? 'تم التسليم ✓' : 'Done ✓'}</span>
          </span>
        )}
        {ticket.status !== 'new' && (
          <button
            type="button"
            onClick={() => moveTicket(ticket.id, ticket.status === 'ready' ? 'prep' : 'new')}
            aria-label={isAr ? 'إرجاع خطوة' : 'Step back'}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#CBD5E1] hover:border-white/35"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <section
      id="operations"
      className="smh-deep-band relative z-10 scroll-mt-16 border-t border-[#D3D3D3]/12 py-12 sm:py-20"
      aria-labelledby="ops-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Heading + Progress Pill (Zeigarnik Effect) */}
        <div className="smh-rv mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold text-[#FCD978]">
            {isAr
              ? 'تجربة تفاعلية مستوحاة من نظام وقيد | WAQID POS · ضمن باقة SMH Business'
              : 'Interactive Preview · WAQID POS Workflow under SMH Business'}
          </p>
          <h2
            id="ops-heading"
            className="mt-2 text-balance text-2xl font-extrabold leading-snug text-white sm:text-4xl"
          >
            {isAr
              ? 'الطلب بعد ما يتبعت… إيه اللي يحصل بعد كده؟'
              : 'Once an order lands… what happens next?'}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#D3D3D3] sm:text-base">
            {isAr
              ? 'جرّب بنفسك: ابعت الطلب #1054 من الكاشير، وحوّله في شاشة المطبخ لـ«جاهز»، وتابع صلاحيات الفريق.'
              : 'Try it live: send order #1054 from Cashier POS, move it to Ready on the Kitchen screen, and toggle staff PIN access.'}
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#DBA434]/35 bg-[#020D1E]/90 px-3.5 py-1 text-[11px] font-bold text-[#FCD978]">
            <span className="tabular-nums">
              {isAr ? `استكشفت ${completedCount} من 3 محطات` : `Explored ${completedCount}/3 stations`}
            </span>
            <span className="flex items-center gap-1" aria-hidden="true">
              {nodes.map((n) => (
                <span
                  key={n.id}
                  className={`h-1.5 w-4 rounded-full transition-colors ${
                    visited[n.id] ? 'bg-[#DBA434]' : 'bg-white/20'
                  }`}
                />
              ))}
            </span>
          </div>
        </div>

        {/* 3-Station Connected Selector (Compact on Mobile, Connected Flow on Desktop) */}
        <div
          className="smh-rv mt-6 grid grid-cols-3 gap-2 sm:mt-8 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-center lg:gap-3"
          role="tablist"
          aria-label={isAr ? 'شاشات نظام التشغيل' : 'Operations screens'}
          data-testid="ops-station-tabs"
        >
          {nodes.map((node, index) => {
            const Icon = node.icon;
            const isActive = node.id === activeId;
            return (
              <div key={node.id} className="contents">
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-testid={`ops-tab-${node.id}`}
                  onClick={() => markVisit(node.id)}
                  className={`flex min-h-[64px] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-center transition-all sm:min-h-[72px] sm:flex-row sm:justify-between sm:px-4 sm:text-start ${
                    isActive
                      ? 'border-[#DBA434] bg-[#020D1E] text-white shadow-[0_16px_34px_-14px_rgba(219,164,52,0.5)]'
                      : 'border-white/15 bg-[#041229]/90 text-[#CBD5E1] hover:border-[#DBA434]/55'
                  }`}
                >
                  <div className="flex flex-col items-center gap-1 sm:flex-row sm:gap-2.5">
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        isActive ? 'bg-[#DBA434] text-[#020D1E]' : 'bg-white/8 text-[#FCD978]'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="hidden text-[10px] font-bold text-[#FCD978] tabular-nums sm:block">
                        {isAr ? `المحطة ${node.step}` : `Step ${node.step}`}
                      </p>
                      <p className="text-[11px] font-extrabold leading-tight sm:text-sm">
                        <span className="sm:hidden">{node.shortTitle}</span>
                        <span className="hidden sm:inline">{node.title}</span>
                      </p>
                    </div>
                  </div>
                  <span
                    className={`hidden rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums sm:inline-block ${
                      isActive ? 'bg-[#DBA434]/20 text-[#FCD978]' : 'bg-white/8 text-[#94A3B8]'
                    }`}
                  >
                    {node.badge}
                  </span>
                </button>
                {index < nodes.length - 1 && (
                  <div className="hidden items-center justify-center lg:flex" aria-hidden="true">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[#DBA434]/45 bg-[#020D1E] text-[#FCD978]">
                      <ArrowIcon className="h-3.5 w-3.5" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Live Action Feedback Strip */}
        {auditMessage && (
          <div
            role="status"
            data-testid="ops-audit-toast"
            className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/35 bg-[#052E23] px-3.5 py-2 text-xs font-bold text-emerald-100"
          >
            <span>{auditMessage}</span>
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-[#FCD978] underline underline-offset-4 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{isAr ? 'إعادة التجربة' : 'Reset demo'}</span>
            </button>
          </div>
        )}

        {/* Active Station Interactive Stage */}
        <div className="smh-rv mt-4 rounded-2xl border border-[#DBA434]/40 bg-[#020D1E] p-4 shadow-2xl sm:mt-5 sm:p-6">
          {/* 01 · MANAGER DASHBOARD */}
          {activeId === 'manager' && (
            <div data-testid="ops-stage-manager" className="grid gap-5 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <p className="text-[11px] font-bold text-[#FCD978]">
                      {isAr ? '01 · لوحة المدير والتقارير' : '01 · Manager Reports & Oversight'}
                    </p>
                    <h3 className="text-lg font-extrabold text-white">
                      {isAr ? 'تحكم واضح لكل عضو في الفريق' : 'Clear oversight for every shift'}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10.5px] font-bold text-emerald-300">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    {isAr ? 'نسخ احتياطي تلقائي' : 'Auto backup'}
                  </span>
                </div>

                {/* Illustrative KPI Cards (explicitly labeled as demo) */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {[
                    { label: isAr ? 'صافي المبيعات (مثال)' : 'Sales (demo)', val: '5,205 ج' },
                    { label: isAr ? 'الطلبات المدفوعة' : 'Paid orders', val: '9' },
                    { label: isAr ? 'متوسط الفاتورة' : 'Avg ticket', val: '596 ج' },
                    { label: isAr ? 'المرتجعات' : 'Returns', val: '165 ج' },
                  ].map((kpi) => (
                    <div key={kpi.label} className="rounded-xl border border-white/10 bg-[#06152F] p-3">
                      <p className="text-[10px] font-semibold text-[#94A3B8]">{kpi.label}</p>
                      <p className="mt-1 text-base font-black text-white tabular-nums">{kpi.val}</p>
                    </div>
                  ))}
                </div>

                {/* Channel Split Bars */}
                <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#06152F] p-3.5 text-xs">
                  <p className="font-bold text-[#FCD978]">
                    {isAr ? 'توزيع الطلبات حسب طريقة الدفع (تصوّر توضيحي)' : 'Payment split (concept preview)'}
                  </p>
                  {[
                    { label: isAr ? 'كاش' : 'Cash', pct: 57, color: '#22C55E' },
                    { label: 'InstaPay', pct: 23, color: '#A78BFA' },
                    { label: isAr ? 'فيزا / بطاقة' : 'Card', pct: 20, color: '#38BDF8' },
                  ].map((row) => (
                    <div key={row.label} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold">
                        <span className="text-white">{row.label}</span>
                        <span className="text-[#CBD5E1] tabular-nums">{row.pct}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Staff PIN Control */}
              <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/12 bg-[#06152F] p-4 lg:col-span-5">
                <div>
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#FCD978]">
                    <Users className="h-4 w-4" aria-hidden="true" />
                    <span>{isAr ? 'جرّب تفعيل/إيقاف صلاحية PIN' : 'Try toggling staff PIN access'}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#CBD5E1]/80">
                    {isAr
                      ? 'كل تعديل أسعار أو إلغاء أو مرتجع يتسجّل باسم الموظف.'
                      : 'Every price edit or void is logged under the staff member.'}
                  </p>

                  <div className="mt-3 space-y-2">
                    {staff.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#020D1E] px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-extrabold text-white">
                            {isAr ? m.nameAr : m.nameEn}
                          </p>
                          <p className="text-[10.5px] font-semibold text-[#FCD978]">
                            {isAr ? m.roleAr : m.roleEn}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleStaffPin(m.id)}
                          data-testid={`ops-pin-toggle-${m.id}`}
                          className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[10.5px] font-bold transition-colors ${
                            m.pinActive
                              ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-200 hover:bg-rose-500/30'
                          }`}
                        >
                          {m.pinActive ? (
                            <Unlock className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <Lock className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>{m.pinActive ? (isAr ? 'مفعّل' : 'Active') : isAr ? 'موقوف' : 'Paused'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => markVisit('cashier')}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#DBA434] px-4 text-xs font-black text-[#020D1E] transition-transform active:scale-[0.98]"
                >
                  <span>{isAr ? 'انتقل لشاشة الكاشير' : 'Go to Cashier POS'}</span>
                  <ArrowIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* 02 · CASHIER POS */}
          {activeId === 'cashier' && (
            <div data-testid="ops-stage-cashier" className="grid gap-5 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <p className="text-[11px] font-bold text-[#FCD978]">
                      {isAr ? '02 · شاشة الكاشير السريعة (POS)' : '02 · Fast Cashier POS'}
                    </p>
                    <h3 className="text-lg font-extrabold text-white">
                      {isAr ? 'الطلب جاهز بالإضافات — تأكيد بضغطة واحدة' : 'Structured ticket — confirm in one tap'}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10.5px] font-bold text-emerald-300">
                    <WifiOff className="h-3 w-3" aria-hidden="true" />
                    {isAr ? 'يعمل بدون إنترنت' : 'Works offline'}
                  </span>
                </div>

                <div className="rounded-xl border border-[#DBA434]/35 bg-[#06152F] p-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-black text-white tabular-nums">
                      {isAr ? 'الطلب #1054 · صالة طاولة 1' : 'Order #1054 · Table 1'}
                    </span>
                    <span className="rounded-md bg-[#DBA434]/20 px-2 py-0.5 text-[10px] font-bold text-[#FCD978]">
                      {sentOrder1054 ? (isAr ? 'تم الإرسال للمطبخ' : 'Sent to kitchen') : isAr ? 'جاري الإعداد' : 'Draft'}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2">
                    {CASHIER_DRAFT_ITEMS.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start justify-between gap-3 rounded-lg border border-white/10 bg-[#020D1E] p-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-white">
                            <span className="text-[#FCD978] tabular-nums">{item.qty}</span>{' '}
                            {isAr ? item.nameAr : item.nameEn}
                          </p>
                          {(item.noteAr || item.noteEn) && (
                            <p className="mt-0.5 text-[10.5px] text-amber-200/90">
                              + {isAr ? item.noteAr : item.noteEn}
                            </p>
                          )}
                        </div>
                        <span className="shrink-0 font-black text-[#FCD978] tabular-nums">
                          {item.price} {isAr ? 'ج' : 'EGP'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
                    <span className="font-semibold text-[#CBD5E1]">
                      {isAr ? 'الإجمالي (مثال قبل الضريبة: 914 ج)' : 'Demo total (subtotal 914 EGP)'}
                    </span>
                    <span className="text-base font-black text-white tabular-nums">
                      1,041.96 {isAr ? 'ج' : 'EGP'}
                    </span>
                  </div>
                </div>

                {/* Keyboard shortcuts chips */}
                <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold text-[#CBD5E1]">
                  {(isAr
                    ? ['F2 بحث', 'F8 دفع', 'F9 تعليق', 'Esc إغلاق']
                    : ['F2 Search', 'F8 Pay', 'F9 Hold', 'Esc Close']
                  ).map((shortcut) => (
                    <span
                      key={shortcut}
                      className="rounded-md border border-white/15 bg-white/5 px-2 py-1"
                    >
                      {shortcut}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/12 bg-[#06152F] p-4 lg:col-span-5">
                <ul className="space-y-2.5 text-xs leading-relaxed text-[#E6EBF0] sm:text-sm">
                  {[
                    isAr ? 'تقليل أخطاء الكتابة وقت الذروة والطلبات الكبيرة' : 'Eliminate peak-hour re-typing mistakes',
                    isAr ? 'فصل واضح بين الصالة والتيك أواي والدليفري' : 'Clear separation for Dine-in, Takeaway & Delivery',
                    isAr ? 'تمرير فوري للمطبخ بالإضافات والملاحظات' : 'Instant handoff to Kitchen with modifiers intact',
                  ].map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#074C40] text-[#FCD978]">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2">
                  <button
                    type="button"
                    data-testid="ops-send-to-kitchen-btn"
                    onClick={handleSendOrderToKitchen}
                    className="smh-btn-glow smh-btn-primary inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-black text-[#020D1E] transition-transform active:scale-[0.98]"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {sentOrder1054
                        ? isAr ? 'افتح شاشة المطبخ لمتابعة #1054' : 'View #1054 on Kitchen KDS'
                        : isAr ? 'أرسل #1054 للمطبخ الآن' : 'Send #1054 to Kitchen'}
                    </span>
                  </button>
                  <p className="text-center text-[10.5px] text-[#94A3B8]">
                    {isAr
                      ? 'اضغط وشوف الطلب ينتقل فوراً للمحطة 03 (شاشة المطبخ)'
                      : 'Tap to watch the ticket land instantly on Stage 03'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 03 · KITCHEN KDS (Responsive Kanban + Mobile Column Switcher) */}
          {activeId === 'kitchen' && (
            <div data-testid="ops-stage-kitchen" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <p className="text-[11px] font-bold text-[#FCD978]">
                    {isAr ? '03 · شاشة المطبخ (KDS)' : '03 · Kitchen Display (KDS)'}
                  </p>
                  <h3 className="text-lg font-extrabold text-white">
                    {isAr ? 'الشيف يشوف المطلوب فقط وبخط واضح' : 'Chefs see only prioritized active prep tickets'}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/40 bg-rose-500/15 px-2.5 py-1 text-[10.5px] font-bold text-rose-200">
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  {isAr ? 'تنبيه تأخير تلقائي بعد 15 د' : 'Auto late alert after 15m'}
                </span>
              </div>

              {/* Mobile KDS Column Switcher */}
              <div className="grid grid-cols-3 gap-1.5 md:hidden">
                {[
                  { key: 'new' as KdsStatus, label: isAr ? `جديد (${newTickets.length})` : `New (${newTickets.length})` },
                  { key: 'prep' as KdsStatus, label: isAr ? `تحضير (${prepTickets.length})` : `Prep (${prepTickets.length})` },
                  { key: 'ready' as KdsStatus, label: isAr ? `جاهز (${readyTickets.length})` : `Ready (${readyTickets.length})` },
                ].map((col) => (
                  <button
                    key={col.key}
                    type="button"
                    onClick={() => setKdsMobileFilter(col.key)}
                    className={`min-h-[38px] cursor-pointer rounded-xl border text-[11px] font-extrabold tabular-nums transition-colors ${
                      kdsMobileFilter === col.key
                        ? 'border-[#DBA434] bg-[#DBA434] text-[#020D1E]'
                        : 'border-white/15 bg-[#06152F] text-[#CBD5E1]'
                    }`}
                  >
                    {col.label}
                  </button>
                ))}
              </div>

              {/* 3-Column Kanban (Single filtered column on Mobile, all 3 side-by-side on Desktop) */}
              <div className="grid gap-3 md:grid-cols-3">
                {[
                  { key: 'new' as KdsStatus, title: isAr ? 'طلبات جديدة' : 'New Tickets', list: newTickets, dot: 'bg-sky-400' },
                  { key: 'prep' as KdsStatus, title: isAr ? 'جاري التحضير' : 'In Prep', list: prepTickets, dot: 'bg-amber-400' },
                  { key: 'ready' as KdsStatus, title: isAr ? 'جاهز للتسليم' : 'Ready', list: readyTickets, dot: 'bg-emerald-400' },
                ].map((col) => (
                  <div
                    key={col.key}
                    className={`space-y-2.5 rounded-xl border border-white/10 bg-[#041024] p-3 ${
                      kdsMobileFilter === col.key ? 'block' : 'hidden md:block'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white">
                        <span className={`h-2 w-2 rounded-full ${col.dot}`} aria-hidden="true" />
                        <span>{col.title}</span>
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-[#CBD5E1] tabular-nums">
                        {col.list.length}
                      </span>
                    </div>
                    {col.list.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-white/10 px-3 py-6 text-center text-[11px] text-[#94A3B8]">
                        {isAr ? 'لا توجد طلبات في هذا العمود' : 'No tickets here'}
                      </p>
                    ) : (
                      col.list.map(renderTicketCard)
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Honesty Note + Conversion CTA (Elevates when cycle completed!) */}
          <div
            className={`mt-5 flex flex-col items-start justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center ${
              completedCycle
                ? 'border-emerald-400/50 bg-[#052E23]'
                : 'border-white/12 bg-[#06152F]/75'
            }`}
          >
            <p className="text-xs leading-relaxed text-[#E6EBF0]">
              {completedCycle
                ? isAr
                  ? '✓ ممتاز! شفت بنفسك إزاي الطلب بيتحرك من المدير ← الكاشير ← المطبخ بدون ورقة ضايعة. نقدر نفصّل نفس النظام باسم مطعمك.'
                  : '✓ Nice! You just walked an order from Manager → Cashier → Kitchen without paper chaos.'
                : isAr
                  ? 'ملاحظة شفافية: هذه محاكاة تفاعلية لتدفق نظام وقيد (WAQID POS) — تُخصَّص الصلاحيات والشاشات بعد جلسة فهم لمكانك.'
                  : 'Honest note: this is an interactive workflow simulation inspired by WAQID POS — scoped after a discovery call.'}
            </p>
            <a
              href={buildSmhWhatsAppUrl(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="smh-btn-glow inline-flex min-h-[42px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#074C40] px-5 text-xs font-extrabold text-white transition-colors hover:bg-[#0A6253] sm:w-auto"
            >
              <MessageCircle className="h-4 w-4 text-[#FCD978]" aria-hidden="true" />
              <span>
                {isAr ? 'ناقش نظام مطعمك على واتساب' : 'Discuss on WhatsApp'}
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
