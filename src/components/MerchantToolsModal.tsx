import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Plus,
  Printer,
  QrCode,
  RotateCcw,
  Save,
  Settings2,
  Trash2,
  X,
} from 'lucide-react';
import QRCode from 'qrcode';
import type { AppConfig, TemplateLayout } from '../types';
import {
  addMerchantItem,
  applyMerchantBusinessPatch,
  applyMerchantItemPatch,
  buildQrTargetUrl,
  removeMerchantItem,
  serializeConfigForDownload,
} from '../../js/merchant.js';
import { copyTextSafely } from '../../js/whatsapp.js';

export type MerchantTab = 'qr' | 'menu';

interface MerchantToolsModalProps {
  isOpen: boolean;
  initialTab: MerchantTab;
  config: AppConfig;
  layout?: TemplateLayout;
  hasLocalOverride: boolean;
  onClose: () => void;
  onApplyConfig: (next: AppConfig, persistLocally?: boolean) => void;
  onResetConfig: () => void;
}

export function MerchantToolsModal({
  isOpen,
  initialTab,
  config,
  layout = 'editorial',
  hasLocalOverride,
  onClose,
  onApplyConfig,
  onResetConfig,
}: MerchantToolsModalProps) {
  const [tab, setTab] = useState<MerchantTab>(initialTab);
  const [tableNumber, setTableNumber] = useState('1');
  const [tableLabel, setTableLabel] = useState('امسح الكود لتصفح المنيو والطلب');
  const [useBrandColor, setUseBrandColor] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Local draft config for instant editing without mutating parent prematurely
  const [draft, setDraft] = useState<AppConfig>(config);
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newCat, setNewCat] = useState(config.menu.categories[0]?.id || '');
  const [newDesc, setNewDesc] = useState('');
  const [savedFeedback, setSavedFeedback] = useState('');

  const isStreet = layout === 'street-bold';

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(config);
    setNewCat(config.menu.categories[0]?.id || '');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, config, onClose]);

  const baseUrl =
    typeof window !== 'undefined' ? window.location.origin + window.location.pathname : 'https://example.com/';
  const searchParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const specList = (searchParams?.get('specialties') || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const targetUrl = buildQrTargetUrl(baseUrl, {
    demo: searchParams?.get('demo') || undefined,
    specialties: specList.length > 0 ? specList : undefined,
    venue: searchParams?.get('venue') || undefined,
    brand: searchParams?.get('brand') || undefined,
    theme: searchParams?.get('theme') || undefined,
    table: tableNumber.trim(),
    source: tableNumber.trim() ? 'qr_table' : 'qr_menu',
  });

  // Resolve real computed color for QR rendering
  useEffect(() => {
    if (!isOpen || tab !== 'qr') return;
    let cancelled = false;
    let darkHex = '#111111';
    if (useBrandColor && typeof document !== 'undefined') {
      const resolved = getComputedStyle(document.documentElement)
        .getPropertyValue('--t-accent')
        .trim();
      if (/^#[0-9a-fA-F]{3,8}$/.test(resolved)) {
        darkHex = resolved;
      }
    }

    QRCode.toDataURL(targetUrl, {
      width: 520,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: darkHex,
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, tab, targetUrl, useBrandColor]);

  if (!isOpen) return null;

  const showFeedback = (msg: string) => {
    setSavedFeedback(msg);
    setTimeout(() => setSavedFeedback(''), 2200);
  };

  const handleCopyUrl = async () => {
    const ok = await copyTextSafely(targetUrl);
    if (ok) {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    }
  };

  const handleDownloadQrPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `qr-${config.business.latinName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'menu'}${tableNumber.trim() ? `-table-${tableNumber.trim()}` : ''}.png`;
    link.click();
  };

  const handleDownloadConfig = () => {
    const json = serializeConfigForDownload(draft);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'config.json';
    link.click();
    URL.revokeObjectURL(url);
    showFeedback('تم تحميل ملف config.json الجاهز للرفع');
  };

  const handleAddItem = () => {
    if (!newName.trim() || !newPrice.trim()) return;
    const parsedPrice = Number(newPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) return;
    setDraft((prev) =>
      addMerchantItem(prev, {
        name: newName,
        price: parsedPrice,
        categoryId: newCat,
        desc: newDesc,
      })
    );
    setNewName('');
    setNewPrice('');
    setNewDesc('');
    showFeedback('تم إضافة الصنف للمعاينة — اضغط حفظ للتطبيق');
  };

  return (
    <div
      className="anim-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-[3px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="أدوات صاحب النشاط: QR ولوحة تعديل المنيو"
      onClick={onClose}
    >
      <div
        className={`anim-sheet-up flex max-h-[92dvh] w-full flex-col overflow-hidden border sm:max-w-3xl ${
          isStreet ? 'layout-street-card' : 'shadow-2xl'
        }`}
        style={{
          backgroundColor: 'var(--t-surface)',
          borderColor: 'var(--t-line)',
          borderRadius: isStreet ? '0px' : 'var(--t-radius-card)',
          color: 'var(--t-ink)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className="flex shrink-0 items-center justify-between gap-3 border-b px-5 py-4"
          style={{ borderColor: 'var(--t-line)' }}
        >
          <div className="min-w-0">
            <h2 className="font-display text-xl font-bold leading-snug" style={{ color: 'var(--t-ink)' }}>
              أدوات صاحب النشاط
            </h2>
            <p className="text-xs" style={{ color: 'var(--t-ink-muted)' }}>
              كود QR جاهز للطباعة + تعديل فوري للمنيو والأسعار بدون كود
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="tactile flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border"
            style={{
              borderColor: 'var(--t-line)',
              color: 'var(--t-ink)',
              borderRadius: 'var(--t-radius-button)',
            }}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div
          className="grid shrink-0 grid-cols-2 border-b p-2"
          style={{
            backgroundColor: 'var(--t-bg)',
            borderColor: 'var(--t-line)',
          }}
        >
          <button
            type="button"
            onClick={() => setTab('qr')}
            className="tactile inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 text-sm font-bold"
            style={{
              backgroundColor: tab === 'qr' ? 'var(--t-accent)' : 'transparent',
              color: tab === 'qr' ? 'var(--t-accent-ink)' : 'var(--t-ink-muted)',
              borderRadius: 'var(--t-radius-button)',
            }}
          >
            <QrCode className="h-4 w-4" aria-hidden="true" />
            <span>كود QR للطاولات</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('menu')}
            className="tactile inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 text-sm font-bold"
            style={{
              backgroundColor: tab === 'menu' ? 'var(--t-accent)' : 'transparent',
              color: tab === 'menu' ? 'var(--t-accent-ink)' : 'var(--t-ink-muted)',
              borderRadius: 'var(--t-radius-button)',
            }}
          >
            <Settings2 className="h-4 w-4" aria-hidden="true" />
            <span>لوحة تعديل المنيو</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'qr' ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              {/* Printable Table Tent Card */}
              <div className="md:col-span-5">
                <div
                  id="qr-print-area"
                  className="mx-auto flex max-w-[270px] flex-col items-center border-2 bg-white p-5 text-center text-[#18130d] shadow-md"
                  style={{
                    borderColor: useBrandColor ? 'var(--t-accent)' : '#18130d',
                    borderRadius: isStreet ? '0px' : '16px',
                  }}
                >
                  <span className="font-display text-2xl font-bold leading-tight">
                    {config.business.name}
                  </span>
                  {tableNumber.trim() && (
                    <span
                      className="mt-1.5 inline-block px-3 py-0.5 text-xs font-extrabold text-white"
                      style={{
                        backgroundColor: useBrandColor ? 'var(--t-accent)' : '#18130d',
                        borderRadius: '9999px',
                      }}
                    >
                      طاولة {tableNumber.trim()}
                    </span>
                  )}

                  <div className="mt-3 flex h-48 w-48 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-white p-2">
                    {qrDataUrl ? (
                      <img src={qrDataUrl} alt={`QR Code ${config.business.name}`} className="h-full w-full object-contain" />
                    ) : (
                      <QrCode className="h-12 w-12 opacity-20" aria-hidden="true" />
                    )}
                  </div>

                  <p className="mt-3 text-xs font-bold leading-relaxed text-[#3a332b]">
                    {tableLabel || 'امسح الكود لتصفح المنيو والطلب'}
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-[#6f665c]">
                    {config.business.city} · واتساب مباشر
                  </p>
                </div>
              </div>

              {/* QR Settings & Export Controls */}
              <div className="space-y-4 md:col-span-7">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <label htmlFor="qr-table-num" className="mb-1 block text-xs font-bold whitespace-nowrap">
                      رقم الطاولة (اختياري)
                    </label>
                    <input
                      id="qr-table-num"
                      type="text"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      placeholder="مثلاً: 5"
                      className="min-h-[42px] w-full border px-3 text-sm outline-none focus:border-[var(--t-accent)]"
                      style={{
                        backgroundColor: 'var(--t-bg)',
                        borderColor: 'var(--t-line)',
                        borderRadius: 'var(--t-radius-input)',
                      }}
                    />
                  </div>
                  <div className="sm:col-span-8">
                    <label htmlFor="qr-caption" className="mb-1 block text-xs font-bold">
                      نص الكارت
                    </label>
                    <input
                      id="qr-caption"
                      type="text"
                      value={tableLabel}
                      onChange={(e) => setTableLabel(e.target.value)}
                      className="min-h-[42px] w-full border px-3 text-sm outline-none focus:border-[var(--t-accent)]"
                      style={{
                        backgroundColor: 'var(--t-bg)',
                        borderColor: 'var(--t-line)',
                        borderRadius: 'var(--t-radius-input)',
                      }}
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={useBrandColor}
                    onChange={(e) => setUseBrandColor(e.target.checked)}
                    className="h-4 w-4 accent-[var(--t-accent)]"
                  />
                  <span>تلوين كود QR بلون البراند الأساسي</span>
                </label>

                <div
                  className="border p-3 text-xs"
                  style={{
                    backgroundColor: 'var(--t-bg)',
                    borderColor: 'var(--t-line)',
                    borderRadius: 'var(--t-radius-input)',
                  }}
                >
                  <p className="font-bold" style={{ color: 'var(--t-ink-muted)' }}>
                    الرابط داخل الكود (يفتح المنيو مباشرة + يتتبع مصدر الزيارة):
                  </p>
                  <p dir="ltr" className="mt-1 break-all font-mono text-[11px]" style={{ color: 'var(--t-accent)' }}>
                    {targetUrl}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadQrPng}
                    className="tactile col-span-2 inline-flex min-h-[46px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap px-4 text-sm font-bold"
                    style={{
                      backgroundColor: 'var(--t-accent)',
                      color: 'var(--t-accent-ink)',
                      borderRadius: isStreet ? '0px' : '12px',
                    }}
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>تحميل PNG عالي الجودة</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="tactile inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap border px-3 text-sm font-bold"
                    style={{
                      borderColor: 'var(--t-line)',
                      backgroundColor: 'var(--t-bg)',
                      borderRadius: isStreet ? '0px' : '12px',
                    }}
                  >
                    <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>طباعة كارت الطاولة</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="tactile inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap border px-3 text-sm font-semibold"
                    style={{
                      borderColor: 'var(--t-line)',
                      backgroundColor: 'var(--t-bg)',
                      borderRadius: isStreet ? '0px' : '12px',
                    }}
                  >
                    {copiedUrl ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />}
                    <span>{copiedUrl ? 'تم النسخ' : 'نسخ الرابط'}</span>
                  </button>
                </div>

                <p className="text-xs leading-relaxed" style={{ color: 'var(--t-ink-muted)' }}>
                  ميزة ذكية: استخدم نفس الكود الثابت (Static QR) لكل مطبوعاتك — طالما رابط الدومين ثابت، أي تعديل في الأسعار أو الأصناف بيظهر للعميل فوراً من غير إعادة طباعة!
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Quick Business Settings */}
              <div
                className="border p-4"
                style={{
                  backgroundColor: 'var(--t-bg)',
                  borderColor: 'var(--t-line)',
                  borderRadius: 'var(--t-radius-card)',
                }}
              >
                <h3 className="text-sm font-bold">بيانات النشاط الأساسية</h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-xs" style={{ color: 'var(--t-ink-muted)' }}>اسم النشاط</label>
                    <input
                      type="text"
                      value={draft.business.name}
                      onChange={(e) => setDraft((prev) => applyMerchantBusinessPatch(prev, { name: e.target.value }))}
                      className="min-h-[40px] w-full border px-2.5 text-sm outline-none focus:border-[var(--t-accent)]"
                      style={{ backgroundColor: 'var(--t-surface)', borderColor: 'var(--t-line)', borderRadius: 'var(--t-radius-input)' }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs" style={{ color: 'var(--t-ink-muted)' }}>رقم الواتساب</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={draft.business.whatsapp}
                      onChange={(e) => setDraft((prev) => applyMerchantBusinessPatch(prev, { whatsapp: e.target.value }))}
                      className="min-h-[40px] w-full border px-2.5 text-sm tabular-nums outline-none focus:border-[var(--t-accent)]"
                      style={{ backgroundColor: 'var(--t-surface)', borderColor: 'var(--t-line)', borderRadius: 'var(--t-radius-input)' }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs" style={{ color: 'var(--t-ink-muted)' }}>رسوم التوصيل ({draft.business.currencyLabel})</label>
                    <input
                      type="number"
                      min="0"
                      value={draft.delivery.fee}
                      onChange={(e) => setDraft((prev) => applyMerchantBusinessPatch(prev, { deliveryFee: Number(e.target.value) }))}
                      className="min-h-[40px] w-full border px-2.5 text-sm tabular-nums outline-none focus:border-[var(--t-accent)]"
                      style={{ backgroundColor: 'var(--t-surface)', borderColor: 'var(--t-line)', borderRadius: 'var(--t-radius-input)' }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs" style={{ color: 'var(--t-ink-muted)' }}>توصيل مجاني فوق</label>
                    <input
                      type="number"
                      min="0"
                      value={draft.delivery.freeOver}
                      onChange={(e) => setDraft((prev) => applyMerchantBusinessPatch(prev, { freeOver: Number(e.target.value) }))}
                      className="min-h-[40px] w-full border px-2.5 text-sm tabular-nums outline-none focus:border-[var(--t-accent)]"
                      style={{ backgroundColor: 'var(--t-surface)', borderColor: 'var(--t-line)', borderRadius: 'var(--t-radius-input)' }}
                    />
                  </div>
                </div>
              </div>

              {/* Add New Item */}
              <div
                className="border p-4"
                style={{
                  backgroundColor: 'var(--t-bg)',
                  borderColor: 'var(--t-line)',
                  borderRadius: 'var(--t-radius-card)',
                }}
              >
                <h3 className="text-sm font-bold">إضافة صنف جديد</h3>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="اسم الصنف"
                    className="min-h-[40px] border px-3 text-sm sm:col-span-4"
                    style={{ backgroundColor: 'var(--t-surface)', borderColor: 'var(--t-line)', borderRadius: 'var(--t-radius-input)' }}
                  />
                  <input
                    type="number"
                    min="0"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="السعر"
                    className="min-h-[40px] border px-3 text-sm tabular-nums sm:col-span-2"
                    style={{ backgroundColor: 'var(--t-surface)', borderColor: 'var(--t-line)', borderRadius: 'var(--t-radius-input)' }}
                  />
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value)}
                    className="min-h-[40px] border px-2.5 text-sm sm:col-span-3"
                    style={{ backgroundColor: 'var(--t-surface)', borderColor: 'var(--t-line)', borderRadius: 'var(--t-radius-input)' }}
                  >
                    {draft.menu.categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="tactile inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 px-3 text-sm font-bold sm:col-span-3"
                    style={{
                      backgroundColor: 'var(--t-accent)',
                      color: 'var(--t-accent-ink)',
                      borderRadius: 'var(--t-radius-button)',
                    }}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>إضافة للمنيو</span>
                  </button>
                  <input
                    type="text"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="وصف مختصر (اختياري)"
                    className="min-h-[40px] border px-3 text-sm sm:col-span-12"
                    style={{ backgroundColor: 'var(--t-surface)', borderColor: 'var(--t-line)', borderRadius: 'var(--t-radius-input)' }}
                  />
                </div>
              </div>

              {/* Existing Items List */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold">
                  أصناف المنيو ({draft.menu.items.length})
                </h3>
                {draft.menu.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-2.5 border p-3 sm:flex-row sm:items-center"
                    style={{
                      backgroundColor: 'var(--t-bg)',
                      borderColor: 'var(--t-line)',
                      borderRadius: 'var(--t-radius-input)',
                    }}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      {item.image && (
                        <img
                          src={item.image}
                          alt=""
                          className={`h-11 w-11 shrink-0 object-cover ${item.soldOut ? 'grayscale opacity-50' : ''}`}
                          style={{ borderRadius: 'var(--t-radius-button)' }}
                        />
                      )}
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          setDraft((prev) => applyMerchantItemPatch(prev, item.id, { name: e.target.value }))
                        }
                        aria-label={`اسم ${item.name}`}
                        className="min-h-[38px] min-w-0 flex-1 border px-2.5 text-sm font-semibold"
                        style={{ backgroundColor: 'var(--t-surface)', borderColor: 'var(--t-line)', borderRadius: 'var(--t-radius-input)' }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        value={item.price}
                        onChange={(e) =>
                          setDraft((prev) =>
                            applyMerchantItemPatch(prev, item.id, { price: Number(e.target.value) })
                          )
                        }
                        aria-label={`سعر ${item.name}`}
                        className="min-h-[38px] w-24 border px-2.5 text-sm font-bold tabular-nums"
                        style={{ backgroundColor: 'var(--t-surface)', borderColor: 'var(--t-line)', borderRadius: 'var(--t-radius-input)' }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) =>
                            applyMerchantItemPatch(prev, item.id, { soldOut: !item.soldOut })
                          )
                        }
                        className="tactile min-h-[38px] cursor-pointer border px-2.5 text-xs font-bold"
                        style={{
                          borderColor: item.soldOut ? 'var(--t-danger)' : 'var(--t-success)',
                          color: item.soldOut ? 'var(--t-danger)' : 'var(--t-success)',
                          backgroundColor: 'var(--t-surface)',
                          borderRadius: 'var(--t-radius-button)',
                        }}
                      >
                        {item.soldOut ? 'نفد' : 'متاح'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDraft((prev) => removeMerchantItem(prev, item.id))}
                        aria-label={`حذف ${item.name}`}
                        className="tactile flex h-[38px] w-[38px] cursor-pointer items-center justify-center border"
                        style={{
                          borderColor: 'var(--t-line)',
                          color: 'var(--t-danger)',
                          backgroundColor: 'var(--t-surface)',
                          borderRadius: 'var(--t-radius-button)',
                        }}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-xs leading-relaxed" style={{ color: 'var(--t-ink-muted)' }}>
                ملاحظة مهمة للشفافية: الحفظ هنا يعرض التعديلات فوراً على متصفحك كمعاينة عملية. لنشر الأسعار الجديدة لكل الزوار على الدومين، اضغط <strong>تحميل config.json</strong> واستبدل الملف على الاستضافة (أو اربطه بـ Google Sheet / Firebase عند تفعيل باقة الإدارة السحابية).
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer for Menu Tab */}
        {tab === 'menu' && (
          <div
            className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t px-5 py-3.5"
            style={{
              backgroundColor: 'var(--t-bg)',
              borderColor: 'var(--t-line)',
            }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onApplyConfig(draft, true);
                  showFeedback('تم حفظ المعاينة وتطبيقها على الصفحة ✓');
                }}
                className="tactile inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 px-4 text-sm font-bold"
                style={{
                  backgroundColor: 'var(--t-accent)',
                  color: 'var(--t-accent-ink)',
                  borderRadius: 'var(--t-radius-button)',
                }}
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>تطبيق وحفظ المعاينة</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadConfig}
                className="tactile inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 border px-3.5 text-sm font-semibold"
                style={{
                  borderColor: 'var(--t-line)',
                  backgroundColor: 'var(--t-surface)',
                  borderRadius: 'var(--t-radius-button)',
                }}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>تحميل config.json</span>
              </button>

              {hasLocalOverride && (
                <button
                  type="button"
                  onClick={() => {
                    onResetConfig();
                    showFeedback('تمت استعادة البيانات الأصلية');
                  }}
                  className="tactile inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 px-3 text-xs font-semibold"
                  style={{ color: 'var(--t-danger)' }}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>استعادة الأصل</span>
                </button>
              )}
            </div>

            {savedFeedback && (
              <span className="text-xs font-bold" style={{ color: 'var(--t-success)' }}>
                {savedFeedback}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
