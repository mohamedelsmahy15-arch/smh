import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileJson,
  Home,
  ImagePlus,
  Info,
  Layers,
  Palette,
  Plus,
  Printer,
  QrCode,
  RotateCcw,
  Save,
  Search,
  Settings2,
  Shuffle,
  Sparkles,
  Star,
  Store,
  Trash2,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import QRCode from 'qrcode';
import type { AppConfig } from '../types';
import {
  SMH_CATALOG,
  type SampleKey,
  type SmhCatalogGroup,
} from '../config/smhCatalog';
import {
  SMH_STYLE_FILTER_TABS,
  filterOrderedPresetsByMood,
  getFirstStyleForFilter,
  getFoodMoodFitHint,
  getLogoSurfaceFitHint,
  getNextUnseenStyleStep,
  getStyleFilterCounts,
  orderPresetEntries,
  type SmhStyleFilter,
} from '../config/smhStyleMeta';
import { computeDraftMenuDiff } from '../utils/smhMenuDiff';
import {
  addMerchantItem,
  applyMerchantBusinessPatch,
  applyMerchantItemPatch,
  applyMerchantSizePricePatch,
  buildDemoShareUrl,
  buildMerchantHubUrl,
  buildQrTargetUrl,
  computeMerchantStats,
  removeMerchantItem,
  serializeConfigForDownload,
  validateMerchantConfig,
} from '../../js/merchant.js';
import { buildChallengeShareUrl, getChallengeVocabulary } from '../../js/challenge.js';
import { copyTextSafely } from '../../js/whatsapp.js';
import { compressImageFileToDataUrl } from '../utils/imageUpload';
import { BrandLogoMark } from './BrandLogoMark';

export type SmhHubRole = 'agency' | 'merchant';
export type SmhHubTab = 'showcase' | 'overview' | 'brand' | 'menu' | 'qr';

interface SmhControlHubProps {
  isOpen: boolean;
  initialRole?: SmhHubRole;
  initialTab?: SmhHubTab;
  config: AppConfig;
  activeSample: SampleKey;
  activePreset: string;
  hasLocalOverride: boolean;
  onClose: () => void;
  onPreviewSample: (sample: SampleKey, themeKey?: string) => Promise<void> | void;
  onOpenSampleInMerchant?: (sample: SampleKey) => Promise<void> | void;
  onSwitchPreset: (preset: string) => void;
  seenPresetKeys?: string[];
  favoritePresetKeys?: string[];
  onToggleFavoritePreset?: (preset: string) => void;
  onResetSeenPresets?: () => void;
  onInspectMenuLive?: () => void;
  onApplyConfig: (next: AppConfig, persistLocally?: boolean) => boolean;
  onResetConfig: () => Promise<void> | void;
  challengeActive?: boolean;
  allowAgencySwitch?: boolean;
  onMenuSaved?: (itemName?: string, detail?: string, itemId?: string) => void;
  onQrAction?: () => void;
  onStartChallenge?: () => void;
  onRequestProject?: () => void;
  specialties?: string[];
  venue?: string;
  brand?: string | null;
}

const FILTER_TABS: Array<{ key: SmhCatalogGroup; label: string }> = [
  { key: 'all', label: 'الكل' },
  { key: 'food', label: 'مطاعم وكافيهات' },
  { key: 'booking', label: 'خدمات وحجوزات' },
  { key: 'retail', label: 'متاجر' },
];

export function SmhControlHub({
  isOpen,
  initialRole = 'agency',
  initialTab,
  config,
  activeSample,
  activePreset,
  hasLocalOverride,
  onClose,
  onPreviewSample,
  onOpenSampleInMerchant,
  onSwitchPreset,
  seenPresetKeys = [],
  favoritePresetKeys = [],
  onToggleFavoritePreset,
  onResetSeenPresets,
  onInspectMenuLive,
  onApplyConfig,
  onResetConfig,
  challengeActive = false,
  allowAgencySwitch = true,
  onMenuSaved,
  onQrAction,
  onStartChallenge,
  onRequestProject,
  specialties = [],
  venue,
  brand,
}: SmhControlHubProps) {
  const [role, setRole] = useState<SmhHubRole>(initialRole);
  const [tab, setTab] = useState<SmhHubTab>(
    initialTab || (initialRole === 'merchant' ? 'overview' : 'showcase')
  );

  // Showcase state
  const [catalogQuery, setCatalogQuery] = useState('');
  const [catalogGroup, setCatalogGroup] = useState<SmhCatalogGroup>('all');
  const [copiedKey, setCopiedKey] = useState<string>('');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [loadingKey, setLoadingKey] = useState<string>('');

  // Editable draft config
  const [draft, setDraft] = useState<AppConfig>(config);
  const [dirty, setDirty] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'ok' | 'warn' | 'err' } | null>(
    null
  );
  const [styleFilter, setStyleFilter] = useState<SmhStyleFilter>('recommended');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [lastAppliedMenuSummary, setLastAppliedMenuSummary] = useState<string>('');

  // Menu editor filters + collapsible add item form
  const [menuQuery, setMenuQuery] = useState('');
  const [menuCatFilter, setMenuCatFilter] = useState<string>('all');
  const [missingPhotoOnly, setMissingPhotoOnly] = useState(false);
  const [showAddItemForm, setShowAddItemForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newCat, setNewCat] = useState(config.menu.categories[0]?.id || '');
  const [newDesc, setNewDesc] = useState('');
  const [newImage, setNewImage] = useState('');
  const [uploadingTarget, setUploadingTarget] = useState<string>('');

  // QR Builder state
  const [tableNumber, setTableNumber] = useState('1');
  const [tableLabel, setTableLabel] = useState('امسح الكود لتصفح المنيو والطلب');
  const [qrSource, setQrSource] = useState<'qr_table' | 'qr_menu' | 'qr_flyer'>('qr_table');
  const [useBrandColor, setUseBrandColor] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedQrUrl, setCopiedQrUrl] = useState(false);
  const [showAdvancedBackup, setShowAdvancedBackup] = useState(false);

  // Config JSON Import state
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const heroUploadRef = useRef<HTMLInputElement | null>(null);
  const newItemUploadRef = useRef<HTMLInputElement | null>(null);
  const itemUploadRef = useRef<HTMLInputElement | null>(null);
  const pendingUploadItemIdRef = useRef<string | null>(null);

  const [importPreview, setImportPreview] = useState<{
    fileName: string;
    config: AppConfig;
  } | null>(null);
  const [importErrors, setImportErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setRole(initialRole);
    setTab(initialTab || (initialRole === 'merchant' ? 'overview' : 'showcase'));
  }, [isOpen, initialRole, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(config);
    setDirty(false);
    setNewCat(config.menu.categories[0]?.id || '');
    setMenuCatFilter('all');
    setShowAddItemForm(false);
    setShowAdvancedBackup(false);
    setImportPreview(null);
    setImportErrors([]);
    setTableLabel(getChallengeVocabulary(config.business.businessType, config.business.mode).qrDefaultLabel);
  }, [isOpen, config]);

  useEffect(() => {
    if (!isOpen) setLastAppliedMenuSummary('');
  }, [isOpen, activeSample]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const baseUrl =
    typeof window !== 'undefined'
      ? window.location.origin + window.location.pathname
      : 'https://smh-digital.example.com/';

  const draftThemeKey = activePreset || draft.theme?.preset;
  const draftPresetObj = draft.theme?.presets?.[draftThemeKey];
  const draftBackdropMode: 'dark' | 'light' =
    draftPresetObj?.mode === 'light' ? 'light' : 'dark';
  const stats = useMemo(() => computeMerchantStats(draft), [draft]);
  const orderedPresets = useMemo(
    () =>
      orderPresetEntries(
        Object.entries(draft.theme?.presets || {}),
        draft.business.businessType
      ),
    [draft.theme?.presets, draft.business.businessType]
  );
  const styleFilterCounts = useMemo(
    () => getStyleFilterCounts(orderedPresets),
    [orderedPresets]
  );
  const filteredPresets = useMemo(
    () =>
      showFavoritesOnly && favoritePresetKeys.length > 0
        ? orderedPresets.filter((p) => favoritePresetKeys.includes(p.key))
        : filterOrderedPresetsByMood(orderedPresets, styleFilter),
    [orderedPresets, styleFilter, showFavoritesOnly, favoritePresetKeys]
  );
  const seenPresetSet = useMemo(() => {
    const set = new Set(seenPresetKeys);
    if (draftThemeKey) set.add(draftThemeKey);
    return set;
  }, [seenPresetKeys, draftThemeKey]);
  const seenPresetCount = useMemo(
    () => orderedPresets.filter((p) => seenPresetSet.has(p.key)).length,
    [orderedPresets, seenPresetSet]
  );
  const nextStyleStep = useMemo(
    () => getNextUnseenStyleStep(orderedPresets, styleFilter, draftThemeKey, seenPresetSet),
    [orderedPresets, styleFilter, draftThemeKey, seenPresetSet]
  );
  const allStylesSeen = orderedPresets.length > 0 && seenPresetCount >= orderedPresets.length;
  const hubFoodMoodHint = getFoodMoodFitHint(draft.business.businessType, draftThemeKey);
  const hubLogoSurfaceHint = getLogoSurfaceFitHint(
    draft.business.logoSurface,
    draftBackdropMode,
    Boolean(draft.business.logo)
  );
  const draftMenuDiff = useMemo(
    () => computeDraftMenuDiff(config, draft),
    [config, draft]
  );
  const isBooking = draft.business.mode === 'booking';
  const nicheVocab = useMemo(
    () => getChallengeVocabulary(draft.business.businessType, draft.business.mode),
    [draft.business.businessType, draft.business.mode]
  );

  const targetQrUrl = useMemo(
    () =>
      buildQrTargetUrl(baseUrl, {
        demo: activeSample,
        theme: draftThemeKey,
        specialties: specialties.length > 0 ? specialties : undefined,
        venue: specialties.length > 0 ? venue : undefined,
        brand: brand || undefined,
        table: qrSource === 'qr_table' ? tableNumber.trim() : '',
        source: qrSource,
      }),
    [baseUrl, activeSample, draftThemeKey, specialties, venue, brand, qrSource, tableNumber]
  );

  useEffect(() => {
    if (!isOpen || tab !== 'qr') return;
    let cancelled = false;
    let darkHex = '#0f172a';
    if (useBrandColor && typeof document !== 'undefined') {
      const resolved =
        draft.theme?.presets?.[draftThemeKey]?.colors?.accent ||
        getComputedStyle(document.documentElement).getPropertyValue('--t-accent').trim();
      if (/^#[0-9a-fA-F]{3,8}$/.test(resolved)) {
        darkHex = resolved;
      }
    }

    QRCode.toDataURL(targetQrUrl, {
      width: 600,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: darkHex, light: '#ffffff' },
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
  }, [isOpen, tab, targetQrUrl, useBrandColor, draftThemeKey, draft.theme?.presets]);

  const filteredCatalog = useMemo(() => {
    const q = catalogQuery.trim().toLowerCase();
    return SMH_CATALOG.filter((item) => {
      if (catalogGroup !== 'all' && item.group !== catalogGroup) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.latinName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q)
      );
    });
  }, [catalogQuery, catalogGroup]);

  const filteredDraftItems = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    return draft.menu.items.filter((item) => {
      if (menuCatFilter !== 'all' && item.categoryId !== menuCatFilter) return false;
      if (missingPhotoOnly && String(item.image || '').trim()) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q);
    });
  }, [draft.menu.items, menuQuery, menuCatFilter, missingPhotoOnly]);

  if (!isOpen) return null;

  const notify = (text: string, tone: 'ok' | 'warn' | 'err' = 'ok') => {
    setFeedback({ text, tone });
    setTimeout(() => setFeedback(null), 3200);
  };

  const updateDraft = (updater: (prev: AppConfig) => AppConfig) => {
    setDraft((prev) => updater(prev));
    setDirty(true);
  };

  const handleSwitchRole = (nextRole: SmhHubRole) => {
    setRole(nextRole);
    if (nextRole === 'merchant' && tab === 'showcase') {
      setTab('overview');
    } else if (nextRole === 'agency' && tab === 'overview') {
      setTab('showcase');
    }
  };

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedKey(key);
      notify('تم نسخ الرابط بنجاح ✓', 'ok');
      setTimeout(() => setCopiedKey(''), 1800);
    }
  };

  const handlePreview = async (key: SampleKey, themeKey?: string) => {
    setLoadingKey(key);
    try {
      await onPreviewSample(key, themeKey);
    } finally {
      setLoadingKey('');
    }
  };

  const handleOpenClientView = async (key: SampleKey) => {
    if (key !== activeSample && onOpenSampleInMerchant) {
      setLoadingKey(`client-${key}`);
      try {
        await onOpenSampleInMerchant(key);
      } finally {
        setLoadingKey('');
      }
    }
    setRole('merchant');
    setTab('overview');
  };

  const handleSaveDraft = () => {
    const prevById = new Map(config.menu.items.map((item) => [item.id, item]));
    const modifiedItem = draft.menu.items.find((item) => {
      const prev = prevById.get(item.id);
      if (!prev) return true;
      return (
        prev.name !== item.name ||
        prev.price !== item.price ||
        prev.soldOut !== item.soldOut ||
        prev.desc !== item.desc ||
        prev.image !== item.image ||
        JSON.stringify(prev.sizes || []) !== JSON.stringify(item.sizes || [])
      );
    });
    const prevItem = modifiedItem ? prevById.get(modifiedItem.id) : undefined;
    const currencyLabel = draft.business.currencyLabel || 'ج';
    let modifiedDetail: string | undefined;
    if (modifiedItem && prevItem) {
      if (prevItem.price !== modifiedItem.price) {
        modifiedDetail = `${prevItem.price} ${currencyLabel} ← ${modifiedItem.price} ${currencyLabel}`;
      } else if (prevItem.soldOut !== modifiedItem.soldOut) {
        modifiedDetail = modifiedItem.soldOut ? 'اتغيّر إلى «نفد»' : 'اتغيّر إلى «متاح»';
      } else if (prevItem.image !== modifiedItem.image) {
        modifiedDetail = 'اتحدثت صورة الصنف';
      } else if (prevItem.name !== modifiedItem.name) {
        modifiedDetail = `${prevItem.name} ← ${modifiedItem.name}`;
      }
    } else if (modifiedItem && !prevItem) {
      modifiedDetail = 'صنف جديد اتضاف للمنيو';
    }
    const savedSummary = draftMenuDiff.primaryHeadline;
    const savedOk = onApplyConfig(draft, true);
    onMenuSaved?.(modifiedItem?.name, modifiedDetail, modifiedItem?.id);
    if (savedSummary) {
      setLastAppliedMenuSummary(savedSummary);
    }
    if (savedOk) {
      setDirty(false);
      notify('تم حفظ التعديلات وتطبيقها على محلك فوراً ✓', 'ok');
    } else {
      setDirty(false);
      notify(
        'اتطبّقت التعديلات مؤقتاً لكن مساحة المتصفح امتلأت بسبب حجم الصور — احفظ نسخة من تعديلاتك عشان ما تضيعش.',
        'warn'
      );
    }
  };

  const handleDownloadConfig = () => {
    const blob = new Blob([serializeConfigForDownload(draft)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `config-${activeSample}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`تم حفظ نسخة من تعديلات «${draft.business.name}» على جهازك ✓`, 'ok');
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    setImportPreview(null);
    setImportErrors([]);
    const reader = new FileReader();
    reader.onerror = () => {
      setImportErrors(['تعذر قراءة الملف من جهازك — حاول تختار الملف تاني.']);
    };
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const result = validateMerchantConfig(parsed);
        if (!result.valid || !result.config) {
          setImportErrors(result.errors);
          return;
        }
        setImportPreview({ fileName: file.name, config: result.config });
      } catch {
        setImportErrors(['الملف مش بصيغة JSON صحيحة — تأكد إنك اخترت ملف config.json الصحيح.']);
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleConfirmImport = () => {
    if (!importPreview) return;
    setDraft(importPreview.config);
    setDirty(false);
    const savedOk = onApplyConfig(importPreview.config, true);
    setImportPreview(null);
    if (savedOk) {
      notify('تم استيراد الملف وتحديث محلك بالكامل ✓', 'ok');
    } else {
      notify('تم استيراد الملف مؤقتاً (مساحة المتصفح ممتلئة جزئياً).', 'warn');
    }
  };

  const handleUploadHeroImage = async (file: File | undefined) => {
    if (!file) return;
    setUploadingTarget('hero');
    try {
      const { dataUrl, approxKb } = await compressImageFileToDataUrl(file, {
        maxDimension: 1200,
        quality: 0.78,
      });
      updateDraft((prev) => applyMerchantBusinessPatch(prev, { heroImage: dataUrl }));
      notify(`تم رفع صورة الواجهة (${approxKb} KB) — اضغط حفظ وتطبيق`, 'ok');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'تعذر رفع الصورة.', 'err');
    } finally {
      setUploadingTarget('');
    }
  };

  const handleUploadNewItemImage = async (file: File | undefined) => {
    if (!file) return;
    setUploadingTarget('new-item');
    try {
      const { dataUrl, approxKb } = await compressImageFileToDataUrl(file, {
        maxDimension: 800,
        quality: 0.78,
      });
      setNewImage(dataUrl);
      notify(`تم تجهيز صورة الصنف (${approxKb} KB)`, 'ok');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'تعذر رفع الصورة.', 'err');
    } finally {
      setUploadingTarget('');
    }
  };

  const handleUploadExistingItemImage = async (itemId: string, file: File | undefined) => {
    if (!file) return;
    setUploadingTarget(itemId);
    try {
      const { dataUrl, approxKb } = await compressImageFileToDataUrl(file, {
        maxDimension: 800,
        quality: 0.76,
      });
      updateDraft((prev) => applyMerchantItemPatch(prev, itemId, { image: dataUrl }));
      notify(`تم تحديث صورة الصنف (${approxKb} KB) — اضغط حفظ وتطبيق`, 'ok');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'تعذر رفع الصورة.', 'err');
    } finally {
      setUploadingTarget('');
    }
  };

  const handleAddDraftItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice.trim()) return;
    const priceNum = Number(newPrice);
    if (!Number.isFinite(priceNum) || priceNum < 0) return;
    updateDraft((prev) =>
      addMerchantItem(prev, {
        name: newName.trim(),
        price: priceNum,
        categoryId: newCat || prev.menu.categories[0]?.id || '',
        desc: newDesc.trim(),
        image: newImage.trim(),
      })
    );
    setNewName('');
    setNewPrice('');
    setNewDesc('');
    setNewImage('');
    setShowAddItemForm(false);
    notify('اتضاف الصنف للمسودة — اضغط «حفظ وتطبيق» عشان يظهر للعملاء', 'ok');
  };

  const handleSelectTheme = (presetKey: string) => {
    updateDraft((prev) => applyMerchantBusinessPatch(prev, { themePreset: presetKey }));
    onSwitchPreset(presetKey);
  };

  const handleStyleTabClick = (nextFilter: SmhStyleFilter) => {
    setStyleFilter(nextFilter);
    const targetKey = getFirstStyleForFilter(orderedPresets, nextFilter, seenPresetSet);
    if (targetKey && targetKey !== draftThemeKey) {
      handleSelectTheme(targetKey);
    }
  };

  const handleNextUnseenStyle = () => {
    if (nextStyleStep.completedAll) {
      onResetSeenPresets?.();
      setStyleFilter('recommended');
      const firstRec = orderedPresets.find((p) => p.key !== draftThemeKey)?.key;
      if (firstRec) handleSelectTheme(firstRec);
      return;
    }
    if (nextStyleStep.suggestedFilter !== styleFilter) {
      setStyleFilter(nextStyleStep.suggestedFilter);
    }
    handleSelectTheme(nextStyleStep.key);
  };

  const handleDownloadQrPng = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `smh-qr-${activeSample}${tableNumber.trim() ? `-t${tableNumber.trim()}` : ''}.png`;
    a.click();
    onQrAction?.();
  };

  const handleCopyQr = async () => {
    const ok = await copyTextSafely(targetQrUrl);
    if (ok) {
      setCopiedQrUrl(true);
      onQrAction?.();
      setTimeout(() => setCopiedQrUrl(false), 1800);
    }
  };

  const navItems: Array<{
    key: SmhHubTab;
    label: string;
    shortLabel: string;
    desc: string;
    icon: typeof Layers;
  }> =
    role === 'merchant'
      ? [
          { key: 'overview', label: 'ملخص نشاطي', shortLabel: 'ملخصي', desc: `حالة ${nicheVocab.menuShort} والخطوات`, icon: Home },
          { key: 'brand', label: 'النشاط والمظهر', shortLabel: 'المظهر', desc: 'الاسم والصور والألوان', icon: Store },
          { key: 'menu', label: `${nicheVocab.menuShort} والصور`, shortLabel: nicheVocab.menuShort, desc: nicheVocab.menuNavDesc, icon: Settings2 },
          { key: 'qr', label: 'كود QR', shortLabel: 'QR', desc: nicheVocab.qrNavDesc, icon: QrCode },
        ]
      : [
          { key: 'showcase', label: 'معرض المنتجات', shortLabel: 'المعرض', desc: '6 نماذج جاهزة للعرض', icon: Layers },
          { key: 'overview', label: 'ملخص النشاط', shortLabel: 'ملخص', desc: 'نظرة سريعة على النشاط', icon: Home },
          { key: 'brand', label: 'النشاط والمظهر', shortLabel: 'المظهر', desc: 'بيانات وصور الواجهة', icon: Store },
          { key: 'menu', label: `${nicheVocab.menuShort} والصور`, shortLabel: nicheVocab.menuShort, desc: nicheVocab.menuNavDesc, icon: Settings2 },
          { key: 'qr', label: 'QR والنسخة الاحتياطية', shortLabel: 'QR', desc: 'توليد QR والنسخ الاحتياطي', icon: QrCode },
        ];

  const resolveImageSrc = (src?: string) => {
    const clean = String(src || '').trim();
    if (!clean) return '';
    if (/^(data:|https?:\/\/|\/)/.test(clean)) return clean;
    return `/${clean}`;
  };

  const heroSrc = resolveImageSrc(draft.hero.image);
  const storeShareUrl = buildDemoShareUrl(baseUrl, activeSample, draftThemeKey, {
    specialties: specialties.length > 0 ? specialties : undefined,
    venue: specialties.length > 0 ? venue : undefined,
    brand: brand || undefined,
  });
  const merchantHubShareUrl = buildMerchantHubUrl(baseUrl, activeSample, 'merchant');

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label={role === 'merchant' ? `لوحة إدارة ${draft.business.name}` : 'لوحة تحكم ومعرض منتجات SMH'}
      className="fixed inset-0 z-50 flex flex-col bg-[#0f172a] text-slate-100"
    >
      {/* Hidden shared file inputs */}
      <input
        ref={heroUploadRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleUploadHeroImage(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={newItemUploadRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleUploadNewItemImage(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={itemUploadRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const itemId = pendingUploadItemIdRef.current;
          if (itemId) handleUploadExistingItemImage(itemId, e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          handleImportFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Executive Single-Row Top Bar (clean on 390px mobile without wrapping or mid-word clipping) */}
      <header className="flex h-[56px] shrink-0 items-center justify-between gap-2.5 border-b border-slate-800 bg-[#0b1220] px-3 sm:h-[64px] sm:gap-3 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e2c278]/35 bg-[#e2c278]/12 font-black tracking-tight text-[#e2c278] sm:h-10 sm:w-10">
            {role === 'merchant' ? (
              <Store className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
            ) : (
              'SMH'
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-sm font-bold text-white sm:text-base">
                {role === 'merchant'
                  ? `لوحة إدارة «${draft.business.name}»`
                  : 'لوحة العرض والتحكم'}
              </h1>
              {dirty && (
                <span className="hidden rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-300 sm:inline-flex whitespace-nowrap">
                  تعديلات غير محفوظة
                </span>
              )}
            </div>
            <p className="hidden truncate text-xs text-slate-400 sm:block">
              {role === 'merchant'
                ? `${draft.business.businessType} · عدّل بياناتك و${nicheVocab.menuShort} وصورك بسهولة`
                : `SMH Digital Solutions · النموذج النشط: ${draft.business.name}`}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* Role Switcher: SMH Team only (hidden in pure merchant view) */}
          {allowAgencySwitch && (
            <div
              className="hidden items-center rounded-xl border border-slate-700 bg-slate-900 p-1 md:flex"
              role="group"
              aria-label="تبديل وضع اللوحة"
            >
              <button
                type="button"
                onClick={() => handleSwitchRole('agency')}
                className={`min-h-[34px] cursor-pointer rounded-lg px-3 text-xs font-bold transition whitespace-nowrap ${
                  role === 'agency'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                فريق SMH
              </button>
              <button
                type="button"
                onClick={() => handleSwitchRole('merchant')}
                className={`min-h-[34px] cursor-pointer rounded-lg px-3 text-xs font-bold transition whitespace-nowrap ${
                  role === 'merchant'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                لوحة صاحب المحل
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/90 px-2.5 text-xs font-bold text-white transition hover:border-[#e2c278]/50 hover:bg-slate-800 sm:min-h-[40px] sm:px-3.5 sm:text-sm whitespace-nowrap"
          >
            <Eye className="h-3.5 w-3.5 text-[#e2c278] sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="sm:hidden">موقعك</span>
            <span className="hidden sm:inline">{role === 'merchant' ? 'شوف محلك الآن' : 'عرض الموقع'}</span>
            <X className="h-3.5 w-3.5 text-slate-400 sm:h-4 sm:w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Sidebar / Mobile Tab Bar */}
        <aside className="shrink-0 border-b border-slate-800 bg-[#11192c] lg:w-64 lg:border-b-0 lg:border-l">
          {/* Compact mobile role toggle (agency mode only) */}
          {allowAgencySwitch && (
            <div className="flex items-center gap-1.5 border-b border-slate-800/80 p-2 md:hidden">
              <button
                type="button"
                onClick={() => handleSwitchRole('agency')}
                className={`min-h-[36px] flex-1 cursor-pointer rounded-lg border text-xs font-bold transition whitespace-nowrap ${
                  role === 'agency'
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                    : 'border-slate-700 bg-slate-900/60 text-slate-400'
                }`}
              >
                فريق SMH
              </button>
              <button
                type="button"
                onClick={() => handleSwitchRole('merchant')}
                className={`min-h-[36px] flex-1 cursor-pointer rounded-lg border text-xs font-bold transition whitespace-nowrap ${
                  role === 'merchant'
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-700 bg-slate-900/60 text-slate-400'
                }`}
              >
                لوحة صاحب المحل
              </button>
            </div>
          )}

          <nav
            aria-label="أقسام لوحة التحكم"
            className={`grid gap-1 p-2 lg:flex lg:flex-col lg:gap-1.5 lg:p-4 ${
              navItems.length === 4 ? 'grid-cols-4' : 'grid-cols-5'
            }`}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              const accentClass =
                'border-[#e2c278]/45 bg-[#e2c278]/12 text-[#f3dfb0]';
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-1.5 py-2 text-center transition lg:w-full lg:flex-row lg:justify-start lg:gap-3 lg:px-3.5 lg:py-2.5 lg:text-right whitespace-nowrap ${
                    active
                      ? accentClass
                      : 'border-transparent bg-transparent text-slate-300 hover:border-slate-700/80 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[#e2c278]' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold sm:text-xs lg:hidden">
                      {item.shortLabel}
                    </div>
                    <div className="hidden text-sm font-bold lg:block">{item.label}</div>
                    <div className="hidden text-[11px] font-normal text-slate-400 lg:block">
                      {item.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Desktop Sidebar Summary */}
          <div className="hidden border-t border-slate-800 p-4 lg:block">
            <div className="rounded-xl border border-slate-700/80 bg-[#1e293b]/70 p-3.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-400">
                  {role === 'merchant' ? 'نشاطك الحالي' : 'المنتج المعروض'}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  نشط
                </span>
              </div>
              <p className="mt-1.5 text-base font-bold text-white">{draft.business.name}</p>
              <p className="text-xs text-slate-400">{draft.business.businessType}</p>

              <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-900/70 px-2.5 py-2 text-[11px]">
                <span className="text-slate-400">{nicheVocab.menuShort} المتاحة</span>
                <span dir="ltr" className="font-bold text-white tabular-nums">
                  {stats.availableItems} / {stats.totalItems}
                </span>
              </div>

              {hasLocalOverride && (
                <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
                  نسخة محلية معدّلة
                </p>
              )}

              <button
                type="button"
                onClick={() => handleCopy('sidebar-store', storeShareUrl)}
                className="mt-3 inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 px-3 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 whitespace-nowrap"
              >
                {copiedKey === 'sidebar-store' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>اتنسخ رابط الصفحة</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{`نسخ رابط ${nicheVocab.menuShort}`}</span>
                  </>
                )}
              </button>

              {role === 'merchant' && onRequestProject && (
                <button
                  type="button"
                  onClick={onRequestProject}
                  className="mt-2 inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#e2c278] px-3 text-xs font-bold text-[#111214] transition hover:bg-[#ecd08b] whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>اطلب تنفيذ موقعك من SMH</span>
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Scrollable Content */}
        <div
          className={`min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 ${
            challengeActive ? 'pb-32 sm:pb-28' : ''
          }`}
        >
          <div className="mx-auto max-w-6xl space-y-6">
            {/* Global Feedback Toast (suppressed on Menu tab when its inline applied banner already shows) */}
            {feedback && !(tab === 'menu' && feedback.tone === 'ok' && Boolean(lastAppliedMenuSummary)) && (
              <div
                role="status"
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold sm:px-4 sm:py-3 sm:text-sm ${
                  feedback.tone === 'err'
                    ? 'border-red-500/40 bg-red-500/15 text-red-200'
                    : feedback.tone === 'warn'
                      ? 'border-amber-500/40 bg-amber-500/15 text-amber-200'
                      : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                }`}
              >
                {feedback.tone === 'err' ? (
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Persistent Unsaved Changes Bar (ONLY on Overview — Brand & Menu already own a single Save bar!) */}
            {dirty && tab === 'overview' && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e2c278]/40 bg-[#e2c278]/10 px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#f3dfb0] sm:text-sm">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#e2c278]" aria-hidden="true" />
                  <span>عندك تعديلات لسه ما اتحفظتش — اضغط حفظ عشان تظهر في موقعك فوراً</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#e2c278] px-4 text-xs font-bold text-[#111214] hover:bg-[#ecd08b] whitespace-nowrap"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>حفظ وتطبيق</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(config);
                      setDirty(false);
                      notify('تم إلغاء التعديلات غير المحفوظة', 'warn');
                    }}
                    className="min-h-[38px] cursor-pointer rounded-xl border border-slate-600 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                  >
                    تراجع
                  </button>
                </div>
              </div>
            )}

            {/* ==================== SHOWCASE TAB (Agency Only) ==================== */}
            {tab === 'showcase' && role === 'agency' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-amber-200">
                      معرض منتجات SMH التجريبية — تقدر تفتح لأي عميل «لوحته الخاصة»
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-amber-100/80 sm:text-sm">
                      كل نموذج هنا مستقل تماماً. دوس <strong>لوحة العميل</strong> عشان تشوف الشكل اللي صاحب المطعم هيشوفه (محله هو بس بدون باقي النماذج)، أو انسخ له رابط لوحته المباشر.
                    </p>
                  </div>
                  {onStartChallenge && (
                    <button
                      type="button"
                      onClick={onStartChallenge}
                      className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-[#e2c278] px-4 text-xs font-bold text-[#111214] shadow-sm transition hover:bg-[#ecd08b] whitespace-nowrap"
                    >
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>شغّل تحدي صاحب المطعم</span>
                    </button>
                  )}
                </div>

                {/* Search + Filter */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                    {FILTER_TABS.map((f) => {
                      const active = catalogGroup === f.key;
                      return (
                        <button
                          key={f.key}
                          type="button"
                          onClick={() => setCatalogGroup(f.key)}
                          className={`min-h-[40px] shrink-0 cursor-pointer rounded-xl border px-4 text-xs font-bold transition whitespace-nowrap ${
                            active
                              ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                              : 'border-slate-700 bg-[#1e293b] text-slate-300 hover:text-white'
                          }`}
                        >
                          {f.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative w-full sm:w-72">
                    <Search
                      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={catalogQuery}
                      onChange={(e) => setCatalogQuery(e.target.value)}
                      placeholder="ابحث عن نموذج أو نشاط..."
                      className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-[#1e293b] pr-10 pl-4 text-sm text-white placeholder-slate-400 outline-none focus:border-[#e2c278]"
                    />
                  </div>
                </div>

                {/* Cards Grid */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {filteredCatalog.map((item) => {
                    const isCurrent = activeSample === item.key;
                    const imgFailed = imgErrors[item.key];
                    return (
                      <article
                        key={item.key}
                        className={`flex flex-col overflow-hidden rounded-2xl border bg-[#1e293b] transition ${
                          isCurrent
                            ? 'border-amber-500/70 ring-1 ring-amber-500/30'
                            : 'border-slate-700/80 hover:border-slate-500'
                        }`}
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                          {!imgFailed ? (
                            <img
                              src={`/${item.heroImage}`}
                              alt={`معاينة نموذج ${item.name}`}
                              loading="lazy"
                              decoding="async"
                              onError={() =>
                                setImgErrors((prev) => ({ ...prev, [item.key]: true }))
                              }
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-slate-900 text-slate-500">
                              <span className="text-lg font-bold">{item.name}</span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/90 via-transparent to-black/25" />

                          <div className="absolute top-3 right-3 flex items-center gap-1.5">
                            <span className="rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1 text-[11px] font-semibold text-slate-100">
                              {item.mode === 'booking' ? 'حجز مواعيد' : 'طلب واتساب'}
                            </span>
                            {isCurrent && (
                              <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-950/85 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                                مفتوح الآن
                              </span>
                            )}
                          </div>

                          <div className="absolute bottom-3 right-3 left-3">
                            <span
                              dir="ltr"
                              className="block truncate text-[10px] font-bold tracking-[0.16em] text-amber-300/90 uppercase"
                            >
                              {item.latinName}
                            </span>
                            <h3 className="text-lg font-bold leading-tight text-white">
                              {item.name}
                            </h3>
                            <p className="truncate text-xs text-slate-200/90">{item.category}</p>
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col p-4">
                          <p className="flex-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                            {item.tagline}
                          </p>

                          <div className="mt-4 grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              disabled={loadingKey === item.key}
                              onClick={() => handlePreview(item.key, item.defaultPreset)}
                              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 text-xs font-bold text-slate-950 transition hover:bg-amber-400 disabled:opacity-60 whitespace-nowrap"
                            >
                              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>{loadingKey === item.key ? 'تحميل...' : 'معاينة الموقع'}</span>
                            </button>
                            <button
                              type="button"
                              disabled={loadingKey === `client-${item.key}`}
                              onClick={() => handleOpenClientView(item.key)}
                              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-60 whitespace-nowrap"
                            >
                              <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>لوحة العميل</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(
                                  `demo-${item.key}`,
                                  buildDemoShareUrl(baseUrl, item.key, item.defaultPreset)
                                )
                              }
                              className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-2 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                            >
                              <Copy className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span>{copiedKey === `demo-${item.key}` ? 'اتنسخ' : 'رابط العرض'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(
                                  `hub-${item.key}`,
                                  buildMerchantHubUrl(baseUrl, item.key, 'merchant')
                                )
                              }
                              className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-2 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                            >
                              <Copy className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span>
                                {copiedKey === `hub-${item.key}` ? 'اتنسخ' : 'رابط لوحة العميل'}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(
                                  `challenge-${item.key}`,
                                  buildChallengeShareUrl(baseUrl, item.key)
                                )
                              }
                              className="col-span-2 inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#e2c278]/35 bg-[#e2c278]/10 px-3 text-[11px] font-bold text-[#e2c278] transition hover:bg-[#e2c278]/18 whitespace-nowrap"
                            >
                              {copiedKey === `challenge-${item.key}` ? (
                                <>
                                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>اتنسخ رابط التحدي الجاهز للإعلان!</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>نسخ رابط تحدي تفاعلي للعميل</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ==================== OVERVIEW TAB (Client Home) ==================== */}
            {tab === 'overview' && (
              <div className="space-y-6">
                {/* Shop Hero Identity Summary Card */}
                <section className="overflow-hidden rounded-2xl border border-slate-700/80 bg-[#1e293b]">
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    <div className="relative aspect-[16/9] bg-slate-900 md:col-span-5 md:aspect-auto md:min-h-[210px]">
                      {heroSrc ? (
                        <img
                          src={heroSrc}
                          alt={draft.business.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-500">
                          <ImagePlus className="h-10 w-10" aria-hidden="true" />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => heroUploadRef.current?.click()}
                        className="absolute bottom-3 right-3 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-slate-950/85 px-3 text-xs font-bold text-white backdrop-blur-sm hover:bg-slate-900"
                      >
                        <Upload className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                        <span>تغيير صورة الواجهة</span>
                      </button>
                    </div>

                    <div className="flex flex-col justify-between p-5 md:col-span-7">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                            جاهز للمعاينة
                          </span>
                          <span className="text-xs text-slate-400">{draft.business.city}</span>
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center gap-3">
                          {draft.business.logo && (
                            <BrandLogoMark
                              src={draft.business.logo}
                              alt={draft.business.name}
                              surface={draft.business.logoSurface}
                              backdropMode="dark"
                              size="header"
                            />
                          )}
                          <h2 className="text-2xl font-black text-white">
                            {draft.business.name}
                          </h2>
                        </div>
                        <p className="mt-1.5 text-sm text-slate-300">
                          {draft.hero.headline}
                        </p>
                        <p className="mt-2 text-xs text-slate-400">
                          واتساب الطلبات:{' '}
                          <span dir="ltr" className="font-mono text-slate-200">
                            {draft.business.whatsapp}
                          </span>{' '}
                          · {draft.business.workingHours.display}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={onClose}
                          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[#e2c278] px-5 text-sm font-bold text-[#111214] hover:bg-[#ecd08b] whitespace-nowrap"
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                          <span>شوف محلك الآن</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy('overview-store', storeShareUrl)}
                          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 text-xs font-bold text-white hover:bg-slate-700 sm:text-sm whitespace-nowrap"
                        >
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>{copiedKey === 'overview-store' ? 'اتنسخ الرابط!' : `نسخ رابط ${nicheVocab.menuShort}`}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy('overview-hub', merchantHubShareUrl)
                          }
                          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-slate-600 bg-slate-800/80 px-4 text-xs font-bold text-slate-200 hover:bg-slate-700 sm:text-sm whitespace-nowrap"
                        >
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {copiedKey === 'overview-hub' ? 'اتنسخ رابط لوحتك!' : 'نسخ رابط لوحة الإدارة'}
                          </span>
                        </button>
                        {onStartChallenge && (
                          <button
                            type="button"
                            onClick={onStartChallenge}
                            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[#e2c278]/40 bg-[#e2c278]/10 px-4 text-xs font-bold text-[#f3dfb0] hover:bg-[#e2c278]/18 sm:text-sm whitespace-nowrap"
                          >
                            <Sparkles className="h-4 w-4 text-[#e2c278]" aria-hidden="true" />
                            <span>ابدأ التحدي التفاعلي</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </section>

                {/* KPI Stats Grid */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                  <button
                    type="button"
                    onClick={() => {
                      setMissingPhotoOnly(false);
                      setTab('menu');
                    }}
                    className="cursor-pointer rounded-2xl border border-slate-700/80 bg-[#1e293b] p-4 text-right transition hover:border-emerald-500/50"
                  >
                    <p className="text-xs font-semibold text-slate-400">{nicheVocab.menuShort} المتاحة</p>
                    <p className="mt-2 text-3xl font-black text-emerald-400 tabular-nums">
                      {stats.availableItems}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">من إجمالي {stats.totalItems}</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMissingPhotoOnly(false);
                      setTab('menu');
                    }}
                    className="cursor-pointer rounded-2xl border border-slate-700/80 bg-[#1e293b] p-4 text-right transition hover:border-red-500/50"
                  >
                    <p className="text-xs font-semibold text-slate-400">أصناف خلصت (نفد)</p>
                    <p className="mt-2 text-3xl font-black text-amber-300 tabular-nums">
                      {stats.soldOutItems}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">تقدر تعيد تفعيلها بضغطة</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTab('menu')}
                    className="cursor-pointer rounded-2xl border border-slate-700/80 bg-[#1e293b] p-4 text-right transition hover:border-amber-500/50"
                  >
                    <p className="text-xs font-semibold text-slate-400">الأقسام</p>
                    <p className="mt-2 text-3xl font-black text-white tabular-nums">
                      {stats.totalCategories}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">تصنيفات جاهزة في المنيو</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMissingPhotoOnly(true);
                      setTab('menu');
                    }}
                    className="cursor-pointer rounded-2xl border border-slate-700/80 bg-[#1e293b] p-4 text-right transition hover:border-amber-500/50"
                  >
                    <p className="text-xs font-semibold text-slate-400">أصناف بدون صورة</p>
                    <p
                      className={`mt-2 text-3xl font-black tabular-nums ${
                        stats.itemsMissingImage > 0 ? 'text-amber-400' : 'text-emerald-400'
                      }`}
                    >
                      {stats.itemsMissingImage}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {stats.itemsMissingImage > 0 ? 'دوس عشان ترفع صورها' : 'كل الأصناف ليها صور ✓'}
                    </p>
                  </button>
                </div>

                {/* Simple 3-Step Friendly Onboarding Guide */}
                <section className="rounded-2xl border border-slate-700/80 bg-[#1e293b] p-5">
                  <h3 className="text-base font-bold text-white">إزاي تظبط موقعك في 3 خطوات بسيطة</h3>
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <button
                      type="button"
                      onClick={() => setTab('brand')}
                      className="cursor-pointer rounded-xl border border-slate-700 bg-slate-900/60 p-4 text-right transition hover:border-[#e2c278]/50"
                    >
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#e2c278]/18 text-xs font-black text-[#e2c278]">
                        1
                      </span>
                      <p className="mt-2 text-sm font-bold text-white">بيانات محلك والمظهر</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        عدّل الاسم والواتساب والمواعيد وارفع صورة الواجهة واختار الستايل اللي يليق ببراندك.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTab('menu')}
                      className="cursor-pointer rounded-xl border border-slate-700 bg-slate-900/60 p-4 text-right transition hover:border-[#e2c278]/50"
                    >
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#e2c278]/18 text-xs font-black text-[#e2c278]">
                        2
                      </span>
                      <p className="mt-2 text-sm font-bold text-white">المنيو والأسعار والصور</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        ضيف أو عدّل الأصناف، حدّث سعر كل مقاس، وارفع صور الأكل مباشرة من موبايلك.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTab('qr')}
                      className="cursor-pointer rounded-xl border border-slate-700 bg-slate-900/60 p-4 text-right transition hover:border-[#e2c278]/50"
                    >
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#e2c278]/18 text-xs font-black text-[#e2c278]">
                        3
                      </span>
                      <p className="mt-2 text-sm font-bold text-white">كود QR جاهز للطباعة</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        اطبع كارت الطاولة وحطّه على الترابيزات عشان الزبون يفتح المنيو ويطلب فوراً.
                      </p>
                    </button>
                  </div>
                </section>
              </div>
            )}

            {/* ==================== BRAND & APPEARANCE TAB ==================== */}
            {tab === 'brand' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700/80 bg-[#1e293b] p-4">
                  <div>
                    <h2 className="text-base font-bold text-white">تعديل بيانات ومظهر «{draft.business.name}»</h2>
                    <p className="text-xs text-slate-400">
                      كل التعديلات بتتجهز في المسودة وتظهر على الموقع فور ما تضغط «حفظ وتطبيق».
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[#e2c278] px-5 text-sm font-bold text-[#111214] hover:bg-[#ecd08b] whitespace-nowrap"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>حفظ وتطبيق</span>
                  </button>
                </div>

                {/* Smart Visual Style Studio */}
                {orderedPresets.length > 0 && (
                  <section
                    data-testid="hub-style-studio"
                    className="rounded-2xl border border-slate-700/80 bg-[#152036] p-4 sm:p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-2.5">
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e2c278]/35 bg-[#e2c278]/12 text-[#e2c278]">
                          <Palette className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-white sm:text-base">
                            استوديو الستايل والألوان الذكي
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-400">
                            مرتّبة بدون تكرار حسب نشاط «{draft.business.businessType}» ·{' '}
                            <span
                              data-testid="hub-style-progress"
                              className={allStylesSeen ? 'font-bold text-emerald-300 tabular-nums' : 'font-semibold text-slate-200 tabular-nums'}
                            >
                              {allStylesSeen
                                ? `شوفت كل الستايلات (${orderedPresets.length})`
                                : `شوفت ${seenPresetCount} من ${orderedPresets.length}`}
                            </span>
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextUnseenStyle}
                        data-testid="hub-next-style-btn"
                        className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition whitespace-nowrap ${
                          allStylesSeen
                            ? 'border-emerald-500/40 bg-emerald-500/14 text-emerald-300 hover:bg-emerald-500/22'
                            : 'border-[#e2c278]/40 bg-[#e2c278]/12 text-[#f3dfb0] hover:bg-[#e2c278]/20'
                        }`}
                      >
                        {allStylesSeen ? (
                          <>
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>إعادة الجولة من الأول</span>
                          </>
                        ) : (
                          <>
                            <Shuffle className="h-3.5 w-3.5 text-[#e2c278]" aria-hidden="true" />
                            <span>التالي (ستايل جديد)</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Logo Integration Live Preview Banner (shown when a logo is uploaded) */}
                    {draft.business.logo && (
                      <div
                        className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5"
                        style={{
                          backgroundColor: draftPresetObj?.colors?.bg || '#0b0e14',
                          borderColor: draftPresetObj?.colors?.line || 'rgba(255,255,255,0.12)',
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <BrandLogoMark
                            src={draft.business.logo}
                            alt={draft.business.name}
                            surface={draft.business.logoSurface}
                            backdropMode={draftBackdropMode}
                            size="hub"
                          />
                          <div>
                            <p
                              className="text-xs font-bold sm:text-sm"
                              style={{ color: draftPresetObj?.colors?.ink || '#f6f1ec' }}
                            >
                              شكل لوجو «{draft.business.name}» على الستايل الحالي
                            </p>
                            <p
                              className="mt-0.5 text-[11px]"
                              style={{ color: draftPresetObj?.colors?.inkMuted || '#bfb2a8' }}
                            >
                              {draft.business.logoSurface === 'transparent'
                                ? 'لوجو شفاف — مدمج بدون أي إطار'
                                : draft.business.logoSurface === 'dark' && draftBackdropMode === 'dark'
                                  ? 'خلفية داكنة — دمج سلس مع التصميم بدون مربع'
                                  : draft.business.logoSurface === 'light' && draftBackdropMode === 'light'
                                    ? 'خلفية فاتحة — دمج سلس مع التصميم'
                                    : 'تم وضع برواز أنيق يحافظ على وضوح ألوان اللوجو'}
                            </p>
                          </div>
                        </div>
                        <span
                          className="rounded-lg px-2.5 py-1 text-[11px] font-bold"
                          style={{
                            backgroundColor: draftPresetObj?.colors?.accent || '#e2c278',
                            color: draftPresetObj?.colors?.accentInk || '#111214',
                          }}
                        >
                          اللون الأساسي
                        </span>
                      </div>
                    )}

                    {/* Smart Disjoint Style Tabs + Favorites Shortlist */}
                    <div className="no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
                      {SMH_STYLE_FILTER_TABS.map((f) => {
                        const active = !showFavoritesOnly && styleFilter === f.key;
                        const count = styleFilterCounts[f.key];
                        if (f.key !== 'all' && f.key !== 'recommended' && count === 0) return null;
                        return (
                          <button
                            key={f.key}
                            type="button"
                            onClick={() => {
                              setShowFavoritesOnly(false);
                              handleStyleTabClick(f.key);
                            }}
                            className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition whitespace-nowrap ${
                              active
                                ? 'border-[#e2c278]/55 bg-[#e2c278]/16 text-[#f3dfb0]'
                                : 'border-slate-700/80 bg-slate-900/50 text-slate-300 hover:border-slate-500 hover:text-white'
                            }`}
                          >
                            <span>{f.label}</span>
                            <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                              {count}
                            </span>
                          </button>
                        );
                      })}
                      {favoritePresetKeys.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowFavoritesOnly((v) => !v)}
                          data-testid="hub-style-favorites-tab"
                          className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition whitespace-nowrap ${
                            showFavoritesOnly
                              ? 'border-[#e2c278] bg-[#e2c278]/22 text-[#f3dfb0]'
                              : 'border-[#e2c278]/35 bg-[#e2c278]/10 text-[#e2c278] hover:bg-[#e2c278]/16'
                          }`}
                        >
                          <Star className="h-3.5 w-3.5 fill-[#e2c278] text-[#e2c278]" aria-hidden="true" />
                          <span>المفضلة</span>
                          <span className="rounded-md bg-[#e2c278]/20 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                            {favoritePresetKeys.length}
                          </span>
                        </button>
                      )}
                    </div>

                    {hubFoodMoodHint && (
                      <p
                        data-testid="hub-food-mood-hint"
                        className="mt-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] font-semibold text-amber-200"
                      >
                        {hubFoodMoodHint}
                      </p>
                    )}
                    {hubLogoSurfaceHint && (
                      <p
                        data-testid="hub-logo-fit-hint"
                        className="mt-2 rounded-xl border border-[#e2c278]/30 bg-[#e2c278]/10 px-3 py-2 text-[11px] font-semibold text-[#f3dfb0]"
                      >
                        {hubLogoSurfaceHint}
                      </p>
                    )}

                    {/* Visual Swatch Mockup Cards Grid with Crisp Contrast + 1-Tap Shortlist Star */}
                    <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                      {filteredPresets.map(({ key, value: preset, recommended, shortTitle, shortUse, mood }) => {
                        const active = draftThemeKey === key;
                        const isSeen = seenPresetSet.has(key);
                        const isFav = favoritePresetKeys.includes(key);
                        const c = preset?.colors;
                        return (
                          <div
                            key={key}
                            className={`group relative flex flex-col overflow-hidden rounded-xl border transition ${
                              active
                                ? 'border-[#e2c278] bg-[#0b1220] ring-1 ring-[#e2c278]/50'
                                : isFav
                                  ? 'border-[#e2c278]/45 bg-[#0e1726]'
                                  : isSeen
                                    ? 'border-emerald-500/30 bg-[#0e1726] hover:border-slate-400'
                                    : 'border-slate-600/80 bg-[#0e1726] hover:border-[#e2c278]/55'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleSelectTheme(key)}
                              data-testid={`hub-style-card-${key}`}
                              className="flex flex-1 cursor-pointer flex-col text-right"
                            >
                              {/* Live Mini Site Swatch with clear outer boundary */}
                              <div
                                className="relative flex h-14 w-full flex-col justify-between border-b border-white/15 p-2.5"
                                style={{ backgroundColor: c?.bg || '#0d1016' }}
                                aria-hidden="true"
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span
                                    className="h-1.5 w-10 rounded-full"
                                    style={{ backgroundColor: c?.ink || '#fff', opacity: 0.9 }}
                                  />
                                  <span
                                    className="h-3 w-3 rounded-full border border-white/30"
                                    style={{ backgroundColor: c?.accent || '#e2c278' }}
                                  />
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className="h-4 flex-1 rounded-md border border-white/18"
                                    style={{ backgroundColor: c?.surface || '#191d24' }}
                                  />
                                  <span
                                    className="h-4 w-10 rounded-md"
                                    style={{ backgroundColor: c?.accent || '#e2c278' }}
                                  />
                                </div>
                                {active && (
                                  <span className="absolute top-1.5 left-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#e2c278] text-[#111214]">
                                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-1 flex-col gap-1 p-2.5 pl-8">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="truncate text-xs font-bold text-white">
                                    {shortTitle}
                                  </span>
                                  {active ? (
                                    <span className="shrink-0 text-[9.5px] font-bold text-[#f3dfb0]">
                                      مختار
                                    </span>
                                  ) : isSeen ? (
                                    <span className="shrink-0 text-[9.5px] font-semibold text-emerald-400">
                                      شوفته ✓
                                    </span>
                                  ) : recommended ? (
                                    <span className="shrink-0 text-[9.5px] font-bold text-[#e2c278]">
                                      {key === 'brand-auto' ? 'لوجوك' : 'مقترح'}
                                    </span>
                                  ) : (
                                    <span className="shrink-0 text-[9.5px] font-medium text-slate-400">
                                      {mood === 'light' ? 'فاتح' : 'داكن'}
                                    </span>
                                  )}
                                </div>
                                <p className="truncate text-[10.5px] text-slate-300">
                                  {shortUse || preset?.label || key}
                                </p>
                              </div>
                            </button>

                            {onToggleFavoritePreset && (
                              <button
                                type="button"
                                onClick={() => onToggleFavoritePreset(key)}
                                aria-pressed={isFav}
                                aria-label={isFav ? `إزالة ${shortTitle} من المفضلة` : `إضافة ${shortTitle} للمفضلة`}
                                className={`absolute bottom-2 left-2 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg transition ${
                                  isFav
                                    ? 'bg-[#e2c278]/20 text-[#e2c278]'
                                    : 'text-slate-400 hover:bg-white/10 hover:text-[#e2c278]'
                                }`}
                              >
                                <Star
                                  className={`h-3.5 w-3.5 ${isFav ? 'fill-[#e2c278] text-[#e2c278]' : ''}`}
                                  aria-hidden="true"
                                />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* Hero Cover Upload */}
                <section className="rounded-2xl border border-slate-700/80 bg-[#1e293b] p-5">
                  <h3 className="text-base font-bold text-white">صورة وعنوان الواجهة الرئيسية</h3>
                  <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                      <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-slate-700 bg-slate-900">
                        {heroSrc ? (
                          <img
                            src={heroSrc}
                            alt="معاينة صورة الواجهة"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-500">
                            <ImagePlus className="h-8 w-8" aria-hidden="true" />
                            <span className="text-xs">مفيش صورة واجهة حالياً</span>
                          </div>
                        )}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={uploadingTarget === 'hero'}
                          onClick={() => heroUploadRef.current?.click()}
                          className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#e2c278]/45 bg-[#e2c278]/12 px-3 text-xs font-bold text-[#f3dfb0] hover:bg-[#e2c278]/20 disabled:opacity-60 whitespace-nowrap"
                        >
                          <Upload className="h-4 w-4" aria-hidden="true" />
                          <span>{uploadingTarget === 'hero' ? 'جاري الضغط...' : 'رفع صورة من جهازك'}</span>
                        </button>
                        {draft.hero.image && (
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((prev) => applyMerchantBusinessPatch(prev, { heroImage: '' }))
                            }
                            className="min-h-[40px] cursor-pointer rounded-xl border border-slate-600 px-3 text-xs font-semibold text-slate-300 hover:border-red-500/50 hover:text-red-300"
                          >
                            إزالة
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4 lg:col-span-7">
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                          العنوان الكبير في أول الصفحة
                        </span>
                        <input
                          type="text"
                          value={draft.hero.headline}
                          onChange={(e) =>
                            updateDraft((prev) =>
                              applyMerchantBusinessPatch(prev, { heroHeadline: e.target.value })
                            )
                          }
                          className="min-h-[42px] w-full rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white outline-none focus:border-[#e2c278]"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                          الجملة التعريفية تحت العنوان
                        </span>
                        <textarea
                          rows={2}
                          value={draft.hero.subheadline}
                          onChange={(e) =>
                            updateDraft((prev) =>
                              applyMerchantBusinessPatch(prev, { heroSubheadline: e.target.value })
                            )
                          }
                          className="w-full rounded-xl border border-slate-600 bg-slate-900 p-3 text-sm text-white outline-none focus:border-[#e2c278]"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                          أو رابط صورة مباشرة (اختياري)
                        </span>
                        <input
                          type="text"
                          dir="ltr"
                          value={draft.hero.image?.startsWith('data:') ? '' : draft.hero.image || ''}
                          placeholder={
                            draft.hero.image?.startsWith('data:')
                              ? 'تم رفع صورة محلية مضغوطة ✓'
                              : 'https://... أو assets/menu/hero.webp'
                          }
                          onChange={(e) =>
                            updateDraft((prev) =>
                              applyMerchantBusinessPatch(prev, { heroImage: e.target.value })
                            )
                          }
                          className="min-h-[42px] w-full rounded-xl border border-slate-600 bg-slate-900 px-3 text-xs text-white placeholder-slate-400 outline-none focus:border-[#e2c278]"
                        />
                      </label>
                    </div>
                  </div>
                </section>

                {/* Business Contact & Delivery */}
                <section className="rounded-2xl border border-slate-700/80 bg-[#1e293b] p-5">
                  <h3 className="text-base font-bold text-white">بيانات التواصل والتوصيل</h3>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold text-slate-300">اسم المحل</span>
                      <input
                        type="text"
                        value={draft.business.name}
                        onChange={(e) =>
                          updateDraft((prev) =>
                            applyMerchantBusinessPatch(prev, { name: e.target.value })
                          )
                        }
                        className="min-h-[42px] w-full rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white outline-none focus:border-[#e2c278]"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                        الاسم بالإنجليزية (للكارت واللوجو)
                      </span>
                      <input
                        type="text"
                        dir="ltr"
                        value={draft.business.latinName}
                        onChange={(e) =>
                          updateDraft((prev) =>
                            applyMerchantBusinessPatch(prev, { latinName: e.target.value })
                          )
                        }
                        className="min-h-[42px] w-full rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white outline-none focus:border-[#e2c278]"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                        رقم واتساب الطلبات (بـ 20)
                      </span>
                      <input
                        type="tel"
                        dir="ltr"
                        value={draft.business.whatsapp}
                        onChange={(e) =>
                          updateDraft((prev) =>
                            applyMerchantBusinessPatch(prev, { whatsapp: e.target.value })
                          )
                        }
                        className="min-h-[42px] w-full rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white tabular-nums outline-none focus:border-[#e2c278]"
                      />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="mb-1.5 block text-xs font-semibold text-slate-300">العنوان</span>
                      <input
                        type="text"
                        value={draft.business.branchAddress}
                        onChange={(e) =>
                          updateDraft((prev) =>
                            applyMerchantBusinessPatch(prev, { branchAddress: e.target.value })
                          )
                        }
                        className="min-h-[42px] w-full rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white outline-none focus:border-[#e2c278]"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                        مواعيد العمل (النص المعروض)
                      </span>
                      <input
                        type="text"
                        value={draft.business.workingHours.display}
                        onChange={(e) =>
                          updateDraft((prev) =>
                            applyMerchantBusinessPatch(prev, {
                              workingHoursDisplay: e.target.value,
                            })
                          )
                        }
                        className="min-h-[42px] w-full rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white outline-none focus:border-[#e2c278]"
                      />
                    </label>

                    {!isBooking && (
                      <>
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                            سعر التوصيل الافتراضي ({draft.business.currencyLabel})
                          </span>
                          <input
                            type="number"
                            min={0}
                            value={draft.delivery.fee}
                            onChange={(e) =>
                              updateDraft((prev) =>
                                applyMerchantBusinessPatch(prev, {
                                  deliveryFee: Number(e.target.value),
                                })
                              )
                            }
                            className="min-h-[42px] w-full rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white tabular-nums outline-none focus:border-[#e2c278]"
                          />
                        </label>
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                            توصيل مجاني فوق
                          </span>
                          <input
                            type="number"
                            min={0}
                            value={draft.delivery.freeOver}
                            onChange={(e) =>
                              updateDraft((prev) =>
                                applyMerchantBusinessPatch(prev, {
                                  freeOver: Number(e.target.value),
                                })
                              )
                            }
                            className="min-h-[42px] w-full rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white tabular-nums outline-none focus:border-[#e2c278]"
                          />
                        </label>
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                            الحد الأدنى للطلب
                          </span>
                          <input
                            type="number"
                            min={0}
                            value={draft.delivery.minOrder}
                            onChange={(e) =>
                              updateDraft((prev) =>
                                applyMerchantBusinessPatch(prev, {
                                  minOrder: Number(e.target.value),
                                })
                              )
                            }
                            className="min-h-[42px] w-full rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white tabular-nums outline-none focus:border-[#e2c278]"
                          />
                        </label>
                      </>
                    )}
                  </div>
                </section>
              </div>
            )}

            {/* ==================== MENU & PHOTOS TAB ==================== */}
            {tab === 'menu' && (
              <div className="space-y-4 sm:space-y-5">
                {/* Compact Personalized Ownership Welcome Hero (keeps first dish & price visible on mobile!) */}
                <section
                  data-testid="hub-menu-welcome-hero"
                  className="rounded-2xl border border-slate-700/80 bg-[#152036] px-3.5 py-2.5 sm:px-5 sm:py-3.5"
                >
                  <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <h2 className="text-sm font-extrabold leading-snug text-white sm:text-lg">
                        {isBooking
                          ? `خدمات وأسعار «${draft.business.name}»`
                          : `منيو وأسعار «${draft.business.name}»`}
                      </h2>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-300 sm:text-xs">
                        {isBooking
                          ? 'عدّل أي سعر أو صورة — ويظهر لعملائك مباشرة بعد الحفظ.'
                          : 'منيوك الخاص — غيّر أي سعر أو صورة ويظهر لزبائنك فور الحفظ.'}
                      </p>
                      <p className="mt-1 text-[10.5px] font-medium text-slate-400 tabular-nums sm:text-[11px]">
                        <span>{stats.availableItems} متاح</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{stats.totalCategories} أقسام</span>
                        {stats.soldOutItems > 0 && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span className="text-amber-300">{stats.soldOutItems} نفد</span>
                          </>
                        )}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span
                          className={
                            draftMenuDiff.count > 0
                              ? 'font-bold text-[#f3dfb0]'
                              : lastAppliedMenuSummary
                                ? 'font-bold text-emerald-300'
                                : 'text-slate-400'
                          }
                        >
                          {draftMenuDiff.count > 0
                            ? `${draftMenuDiff.count} تعديل جاهز`
                            : lastAppliedMenuSummary
                              ? 'مطبّق ✓'
                              : 'جاهز للتعديل'}
                        </span>
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                      <button
                        type="button"
                        onClick={handleSaveDraft}
                        data-testid="hub-menu-save-btn"
                        className="inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#e2c278] px-3 text-xs font-bold text-[#111214] transition hover:bg-[#ecd08b] sm:min-h-[40px] sm:flex-none sm:px-4 sm:text-sm whitespace-nowrap"
                      >
                        <Save className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                        <span>
                          {draftMenuDiff.count > 0
                            ? `حفظ (${draftMenuDiff.count})`
                            : 'حفظ وتطبيق'}
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-expanded={showAddItemForm || draft.menu.items.length === 0}
                        onClick={() => setShowAddItemForm((v) => !v)}
                        className={`inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1 rounded-xl border px-3 text-xs font-semibold transition sm:min-h-[40px] sm:px-3.5 sm:text-sm whitespace-nowrap ${
                          showAddItemForm
                            ? 'border-[#e2c278]/45 bg-[#e2c278]/12 text-[#f3dfb0]'
                            : 'border-slate-600 bg-slate-800/90 text-slate-100 hover:border-slate-500 hover:bg-slate-800'
                        }`}
                      >
                        <Plus className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                        <span className="sm:hidden">صنف جديد</span>
                        <span className="hidden sm:inline">{isBooking ? 'إضافة خدمة' : 'إضافة صنف'}</span>
                      </button>

                      {onInspectMenuLive && (
                        <button
                          type="button"
                          onClick={onInspectMenuLive}
                          data-testid="hub-menu-view-live-btn"
                          className="hidden min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/70 px-3 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/40 hover:text-emerald-200 sm:inline-flex whitespace-nowrap"
                        >
                          <Eye className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                          <span>شوفها في موقعك</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Single Inline Pending Diff Banner */}
                  {draftMenuDiff.count > 0 && (
                    <div
                      data-testid="hub-menu-pending-diff"
                      className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e2c278]/35 bg-[#e2c278]/10 px-3 py-1.5 text-[11px] sm:text-xs"
                    >
                      <span className="font-bold text-[#f3dfb0] tabular-nums">
                        {draftMenuDiff.primaryHeadline}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(config);
                          setDirty(false);
                        }}
                        className="cursor-pointer text-[11px] font-semibold text-slate-300 underline decoration-slate-500 underline-offset-4 hover:text-white"
                      >
                        تراجع
                      </button>
                    </div>
                  )}

                  {/* Single Applied Confirmation Line with Direct Jump to Live Menu */}
                  {draftMenuDiff.count === 0 && lastAppliedMenuSummary && (
                    <div
                      data-testid="hub-menu-applied-banner"
                      className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3 py-1.5 text-[11px] sm:text-xs"
                    >
                      <span className="inline-flex min-w-0 items-center gap-1.5 font-bold text-emerald-200 tabular-nums">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                        <span className="truncate">اتطبّق: {lastAppliedMenuSummary}</span>
                      </span>
                      {onInspectMenuLive && (
                        <button
                          type="button"
                          onClick={onInspectMenuLive}
                          className="shrink-0 cursor-pointer font-bold text-emerald-300 underline decoration-emerald-400/60 underline-offset-4 hover:text-emerald-100 whitespace-nowrap"
                        >
                          شوفها الآن
                        </button>
                      )}
                    </div>
                  )}
                </section>

                {/* Collapsible Add Item Card (Hidden by default so existing dishes sit above the fold) */}
                {(showAddItemForm || draft.menu.items.length === 0) && (
                  <form
                    onSubmit={handleAddDraftItem}
                    className="rounded-2xl border border-[#e2c278]/30 bg-[#1e293b] p-4 sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-sm font-bold text-white sm:text-base">
                        {isBooking ? 'إضافة خدمة جديدة' : 'إضافة صنف جديد'}
                      </h2>
                      {draft.menu.items.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowAddItemForm(false)}
                          aria-label="إغلاق نموذج إضافة صنف"
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-white"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <div className="mt-3.5 flex flex-col gap-3.5 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => newItemUploadRef.current?.click()}
                        className="flex h-20 w-20 shrink-0 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-500 bg-slate-900 text-slate-300 transition hover:border-[#e2c278]/60 hover:text-[#e2c278] sm:h-24 sm:w-24"
                      >
                        {newImage ? (
                          <img
                            src={resolveImageSrc(newImage)}
                            alt="معاينة الصورة"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <>
                            <ImagePlus className="h-5 w-5" aria-hidden="true" />
                            <span className="mt-1 text-[10px] font-bold">
                              {uploadingTarget === 'new-item' ? 'جاري...' : 'رفع صورة'}
                            </span>
                          </>
                        )}
                      </button>

                      <div className="flex-1 space-y-2.5">
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                          <input
                            type="text"
                            required
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="اسم الصنف"
                            className="min-h-[42px] rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white placeholder-slate-400 outline-none focus:border-[#e2c278]"
                          />
                          <input
                            type="number"
                            required
                            min={0}
                            value={newPrice}
                            onChange={(e) => setNewPrice(e.target.value)}
                            placeholder={`السعر (${draft.business.currencyLabel})`}
                            className="min-h-[42px] rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white placeholder-slate-400 tabular-nums outline-none focus:border-[#e2c278]"
                          />
                          <select
                            value={newCat}
                            onChange={(e) => setNewCat(e.target.value)}
                            className="min-h-[42px] rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white outline-none focus:border-[#e2c278]"
                          >
                            {draft.menu.categories.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex flex-col gap-2.5 sm:flex-row">
                          <input
                            type="text"
                            value={newDesc}
                            onChange={(e) => setNewDesc(e.target.value)}
                            placeholder="وصف مختصر يفتح نفس العميل..."
                            className="min-h-[42px] flex-1 rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white placeholder-slate-400 outline-none focus:border-[#e2c278]"
                          />
                          <button
                            type="submit"
                            className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#e2c278]/45 bg-[#e2c278]/14 px-5 text-sm font-bold text-[#f3dfb0] transition hover:bg-[#e2c278]/22 whitespace-nowrap"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>إضافة للمسودة</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                )}

                {/* Existing Items List */}
                <section className="rounded-2xl border border-slate-700/80 bg-[#1e293b] p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-base font-bold text-white">
                      الأصناف ({filteredDraftItems.length})
                    </h2>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={menuCatFilter}
                        onChange={(e) => setMenuCatFilter(e.target.value)}
                        aria-label="فلترة حسب القسم"
                        className="min-h-[40px] rounded-xl border border-slate-600 bg-slate-900 px-3 text-xs font-semibold text-white outline-none focus:border-[#e2c278]"
                      >
                        <option value="all">كل الأقسام</option>
                        {draft.menu.categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => setMissingPhotoOnly((v) => !v)}
                        className={`min-h-[40px] cursor-pointer rounded-xl border px-3 text-xs font-bold transition whitespace-nowrap ${
                          missingPhotoOnly
                            ? 'border-[#e2c278]/50 bg-[#e2c278]/14 text-[#f3dfb0]'
                            : 'border-slate-600 bg-slate-900 text-slate-300 hover:text-white'
                        }`}
                      >
                        بدون صورة ({stats.itemsMissingImage})
                      </button>

                      <div className="relative w-full sm:w-52">
                        <Search
                          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={menuQuery}
                          onChange={(e) => setMenuQuery(e.target.value)}
                          placeholder="ابحث..."
                          className="min-h-[40px] w-full rounded-xl border border-slate-600 bg-slate-900 pr-9 pl-3 text-xs text-white placeholder-slate-400 outline-none focus:border-[#e2c278]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    {filteredDraftItems.map((item) => {
                      const hasSizes = Array.isArray(item.sizes) && item.sizes.length > 0;
                      const thumb = resolveImageSrc(item.image);
                      const isUploading = uploadingTarget === item.id;
                      const itemDiffs = draftMenuDiff.byItemId[item.id] || [];

                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl border p-3.5 transition ${
                            itemDiffs.length > 0
                              ? 'border-[#e2c278]/50 bg-[#e2c278]/[0.06]'
                              : 'border-slate-700/80 bg-slate-900/60'
                          }`}
                        >
                          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start">
                            {/* Uploadable Thumbnail */}
                            <div className="flex items-start gap-2.5 sm:flex-1 sm:min-w-0">
                              <button
                                type="button"
                                onClick={() => {
                                  pendingUploadItemIdRef.current = item.id;
                                  itemUploadRef.current?.click();
                                }}
                                title="اضغط لرفع أو تغيير صورة الصنف"
                                className="group relative flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-slate-600 bg-slate-950 sm:h-16 sm:w-16"
                              >
                                {thumb ? (
                                  <img
                                    src={thumb}
                                    alt={item.name}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <ImagePlus className="h-5 w-5 text-slate-500" aria-hidden="true" />
                                )}
                                <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-[10px] font-bold text-white opacity-0 transition group-hover:opacity-100">
                                  {isUploading ? '...' : 'تغيير'}
                                </span>
                              </button>

                              <div className="min-w-0 flex-1 space-y-1.5 sm:max-w-sm">
                                <input
                                  type="text"
                                  value={item.name}
                                  onChange={(e) =>
                                    updateDraft((prev) =>
                                      applyMerchantItemPatch(prev, item.id, { name: e.target.value })
                                    )
                                  }
                                  aria-label={`اسم ${item.name}`}
                                  className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-sm font-bold text-white outline-none focus:border-[#e2c278]"
                                />
                                <input
                                  type="text"
                                  value={item.desc}
                                  onChange={(e) =>
                                    updateDraft((prev) =>
                                      applyMerchantItemPatch(prev, item.id, { desc: e.target.value })
                                    )
                                  }
                                  placeholder="وصف قصير للصنف"
                                  aria-label={`وصف ${item.name}`}
                                  className="min-h-[32px] w-full rounded-lg border border-slate-800 bg-slate-950/60 px-2.5 text-[11.5px] text-slate-300 outline-none focus:border-[#e2c278]"
                                />
                              </div>
                            </div>

                            {/* Prominent Price-First Controls */}
                            <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                              {!hasSizes && (
                                <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2c278]/40 bg-[#e2c278]/10 px-2.5 py-1 text-xs font-bold text-[#f3dfb0]">
                                  <span className="text-[11px] font-semibold">السعر</span>
                                  <input
                                    type="number"
                                    min={0}
                                    value={item.price}
                                    onChange={(e) =>
                                      updateDraft((prev) =>
                                        applyMerchantItemPatch(prev, item.id, {
                                          price: Number(e.target.value),
                                        })
                                      )
                                    }
                                    aria-label={`سعر ${item.name}`}
                                    className="min-h-[34px] w-20 rounded-lg border border-[#e2c278]/45 bg-slate-950 px-2 text-center text-sm font-black text-white tabular-nums outline-none focus:border-[#e2c278] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                  />
                                  <span className="text-[10.5px] text-[#e2c278]">
                                    {draft.business.currencyLabel}
                                  </span>
                                </label>
                              )}

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraft((prev) =>
                                      applyMerchantItemPatch(prev, item.id, {
                                        soldOut: !item.soldOut,
                                      })
                                    )
                                  }
                                  className={`min-h-[36px] cursor-pointer rounded-lg border px-2.5 text-xs font-bold transition whitespace-nowrap ${
                                    item.soldOut
                                      ? 'border-red-500/40 bg-red-500/15 text-red-300'
                                      : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                                  }`}
                                >
                                  {item.soldOut ? 'نفد' : 'متاح'}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    pendingUploadItemIdRef.current = item.id;
                                    itemUploadRef.current?.click();
                                  }}
                                  aria-label={`رفع صورة لـ ${item.name}`}
                                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-[#e2c278] transition hover:border-[#e2c278]/50"
                                >
                                  <Upload className="h-4 w-4" aria-hidden="true" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraft((prev) => removeMerchantItem(prev, item.id))
                                  }
                                  aria-label={`حذف ${item.name}`}
                                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-400 transition hover:border-red-500/50 hover:text-red-400"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Multi-size prices (visually prominent gold-accented price inputs) */}
                          {hasSizes && (
                            <div className="mt-2.5 flex flex-col gap-2 border-t border-slate-800/80 pt-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                              <span className="text-[11px] font-bold text-[#e2c278]">
                                الأسعار:
                              </span>
                              <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
                                {item.sizes!.map((sz, idx) => (
                                  <label
                                    key={sz.id}
                                    className={`flex items-center justify-between gap-1.5 rounded-xl border border-[#e2c278]/35 bg-[#e2c278]/[0.08] px-2.5 py-1 text-xs sm:inline-flex sm:px-2.5 ${
                                      item.sizes!.length % 2 === 1 && idx === item.sizes!.length - 1
                                        ? 'col-span-2 sm:col-span-1'
                                        : ''
                                    }`}
                                  >
                                    <span className="whitespace-nowrap font-semibold text-slate-200">{sz.label}</span>
                                    <span className="flex shrink-0 items-center gap-1">
                                      <input
                                        type="number"
                                        min={0}
                                        value={sz.price}
                                        onChange={(e) =>
                                          updateDraft((prev) =>
                                            applyMerchantSizePricePatch(
                                              prev,
                                              item.id,
                                              sz.id,
                                              Number(e.target.value)
                                            )
                                          )
                                        }
                                        aria-label={`سعر ${item.name} - ${sz.label}`}
                                        className="min-h-[32px] w-14 rounded-lg border border-[#e2c278]/45 bg-slate-950 px-1 py-0.5 text-center text-sm font-black text-white tabular-nums outline-none focus:border-[#e2c278] sm:min-h-[34px] sm:w-16 sm:px-1.5 sm:py-1 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                      />
                                      <span className="text-[10.5px] font-bold text-[#e2c278]">
                                        {draft.business.currencyLabel}
                                      </span>
                                    </span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          )}

                          {itemDiffs.length > 0 && (
                            <p
                              data-testid={`hub-item-diff-${item.id}`}
                              className="mt-2.5 border-t border-[#e2c278]/20 pt-2 text-[11px] font-bold text-[#f3dfb0] tabular-nums"
                            >
                              {itemDiffs.map((d) => d.summary).join(' · ')}
                              <span className="mr-1.5 font-normal text-slate-400">
                                — اضغط «حفظ وتطبيق» لنشر التعديل
                              </span>
                            </p>
                          )}
                        </div>
                      );
                    })}

                    {filteredDraftItems.length === 0 && (
                      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
                        مفيش أصناف مطابقة للبحث أو الفلتر الحالي.
                      </div>
                    )}
                  </div>
                </section>
              </div>
            )}

            {/* ==================== QR & ADVANCED BACKUP TAB ==================== */}
            {tab === 'qr' && (
              <div className="space-y-6">
                {/* QR Builder FIRST (Primary owner task) */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-5 lg:col-span-6">
                    <div className="rounded-2xl border border-slate-700/80 bg-[#1e293b] p-5">
                      <h2 className="text-base font-bold text-white">
                        كود QR خاص بـ «{draft.business.name}»
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        {nicheVocab.qrBuilderDesc}
                      </p>

                      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                            مكان الاستخدام
                          </span>
                          <select
                            value={qrSource}
                            onChange={(e) =>
                              setQrSource(e.target.value as 'qr_table' | 'qr_menu' | 'qr_flyer')
                            }
                            className="min-h-[42px] w-full rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white outline-none focus:border-[#e2c278]"
                          >
                            <option value="qr_table">{nicheVocab.qrOptionPrimary}</option>
                            <option value="qr_menu">{nicheVocab.qrOptionSecondary}</option>
                            <option value="qr_flyer">{nicheVocab.qrOptionFlyer}</option>
                          </select>
                        </label>
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                            {nicheVocab.qrUnitInputLabel}
                          </span>
                          <input
                            type="text"
                            disabled={qrSource !== 'qr_table'}
                            value={tableNumber}
                            onChange={(e) => {
                              setTableNumber(e.target.value);
                              onQrAction?.();
                            }}
                            className="min-h-[42px] w-full rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white disabled:opacity-50 outline-none focus:border-[#e2c278]"
                          />
                        </label>
                      </div>

                      <label className="mt-4 block">
                        <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                          النص أسفل الكود
                        </span>
                        <input
                          type="text"
                          value={tableLabel}
                          onChange={(e) => setTableLabel(e.target.value)}
                          className="min-h-[42px] w-full rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white outline-none focus:border-[#e2c278]"
                        />
                      </label>

                      <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm text-slate-200">
                        <input
                          type="checkbox"
                          checked={useBrandColor}
                          onChange={(e) => setUseBrandColor(e.target.checked)}
                          className="h-4 w-4 accent-[#e2c278]"
                        />
                        <span>تلوين الكود بلون البراند الحالي</span>
                      </label>

                      <div className="mt-5 rounded-xl border border-slate-700 bg-slate-900/80 p-3">
                        <span className="block text-[11px] font-semibold text-slate-400">
                          الرابط داخل الكود:
                        </span>
                        <p dir="ltr" className="mt-1 break-all font-mono text-xs text-[#f3dfb0]">
                          {targetQrUrl}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={handleDownloadQrPng}
                        disabled={!qrDataUrl}
                        className="col-span-2 inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#e2c278] px-4 text-sm font-bold text-[#111214] transition hover:bg-[#ecd08b] disabled:opacity-50 whitespace-nowrap"
                      >
                        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>احفظ كود QR جاهز للطباعة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onQrAction?.();
                          window.print();
                        }}
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 text-xs font-bold text-white hover:bg-slate-700 sm:text-sm whitespace-nowrap"
                      >
                        <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>اطبع الكارت</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyQr}
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 text-xs font-bold text-white hover:bg-slate-700 sm:text-sm whitespace-nowrap"
                      >
                        {copiedQrUrl ? (
                          <>
                            <Check className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                            <span>اتنسخ الرابط</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>نسخ الرابط</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Table Tent Preview */}
                  <div className="flex items-start justify-center lg:col-span-6">
                    <div
                      id="qr-print-area"
                      className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-900 shadow-2xl"
                    >
                      <p
                        dir="ltr"
                        className="text-xs font-bold tracking-[0.22em] text-slate-500 uppercase"
                      >
                        {draft.business.latinName}
                      </p>
                      <h3 className="mt-1 text-2xl font-black text-slate-950">
                        {draft.business.name}
                      </h3>
                      {qrSource === 'qr_table' && tableNumber.trim() && (
                        <div className="mt-2 inline-block rounded-full border border-slate-300 bg-slate-100 px-3.5 py-1 text-xs font-bold text-slate-800">
                          {nicheVocab.qrBadgePrefix} {tableNumber.trim()}
                        </div>
                      )}
                      <div className="mx-auto mt-5 flex aspect-square max-w-[240px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-3">
                        {qrDataUrl ? (
                          <img
                            src={qrDataUrl}
                            alt={`QR Code لـ ${draft.business.name}`}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="text-xs text-slate-400">جاري تجهيز الكود...</span>
                        )}
                      </div>
                      <p className="mt-4 text-sm font-bold text-slate-800">{tableLabel}</p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {draft.business.city} · مدعوم بواسطة SMH Digital Solutions
                      </p>
                    </div>
                  </div>
                </div>

                {/* Collapsed Advanced Backup & JSON Import/Export Disclosure */}
                <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
                  <button
                    type="button"
                    aria-expanded={showAdvancedBackup || Boolean(importPreview) || importErrors.length > 0}
                    onClick={() => setShowAdvancedBackup((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-right transition hover:bg-slate-800/50 sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileJson className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-200 sm:text-sm">
                          حفظ بياناتك وتعديلاتك (اختياري)
                        </p>
                        <p className="truncate text-[11px] text-slate-400">
                          احفظ كل اللي ظبّطته أو استرجعه أو ارجع للأصل
                        </p>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                        showAdvancedBackup || importPreview || importErrors.length > 0
                          ? 'rotate-180'
                          : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {(showAdvancedBackup || importPreview || importErrors.length > 0) && (
                    <div className="border-t border-slate-800 p-4 sm:p-5">
                      <p className="text-xs leading-relaxed text-slate-400">
                        احفظ نسخة من كل اللي ظبّطته (الاسم، الواتساب، {nicheVocab.menuShort}، الأسعار والصور) عشان تبعتها لفريق SMH أو ترجع لها في أي وقت.
                      </p>

                      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        <button
                          type="button"
                          onClick={handleDownloadConfig}
                          className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 text-xs font-bold text-white transition hover:bg-slate-700 whitespace-nowrap"
                        >
                          <Download className="h-4 w-4 shrink-0 text-[#e2c278]" aria-hidden="true" />
                          <span>احفظ نسخة من تعديلاتك</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => importInputRef.current?.click()}
                          className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 text-xs font-bold text-slate-200 transition hover:bg-slate-700 whitespace-nowrap"
                        >
                          <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>استرجاع ملف تعديلات</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await onResetConfig();
                            setDirty(false);
                            notify('تمت استعادة البيانات الأصلية بنجاح', 'ok');
                          }}
                          className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 text-xs font-semibold text-slate-300 transition hover:border-red-500/50 hover:text-red-300 whitespace-nowrap"
                        >
                          <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>استعادة النسخة الأصلية</span>
                        </button>
                      </div>

                      {importErrors.length > 0 && (
                        <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-4">
                          <p className="text-xs font-bold text-red-200 sm:text-sm">
                            الملف اللي اخترته فيه ملاحظات محتاجة تتصلح الأول:
                          </p>
                          <ul className="mt-2 list-disc space-y-1 pr-5 text-xs text-red-100/90">
                            {importErrors.map((err, i) => (
                              <li key={i}>{err}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {importPreview && (
                        <div className="mt-4 rounded-xl border border-emerald-500/45 bg-emerald-500/10 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-bold text-emerald-200">
                                الملف سليم وجاهز للاستيراد ✓ ({importPreview.fileName})
                              </p>
                              <p className="mt-1 text-xs text-emerald-100/90">
                                النشاط: <strong>{importPreview.config.business.name}</strong> ·{' '}
                                {importPreview.config.menu.categories.length} أقسام ·{' '}
                                {importPreview.config.menu.items.length} صنف
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={handleConfirmImport}
                                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-4 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
                              >
                                <Check className="h-4 w-4" aria-hidden="true" />
                                <span>تأكيد وتطبيق الملف</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setImportPreview(null)}
                                className="min-h-[40px] cursor-pointer rounded-xl border border-slate-600 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                              >
                                إلغاء
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
